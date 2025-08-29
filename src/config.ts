import { Config } from "./types";

export function getConfig(): Config {
  function checkEnv<T>(key: string): T | undefined;
  function checkEnv<T>(key: string, ifNot: T): T;
  function checkEnv<T>(key: string, ifNot?: T): T | undefined {
    if (process.env[key]) {
      return process.env[key] as T;
    }
    if (typeof ifNot !== "undefined") {
      return ifNot;
    }
    return undefined;
  }
  const config: Config = {
    restaurantId: checkEnv<string>("RESTAURANT_ID", "1"),
    type: checkEnv("MEAL_TYPE", "midi") as "matin" | "midi" | "soir",
    inDays: parseInt(checkEnv<string>("IN_DAYS", "4"), 10),
  };
  if (process.env.NTFY_HOST && process.env.NTFY_TOPIC) {
    config.ntfy = {
      host: process.env.NTFY_HOST,
      topic: process.env.NTFY_TOPIC,
    };
  }
  return config;
}
