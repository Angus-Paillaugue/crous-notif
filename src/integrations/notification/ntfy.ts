import { Logger } from "../../logger.js";
import { NotificationIntegration } from "./notificationIntegration.js";
import { IntegrationConfig } from "./types.js";

type NtfyConfig = IntegrationConfig<"ntfy">;

export class NtfyNotification extends NotificationIntegration<NtfyConfig> {
  constructor(protected _config: NtfyConfig) {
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
    if (!this._config.host || !this._config.topic) {
      Logger.warn(
        "this._config configuration incomplete, skipping notification",
      );
      return;
    }
    const url = new URL(this._config.host);
    url.pathname = `/${this._config.topic}`;
    const headers: Record<string, string> = {};
    headers["Authorization"] =
      `Basic ${Buffer.from(`${this._config.username}:${this._config.password}`).toString("base64")}`;
    headers["Title"] = title || "Crous Menu";
    if (click) {
      headers["Click"] = click;
    }
    const res = await fetch(url.toString(), {
      method: "POST",
      headers,
      body: message,
    });
    if (!res.ok) {
      Logger.error("Failed to send notification", await res.text());
    }
  }
}
