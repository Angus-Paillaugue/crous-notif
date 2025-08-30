import type { Config, MenuItem, RestaurantInfo } from "./types.js";
import moment from "moment";
import { Logger } from "./logger.js";
import { APIInterface } from "./apiInterface.js";

export class App {
  private _config: Config;

  constructor(config: Config) {
    this._config = config;
  }

  set config(config: Config) {
    this._config = config;
  }

  private _targetMenuToPrettyString(
    menu: MenuItem,
    date: string,
    restaurant: RestaurantInfo["data"],
  ) {
    let str = `Menu du ${date}  au ${restaurant.nom}:\n`;
    for (const category of menu.categories) {
      str += `\n# ${category.libelle}\n`;
      for (const dish of category.plats) {
        str += `- ${dish.libelle}\n`;
      }
    }
    return str.slice(0, -2); // Remove last newline
  }

  private async _sendNotification({
    message,
    click,
    title,
  }: {
    message: string;
    click?: string;
    title?: string;
  }) {
    const notificationIntegration = this._config.app.integrations.notification;
    const integrations = [
      {
        key: "ntfy",
        module: "./integrations/notification/ntfy.js",
        className: "NtfyNotification",
      },
      {
        key: "webhook",
        module: "./integrations/notification/webhook.js",
        className: "WebhookNotification",
      },
    ];
    let promises = [];

    for (const integration of integrations) {
      if (notificationIntegration?.[integration.key]) {
        const imported = await import(integration.module);
        const NotificationClass = imported[integration.className];
        const instance = new NotificationClass(
          notificationIntegration[integration.key],
        );
        promises.push(instance.send({ message, click, title }));
      }
    }

    await Promise.all(promises);

    if (Object.keys(notificationIntegration).length === 0) {
      Logger.warn(
        "No notification integration configured, skipping notification",
      );
    }
  }
  async run() {
    const restaurants = this._config.restaurant.id;

    let menus: string[] = [];
    let errors: string[] = [];

    for (const restaurantId of restaurants) {
      try {
        const restaurantInfo =
          await APIInterface.getRestaurantInfos(restaurantId);
        const now = moment();
        const targetDate = now
          .add(this._config.restaurant.in_days, "d")
          .format("DD-MM-YYYY");
        const menu = await APIInterface.getMenuForDay(
          restaurantId,
          this._config.restaurant.meal_type,
          targetDate,
        );
        const restaurantPage =
          APIInterface.getRestaurantPageURL(restaurantInfo);
        menus.push(
          this._targetMenuToPrettyString(menu, targetDate, restaurantInfo) +
            `\n\nVoir plus ${restaurantPage}`,
        );
        Logger.info("Notification sent successfully");
      } catch (e) {
        const msg = `Error occurred: \n${e instanceof Error ? e.message : String(e)}`;
        Logger.error(msg);
        await this._sendNotification({
          message: msg,
          title: "Crous Menu Error",
        });
      }
    }
    try {
      if (errors.length > 0) {
        const errorsMessage = errors.join("\n\n------------\n\n");
        await this._sendNotification({
          message: errorsMessage,
          title: "Crous Menu Error",
        });
      }
      await this._sendNotification({
        message: menus.join("\n\n------------\n\n"),
        title: `Menu du crous`,
      });
    } catch (e) {
      Logger.error("Error sending notification:", e);
    }
  }
}
