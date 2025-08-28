import cron from "node-cron";
import { run } from "./app.js";
import { Logger } from "./logger.js";

const timeToSend = process.env.TIME_TO_SEND ? process.env.TIME_TO_SEND : `55 9 * * *`;
const TZ = process.env.TZ ? process.env.TZ : 'Europe/Paris';

Logger.info(`Scheduling task at "${timeToSend}"`);

cron.schedule(timeToSend, () => {
  Logger.info("Running script");
  run();
}, { timezone: TZ });

// Keep process alive
setInterval(() => {
}, 1000);
