import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironmentFiles } from 'dotenv';
import { defineConfig } from 'prisma/config';
import { getEnvironmentFilePaths } from './src/config/environment-files.js';
import {
  resolvePrismaCliDatasourceUrl,
  resolvePrismaCliShadowDatabaseUrl,
} from './src/config/prisma-cli-config.js';

const projectRoot = dirname(fileURLToPath(import.meta.url));
const environmentFiles = getEnvironmentFilePaths(process.env.NODE_ENV).map(
  (environmentFile) => resolve(projectRoot, environmentFile),
);

if (environmentFiles.length > 0) {
  loadEnvironmentFiles({
    path: environmentFiles,
    override: false,
    quiet: true,
  });
}

const prismaArguments = process.argv.slice(2);
const shadowDatabaseUrl = resolvePrismaCliShadowDatabaseUrl(
  prismaArguments,
  process.env,
  projectRoot,
);

export default defineConfig({
  schema: 'prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: resolvePrismaCliDatasourceUrl(
      prismaArguments,
      process.env,
      projectRoot,
    ),
    ...(shadowDatabaseUrl === undefined
      ? {}
      : { shadowDatabaseUrl }),
  },
});
