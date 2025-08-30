import cron from "node-cron";
import type { NodeCron } from "node-cron";
import { App } from "./app.js";
import { LoggerFactory } from "./logger.js";
import { ConfigBuilder } from "./config.js";
import { Config } from "./types.js";

export let Logger = new LoggerFactory("debug");
const configFile = new ConfigBuilder();

let config: Config = configFile.get();
let scheduler: ReturnType<NodeCron["schedule"]> | null = null;
Logger = new LoggerFactory(config.others.log_level);

function init(config: Config) {
  if (scheduler) {
    Logger.info("Config changed, updating schedule...");
    scheduler.stop();
    scheduler = null;
  }
  const timeToSend = config.ntfy?.time_to_send ?? `55 9 * * 1-5`; // Default to "9h55 on weekdays"
  const TZ = config?.others?.timezone ?? "Europe/Paris";
  const app = new App(config);

  Logger.info(`Scheduling task at "${timeToSend}"`);

  scheduler = cron.schedule(
    timeToSend,
    () => {
      Logger.info("Running script");
      app.run();
    },
    { timezone: TZ },
  );
}

configFile.onChange((newConfig: Config) => {
  config = newConfig;
  Logger.debug("Config updated:", JSON.stringify(config, null, 2));
  init(config);
  Logger = new LoggerFactory(config.others.log_level);
});

Logger.debug("Loaded with config:", JSON.stringify(config, null, 2));
init(config);

// Keep process alive
setInterval(() => {}, 1000);
