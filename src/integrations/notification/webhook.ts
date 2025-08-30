import { Logger } from "../../logger.js";
import { NotificationIntegration } from "./notificationIntegration.js";
import { IntegrationConfig } from "./types.js";

type WebhookConfig = IntegrationConfig<"webhook">;

export class WebhookNotification extends NotificationIntegration<WebhookConfig> {
  constructor(protected _config: WebhookConfig) {
    super(_config);
  }

  public async send({
    message,
    click,
    title,
  }: {
    message: string;
    click?: string;
    title?: string;
  }) {
    if (!this._config.url) {
      Logger.warn("Webhook configuration incomplete, skipping notification");
      return;
    }
    const body: Record<string, any> = {
      title: title || "Crous Menu",
      message,
    };
    if (click) {
      body.click = click;
    }
    const res = await fetch(this._config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      Logger.error("Failed to send notification", await res.text());
    }
  }
}
