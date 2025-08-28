export class Logger {
  static readonly logLevel = process.env.LOG_LEVEL || 'warn'; // Possible values: 'debug', 'info', 'warn', 'error'

  static _makeLine(level: string, args: any[]) {
    return `(${new Date().toISOString()}) [${level.toUpperCase()}] ${args.join(' ')}`;
  }

  static debug(...args: any[]) {
    if (['debug'].includes(this.logLevel)) {
      console.debug(Logger._makeLine('debug', args));
    }
  }
  static info(...args: any[]) {
    if (['debug', 'info'].includes(this.logLevel)) {
      console.log(Logger._makeLine('info', args));
    }
  }

  static warn(...args: any[]) {
    if (['debug', 'info', 'warn'].includes(this.logLevel)) {
      console.warn(Logger._makeLine('warn', args));
    }
  }

  static error(...args: any[]) {
    console.error(Logger._makeLine('error', args));
  }
}
