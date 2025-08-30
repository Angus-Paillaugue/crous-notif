import { App } from "./app.js";
import { Logger } from "./logger.js";
import { ConfigBuilder } from "./config.js";
import { Config } from "./types.js";

const configFile = new ConfigBuilder();
let config = configFile.get();
Logger.logLevel = config.app.log_level;
let app = new App(config);

function init(config: Config) {
  app.config = config;
  Logger.info("Running script");
  app.run();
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
