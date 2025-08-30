import moment from "moment";
import { Config } from "./types.js";

export class Logger {
  static logLevel: Config["app"]["log_level"] = "info";

  static makeLine(level: string, args: any[], timestamp = true) {
    const timestampDate = moment().format("YYYY-MM-DD HH:mm:ss");
    const timestampText = timestamp
      ? `(${timestampDate}) `
      : Array(timestampDate.length + 3)
          .fill(" ")
          .join("");
    return `${timestampText}[${level.toUpperCase()}] ${args.join(" ")}`;
  }

  static debug(...args: any[]) {
    if (["debug"].includes(Logger.logLevel)) {
      console.debug(Logger.makeLine("debug", args));
    }
  }
  static info(...args: any[]) {
    if (["debug", "info"].includes(Logger.logLevel)) {
      console.log(Logger.makeLine("info", args));
    }
  }

  static warn(...args: any[]) {
    if (["debug", "info", "warn"].includes(Logger.logLevel)) {
      console.warn(Logger.makeLine("warn", args));
    }
  }
  static error(...args: any[]) {
    console.error(Logger.makeLine("error", args));
  }
}
