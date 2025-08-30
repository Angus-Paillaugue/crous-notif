import cron from "node-cron";
import type { NodeCron } from "node-cron";
import { App } from "./app.js";
import { Logger } from "./logger.js";
import { ConfigBuilder } from "./config.js";
import { Config } from "./types.js";

const configFile = new ConfigBuilder();

let config = configFile.get();
let app = new App(config);
let scheduler: ReturnType<NodeCron["schedule"]> | null = null;
Logger.logLevel = config.app.log_level;

function init(config: Config) {
  if (scheduler) {
    Logger.info("Config changed, updating schedule...");
    scheduler.stop();
    scheduler = null;
  }
  const timeToSend = config.restaurant?.time_to_send ?? `55 9 * * 1-5`; // Default to "9h55 on weekdays"
  const TZ = config?.app?.timezone ?? "Europe/Paris";
  app.config = config;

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
  Logger.logLevel = config.app.log_level;
  Logger.debug("Config updated:", JSON.stringify(config, null, 2));
  init(config);
});

Logger.debug("Loaded with config:", JSON.stringify(config, null, 2));
init(config);

// Keep process alive
setInterval(() => {}, 1000);
