import type { Environment } from '../common/enums/environment.enum.js';

export interface AppConfiguration {
  appName: string;
  environment: Environment;
  host: string;
  port: number;
  apiPrefix: string;
  defaultApiVersion: string;
}
