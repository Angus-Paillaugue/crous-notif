import type { DailyMenuAPISuccess, APIError, MealItem, Config, MenuItem, RestaurantInfo } from "./types.js";
import fs from 'fs/promises';
import moment from 'moment';
import path from "path";
import { Logger } from "./logger.js";

function getConfig(): Config {
  function checkEnv<T>(key: string): T | undefined;
  function checkEnv<T>(key: string, ifNot: T): T;
  function checkEnv<T>(key: string, ifNot?: T): T | undefined {
    if (process.env[key]) {
      return process.env[key] as T;
    }
    if (typeof ifNot !== 'undefined') {
      return ifNot;
    }
    return undefined;
  }
  const config: Config = {
    restaurantId: parseInt(checkEnv<string>('RESTAURANT_ID', "1"), 10),
    type: (checkEnv('MEAL_TYPE', 'midi') as 'matin' | 'midi' | 'soir'),
    inDays: parseInt(checkEnv<string>('IN_DAYS', "4"), 10),
  };
  if(process.env.NTFY_HOST && process.env.NTFY_TOPIC) {
    config.ntfy = {
      host: process.env.NTFY_HOST,
      topic: process.env.NTFY_TOPIC
    }
  }
  return config
}

const config = getConfig();

class Caching {
  private path = './cache/cache.json';
  private cache = new Map<string, any>();

  constructor() {
    this._ensureInitialized();
  }

  async _ensureInitialized() {
    try {
      await fs.access(this.path);
      await fs.mkdir(path.dirname(this.path), { recursive: true });
      const file = await fs.readFile(this.path, 'utf-8');
      const data = JSON.parse(file);
      this.cache = new Map(Object.entries(data));
    } catch {
      await fs.writeFile(this.path, JSON.stringify({}));
      this.cache = new Map();
    }
  }

  async _save() {
    await fs.writeFile(this.path, JSON.stringify(Object.fromEntries(this.cache)));
  }

  async get<T = unknown>(key: string): Promise<T> {
    return this.cache.get(key) as T;
  }

  async set(key: string, value: any) {
    this.cache.set(key, value);
    await this._save();
  }

  async has(key: string) {
    return this.cache.has(key);
  }

  async del(key: string) {
    this.cache.delete(key);
    await this._save();
  }
}

const cache = new Caching();

async function getMenu(restaurantId: number): Promise<DailyMenuAPISuccess['data']> {
  const res = await fetch(`https://api.croustillant.menu/v1/restaurants/${restaurantId}/menu`);
  let data = await res.json();
  if(!res.ok) {
    data = data as APIError;
    throw new Error(data.message);
  }
  data = data as DailyMenuAPISuccess;
  for(const day of data.data) {
    for(const meal of day.repas) {
      for(const category of meal.categories) {
        const detailedPlates = [];
        for(const plate of category.plats) {
          const detailedPlate = await getMealItem(plate.code);
          if(detailedPlate.success) {
            detailedPlates.push(...detailedPlate.data);
          } else {
            detailedPlates.push(plate);
          }
        }
        category.plats = detailedPlates;
      }
    }
  }
  return data.data;
}

async function getMealItem(mealItemId: number) {
  if(await cache.has(`mealItem-${mealItemId}`)) {
    return await cache.get<MealItem>(`mealItem-${mealItemId}`);
  }
  const res = await fetch(`https://api.croustillant.menu/v1/plats/${mealItemId}`);
  let data = await res.json();
  if(!res.ok) {
    data = data as APIError;
    throw new Error(data.message);
  }
  data = data as MealItem;
  await cache.set(`mealItem-${mealItemId}`, data.data);
  return data.data;
}

async function getRestaurantInfos(restaurantId: number): Promise<RestaurantInfo['data']> {
  if(await cache.has(`restaurant-${restaurantId}`)) {
    return await cache.get<RestaurantInfo['data']>(`restaurant-${restaurantId}`);
  }
  const res = await fetch(`https://api.croustillant.menu/v1/restaurants/${restaurantId}`);
  let data = await res.json();
  if(!res.ok) {
    data = data as APIError;
    throw new Error(data.message);
  }
  data = data as RestaurantInfo;
  await cache.set(`restaurant-${restaurantId}`, data.data);
  return data.data;
}

function targetMenuToPrettyString(menu: MenuItem, date: string, restaurant: RestaurantInfo['data']) {
  let str = `Menu du ${date}  au ${restaurant.nom}:\n`;
  for(const category of menu.categories) {
    str += `\n## ${category.libelle}\n`;
    for(const dish of category.plats) {
      str += `- ${dish.libelle}\n`;
    }
  }
  return str.slice(0, -2); // Remove last newline
}

async function sendNotification({ message, click, title }: { message: string; click?: string; title?: string }) {
  if (!config.ntfy) {
    Logger.warn('No ntfy configuration found, skipping notification');
    return;
  }
  const url = new URL(config.ntfy.host);
  url.pathname = `/${config.ntfy.topic}`;
  const headers: Record<string, string> = {};
  headers['Authorization'] = `Basic ${Buffer.from(`${process.env.NTFY_USERNAME}:${process.env.NTFY_PASSWORD}`).toString('base64')}`;
  headers['Title'] = title || 'Crous Menu';
  if (click) {
    headers['Click'] = click;
  }
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers,
    body: message
  });
  if(!res.ok) {
    Logger.error('Failed to send notification', await res.text());
  }
}

async function getMenuForDay(restaurantId: number, type: Config['type'], targetDate: string) {
  const fullMenu = await getMenu(restaurantId);
  const dayMenu = fullMenu.find(day => day.date === targetDate);
  if(!dayMenu) {
    throw new Error(`No menu found for date ${targetDate}`);
  }
  const targetMenu = dayMenu.repas.find(meal => meal.type === type);
  if(!targetMenu) {
    throw new Error(`No menu found for type ${config.type} on date ${targetDate}`);
  }
  return targetMenu
}

function getRestaurantPageURL(restaurant: RestaurantInfo['data']) {
  const name = restaurant.nom.toLowerCase().replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');
  return `https://croustillant.menu/fr/restaurants/${name}-r${restaurant.code}`;
}

export async function run() {
  try {
    const restaurantInfo = await getRestaurantInfos(config.restaurantId);
    const now = moment();
    const targetDate = now.add(config.inDays, 'd').format('DD-MM-YYYY');
    const menu = await getMenuForDay(config.restaurantId, config.type, targetDate);
    const restaurantPage = getRestaurantPageURL(restaurantInfo);
    const prettyMenu = targetMenuToPrettyString(menu, targetDate, restaurantInfo) + `\n\nVoir plus ${restaurantPage}`;
    await sendNotification({ message: prettyMenu, title: `Menu du ${targetDate}` });
    Logger.info('Notification sent successfully');
  } catch (e) {
    Logger.error('Error occurred:', e);
    await sendNotification({ message: `Error occurred: \n${(e as Error).message}`, title: 'Crous Menu Error' });
  }
}
