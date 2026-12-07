import express from 'express';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Environment } from '../../common/enums/environment.enum.js';
import { validateEnvironment } from '../../config/env.validation.js';
import { createSecurityConfiguration } from '../../config/security.config.js';
import {
  applySecurityApplicationSettings,
  createHelmetOptions,
} from './security.setup.js';

describe('security HTTP setup', () => {
  it('keeps Helmet protections and disables HSTS and HTTPS upgrades locally', () => {
    const options = createHelmetOptions(Environment.Development);

    expect(options).toMatchObject({
      xPoweredBy: false,
      xFrameOptions: { action: 'deny' },
      referrerPolicy: { policy: 'no-referrer' },
      crossOriginResourcePolicy: { policy: 'same-origin' },
      strictTransportSecurity: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
    });
  });

  it('enables a bounded production HSTS policy without subdomains or preload', () => {
    const options = createHelmetOptions(Environment.Production);

    expect(options.strictTransportSecurity).toEqual({
      maxAge: 15_552_000,
      includeSubDomains: false,
      preload: false,
    });
    expect(options.contentSecurityPolicy).toMatchObject({
      directives: { upgradeInsecureRequests: [] },
    });
  });

  it('sets explicit proxy trust, simple query parsing, and hides X-Powered-By', () => {
    const rawApplication = express();
    const app = {
      getHttpAdapter: () => ({ getInstance: () => rawApplication }),
    } as unknown as NestExpressApplication;
    const config = createSecurityConfiguration(
      validateEnvironment({ TRUST_PROXY: '127.0.0.1/32,10.0.0.0/8' }),
    );

    applySecurityApplicationSettings(app, config);

    expect(rawApplication.get('trust proxy')).toEqual([
      '127.0.0.1/32',
      '10.0.0.0/8',
    ]);
    expect(rawApplication.get('query parser')).toBe('simple');
    expect(rawApplication.get('x-powered-by')).toBe(false);
  });
});
