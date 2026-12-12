import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
  type SwaggerCustomOptions,
  type SwaggerDocumentOptions,
} from '@nestjs/swagger';
import type { Request, Response, NextFunction } from 'express';
import type { AppConfiguration, SwaggerConfiguration } from '../../config/configuration.interface.js';

const SWAGGER_UI_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
].join('; ');

export interface SwaggerRouteUrls {
  readonly ui: string;
  readonly json: string;
}

export function getSwaggerRouteUrls(
  appConfiguration: Pick<AppConfiguration, 'apiPrefix'>,
  swaggerConfiguration: Pick<SwaggerConfiguration, 'path'>,
): SwaggerRouteUrls {
  const base = `/${appConfiguration.apiPrefix}/${swaggerConfiguration.path}`;
  return { ui: base, json: `${base}-json` };
}

export function setupSwagger(
  app: INestApplication,
  appConfiguration: Pick<AppConfiguration, 'apiPrefix'>,
  swaggerConfiguration: SwaggerConfiguration,
): OpenAPIObject | undefined {
  if (!swaggerConfiguration.enabled) {
    return undefined;
  }

  installSwaggerUiCsp(app, appConfiguration, swaggerConfiguration);

  const documentConfig = new DocumentBuilder()
    .setTitle(swaggerConfiguration.title)
    .setDescription(swaggerConfiguration.description)
    .setVersion(swaggerConfiguration.version)
    .addTag('Health', 'Liveness and readiness endpoints.')
    .build();
  const documentOptions: SwaggerDocumentOptions = {
    ignoreGlobalPrefix: false,
    autoTagControllers: true,
    operationIdFactory: createStableOperationId,
  };
  const document = SwaggerModule.createDocument(app, documentConfig, documentOptions);
  assertUniqueOperationIds(document);

  const setupOptions: SwaggerCustomOptions = {
    useGlobalPrefix: true,
    swaggerUiEnabled: true,
    raw: ['json'],
    jsonDocumentUrl: `${swaggerConfiguration.path}-json`,
    swaggerOptions: {
      url: getSwaggerRouteUrls(appConfiguration, swaggerConfiguration).json,
      filter: true,
      displayRequestDuration: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none',
      persistAuthorization: false,
      validatorUrl: null,
    },
    customSiteTitle: swaggerConfiguration.title,
    validatorUrl: '',
  };
  SwaggerModule.setup(swaggerConfiguration.path, app, document, setupOptions);
  return document;
}

function installSwaggerUiCsp(
  app: INestApplication,
  appConfiguration: Pick<AppConfiguration, 'apiPrefix'>,
  swaggerConfiguration: Pick<SwaggerConfiguration, 'path'>,
): void {
  const uiPath = getSwaggerRouteUrls(appConfiguration, swaggerConfiguration).ui;
  const expressApplication = app.getHttpAdapter().getInstance() as {
    use: (middleware: (
      request: Request,
      response: Response,
      next: NextFunction,
    ) => void) => void;
  };

  expressApplication.use((request, response, next) => {
    const path = request.path;
    if (
      path === uiPath ||
      path === `${uiPath}/` ||
      path.startsWith(`${uiPath}/`)
    ) {
      response.setHeader('Content-Security-Policy', SWAGGER_UI_CSP);
    }
    next();
  });
}

function createStableOperationId(
  controllerKey: string,
  methodKey: string,
  version?: string,
): string {
  const controller = toOperationToken(controllerKey.replace(/Controller$/u, ''));
  const method = toOperationToken(methodKey);
  const versionValue = version?.replace(/^v/u, '');
  const versionToken =
    versionValue === undefined ? '' : `_v${toOperationToken(versionValue)}`;
  return `${controller}_${method}${versionToken}`;
}

function toOperationToken(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/gu, '$1_$2')
    .replace(/[^A-Za-z0-9]+/gu, '_')
    .replace(/^_+|_+$/gu, '')
    .toLowerCase();
}

function assertUniqueOperationIds(document: OpenAPIObject): void {
  const operationIds: string[] = [];
  for (const pathItem of Object.values(document.paths)) {
    for (const operation of Object.values(pathItem)) {
      if (
        operation !== undefined &&
        typeof operation === 'object' &&
        'operationId' in operation &&
        typeof operation.operationId === 'string'
      ) {
        operationIds.push(operation.operationId);
      }
    }
  }

  if (new Set(operationIds).size !== operationIds.length) {
    throw new TypeError('Generated OpenAPI operation identifiers are not unique.');
  }
}
