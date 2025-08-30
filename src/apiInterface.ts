import moment from "moment";
import { Caching } from "./caching.js";
import { Logger } from "./logger.js";
import {
  APIError,
  Config,
  DailyMenuAPISuccess,
  MealItem,
  RestaurantInfo,
  RestaurantId,
} from "./types";
import { RateLimiter } from "./rateLimiter.js";

Caching.init();

export class APIInterface {
  static rateLimiter = new RateLimiter(190, 60); // 190 requests per minute (keep some margin because in theory it's 200 but I don't want to risk it)

  static async getMenu(
    restaurantId: RestaurantId,
  ): Promise<DailyMenuAPISuccess["data"]> {
    const today = moment().format("DD-MM-YYYY");
    if (Caching.has(`menu-${restaurantId}-${today}`)) {
      return Caching.get<DailyMenuAPISuccess["data"]>(
        `menu-${restaurantId}-${today}`,
      );
    }
    await APIInterface.rateLimiter.wait();
    Logger.debug("Making an API request");
    const res = await fetch(
      `https://api.croustillant.menu/v1/restaurants/${restaurantId}/menu`,
    );
    let data = await res.json();
    if (!res.ok) {
      data = data as APIError;
      throw new Error(data.message);
    }
    data = data as DailyMenuAPISuccess;
    for (const day of data.data) {
      for (const meal of day.repas) {
        for (const category of meal.categories) {
          const detailedPlates = [];
          for (const plate of category.plats) {
            const detailedPlate = await APIInterface.getMealItem(plate.code);
            if (detailedPlate.success) {
              detailedPlates.push(...detailedPlate.data);
            } else {
              detailedPlates.push(plate);
            }
          }
          category.plats = detailedPlates;
        }
      }
    }
    await Caching.set(`menu-${restaurantId}-${today}`, data.data);
    return data.data;
  }

  static async getMealItem(mealItemId: number) {
    if (Caching.has(`mealItem-${mealItemId}`)) {
      return Caching.get<MealItem>(`mealItem-${mealItemId}`);
    }
    await APIInterface.rateLimiter.wait();
    Logger.debug("Making an API request");
    const res = await fetch(
      `https://api.croustillant.menu/v1/plats/${mealItemId}`,
    );
    let data = await res.json();
    if (!res.ok) {
      data = data as APIError;
      throw new Error(data.message);
    }
    data = data as MealItem;
    await Caching.set(`mealItem-${mealItemId}`, data.data);
    return data.data;
  }

  static async getRestaurantInfos(
    restaurantId: RestaurantId,
  ): Promise<RestaurantInfo["data"]> {
    if (Caching.has(`restaurant-${restaurantId}`)) {
      return Caching.get<RestaurantInfo["data"]>(`restaurant-${restaurantId}`);
    }
    await APIInterface.rateLimiter.wait();
    Logger.debug("Making an API request");
    const res = await fetch(
      `https://api.croustillant.menu/v1/restaurants/${restaurantId}`,
    );
    let data = await res.json();
    if (!res.ok) {
      data = data as APIError;
      throw new Error(data.message);
    }
    data = data as RestaurantInfo;
    await Caching.set(`restaurant-${restaurantId}`, data.data);
    return data.data;
  }

  static async getMenuForDay(
    restaurantId: RestaurantId,
    type: Config["restaurant"]["meal_type"],
    targetDate: string,
  ) {
    const fullMenu = await APIInterface.getMenu(restaurantId);
    const dayMenu = fullMenu.find((day) => day.date === targetDate);
    if (!dayMenu) {
      throw new Error(`No menu found for date ${targetDate}`);
    }
    const targetMenu = dayMenu.repas.find((meal) => meal.type === type);
    if (!targetMenu) {
      throw new Error(`No menu found for type ${type} on date ${targetDate}`);
    }
    return targetMenu;
  }

  static getRestaurantPageURL(restaurant: RestaurantInfo["data"]) {
    const name = restaurant.nom
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^a-z0-9-]/g, "");
    return `https://croustillant.menu/fr/restaurants/${name}-r${restaurant.code}`;
  }
}
