import { accessSync, existsSync, readFileSync, watch, writeFileSync } from "fs";
import { parse, stringify } from "yaml";
import { Config } from "./types.js";
import { Logger } from "./index.js";
export class ConfigBuilder {
  private _path: string;
  private _defaultValues: Config = {
    restaurant: {
      in_days: 0,
      meal_type: "midi",
      id: [],
    },
    ntfy: {
      host: "",
      topic: "",
      time_to_send: "55 9 * * 1-5",
      username: "",
      password: "",
    },
    others: {
      timezone: "Europe/Paris",
      log_level: "info",
    },
  };
  private _config: Config = this._defaultValues;

  constructor(path?: string) {
    this._path = path ?? "config.yaml";
    if (!existsSync(this._path)) {
      Logger.error("No config file found! Creating one with default values.");
      writeFileSync(this._path, stringify(this._defaultValues));
    }
    try {
      accessSync(this._path);
    } catch {
      Logger.error("Cannot access the config file. Bailing out!");
      process.exit(0);
    }
    this._config = this._parse();
  }

  private _parse() {
    try {
      const file = readFileSync(this._path, "utf-8");
      const config = parse(file);
      return { ...this._defaultValues, ...config } as Config;
    } catch (e) {
      Logger.error(e);
    }
    return this._defaultValues;
  }

  get() {
    return this._config;
  }

  onChange(callback: (config: any) => void) {
    watch(this._path, () => {
      this._config = this._parse();
      callback(this._config);
    });
  }
}
