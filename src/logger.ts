import moment from "moment";

export class Logger {
  static readonly logLevel = process.env.LOG_LEVEL || "warn"; // Possible values: 'debug', 'info', 'warn', 'error'

  static _makeLine(level: string, args: any[], timestamp = true) {
    const timestampDate = moment().format("YYYY-MM-DD HH:mm:ss");
    const timestampText = timestamp
      ? `(${timestampDate}) `
      : Array(timestampDate.length + 3)
          .fill(" ")
          .join("");
    return `${timestampText}[${level.toUpperCase()}] ${args.join(" ")}`;
  }

  static debug(...args: any[]) {
    if (["debug"].includes(this.logLevel)) {
      console.debug(Logger._makeLine("debug", args));
    }
  }
  static info(...args: any[]) {
    if (["debug", "info"].includes(this.logLevel)) {
      console.log(Logger._makeLine("info", args));
    }
  }

  static warn(...args: any[]) {
    if (["debug", "info", "warn"].includes(this.logLevel)) {
      console.warn(Logger._makeLine("warn", args));
    }
  }
  static error(...args: any[]) {
    console.error(Logger._makeLine("error", args));
  }
}
