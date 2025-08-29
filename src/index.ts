import cron from "node-cron";
import { App } from "./app.js";
import { Logger } from "./logger.js";
import { getConfig } from "./config.js";

const timeToSend = process.env.TIME_TO_SEND
  ? process.env.TIME_TO_SEND
  : `55 9 * * 1-5`; // Default to "9h55 on weekdays"
const TZ = process.env.TZ ? process.env.TZ : "Europe/Paris";
const app = new App(getConfig());

Logger.info(`Scheduling task at "${timeToSend}"`);

cron.schedule(
  timeToSend,
  () => {
    Logger.info("Running script");
    app.run();
  },
  { timezone: TZ },
);

// Keep process alive
setInterval(() => {}, 1000);
