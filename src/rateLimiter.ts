import { Logger } from "./logger.js";
export class RateLimiter {
  private _callTimes: number[];
  private _maxCalls: number;
  private _period: number;

  constructor(maxCalls: number, period?: number) {
    this._maxCalls = maxCalls;
    this._period = period || 60.0; // Default to 60 seconds
    this._callTimes = [];
  }

  wait(): Promise<void> {
    const now = Date.now() / 1000; // Current time in seconds
    // Drop timestamps older than the period
    while (
      this._callTimes.length > 0 &&
      now - this._callTimes[0] >= this._period
    ) {
      this._callTimes.shift();
    }
    if (this._callTimes.length >= this._maxCalls) {
      const earliest = this._callTimes[0];
      const wait = this._period - (now - earliest);
      if (wait > 0) {
        Logger.warn(`Rate limiter sleeping for ${wait.toFixed(2)} seconds...`);
        return new Promise((resolve) => {
          setTimeout(() => {
            // After waiting, drop old timestamps again
            const newNow = Date.now() / 1000;
            while (
              this._callTimes.length > 0 &&
              newNow - this._callTimes[0] >= this._period
            ) {
              this._callTimes.shift();
            }
            this._callTimes.push(Date.now() / 1000);
            resolve();
          }, wait * 1000);
        });
      }
    }
    this._callTimes.push(Date.now() / 1000);
    return Promise.resolve();
  }
}
