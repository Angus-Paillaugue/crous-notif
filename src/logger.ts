import moment from "moment";
import { Config } from "./types";

export class LoggerFactory {
  constructor(private _logLevel: Config["others"]["log_level"]) {}

  _makeLine(level: string, args: any[], timestamp = true) {
    const timestampDate = moment().format("YYYY-MM-DD HH:mm:ss");
    const timestampText = timestamp
      ? `(${timestampDate}) `
      : Array(timestampDate.length + 3)
          .fill(" ")
          .join("");
    return `${timestampText}[${level.toUpperCase()}] ${args.join(" ")}`;
  }

  debug(...args: any[]) {
    if (["debug"].includes(this._logLevel)) {
      console.debug(this._makeLine("debug", args));
    }
  }
  info(...args: any[]) {
    if (["debug", "info"].includes(this._logLevel)) {
      console.log(this._makeLine("info", args));
    }
  }

  warn(...args: any[]) {
    if (["debug", "info", "warn"].includes(this._logLevel)) {
      console.warn(this._makeLine("warn", args));
    }
  }
  error(...args: any[]) {
    console.error(this._makeLine("error", args));
  }
}
