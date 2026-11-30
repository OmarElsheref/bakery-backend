import { Environment } from '../common/enums/environment.enum.js';

export function getEnvironmentFilePaths(
  environment: string | undefined,
): string[] {
  const supportedEnvironment = Object.values(Environment).find(
    (value) => value === environment,
  );
  const currentEnvironment = supportedEnvironment ?? Environment.Development;

  if (currentEnvironment === Environment.Production) {
    return [];
  }

  const environmentName =
    currentEnvironment === Environment.Test
      ? Environment.Test
      : Environment.Development;

  return [
    `.env.${environmentName}.local`,
    `.env.${environmentName}`,
    '.env.local',
    '.env',
  ];
}
