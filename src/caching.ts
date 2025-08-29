import { access, writeFile, readFile, mkdir } from "fs/promises";
import { dirname } from "path";

export class Caching {
  static path = "./cache/cache.json";
  static cache = new Map<string, any>();

  static async init() {
    try {
      await access(Caching.path);
      const file = await readFile(Caching.path, "utf-8");
      const data = JSON.parse(file);
      Caching.cache = new Map(Object.entries(data));
    } catch {
      await mkdir(dirname(Caching.path), { recursive: true });
      await writeFile(Caching.path, JSON.stringify({}));
      Caching.cache = new Map();
    }
  }

  private static async _save() {
    await writeFile(
      Caching.path,
      JSON.stringify(Object.fromEntries(Caching.cache)),
    );
  }

  static get<T = unknown>(key: string): T {
    return Caching.cache.get(key) as T;
  }

  static async set(key: string, value: any) {
    Caching.cache.set(key, value);
    await Caching._save();
  }

  static has(key: string) {
    return Caching.cache.has(key);
  }

  static async del(key: string) {
    Caching.cache.delete(key);
    await Caching._save();
  }
}
