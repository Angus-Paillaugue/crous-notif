import { Config } from "../../types.js";

interface NtfyConfig {
  host?: string;
  topic?: string;
  username?: string;
  password?: string;
}

interface WebhookConfig {
  url?: string;
}

type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] };

export type IntegrationConfig<T extends keyof NotificationIntegrations> =
  WithRequired<Config["app"]["integrations"]["notification"], T>[T];

export interface NotificationIntegrations {
  ntfy?: NtfyConfig;
  webhook?: WebhookConfig;
  [key: string]: NtfyConfig | WebhookConfig | undefined;
}
