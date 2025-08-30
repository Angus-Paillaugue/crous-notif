export abstract class NotificationIntegration<TConfig> {
  constructor(protected _config: TConfig) {}

  public abstract send({
    message,
    click,
    title,
  }: {
    message: string;
    click?: string;
    title?: string;
  }): Promise<void>;
}
