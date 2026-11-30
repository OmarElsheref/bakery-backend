import { Environment } from '../common/enums/environment.enum.js';
import { validateEnvironment } from './env.validation.js';

const validEnvironment = {
  NODE_ENV: Environment.Development,
  APP_NAME: 'Bakery Backend',
  APP_HOST: 'localhost',
  APP_PORT: '3000',
  API_PREFIX: 'api',
  API_VERSION: '1',
};

describe('validateEnvironment', () => {
  it('validates supported environments and host formats', () => {
    for (const NODE_ENV of Object.values(Environment)) {
      expect(
        validateEnvironment({ ...validEnvironment, NODE_ENV }).NODE_ENV,
      ).toBe(NODE_ENV);
    }

    expect(
      validateEnvironment({ ...validEnvironment, APP_HOST: '127.0.0.1' })
        .APP_HOST,
    ).toBe('127.0.0.1');
    expect(
      validateEnvironment({ ...validEnvironment, APP_HOST: '::1' }).APP_HOST,
    ).toBe('::1');
    expect(
      validateEnvironment({ ...validEnvironment, APP_HOST: 'api.example.com' })
        .APP_HOST,
    ).toBe('api.example.com');
  });

  it('uses defaults only for missing variables', () => {
    expect(validateEnvironment({})).toEqual({
      NODE_ENV: Environment.Development,
      APP_NAME: 'Bakery Backend',
      APP_HOST: '0.0.0.0',
      APP_PORT: 3000,
      API_PREFIX: 'api',
      API_VERSION: '1',
    });
  });

  it.each([
    ['NODE_ENV', 'staging'],
    ['APP_NAME', '   '],
    ['APP_HOST', 'not a host'],
    ['APP_HOST', '256.256.256.256'],
    ['APP_PORT', '0'],
    ['APP_PORT', '-1'],
    ['APP_PORT', '65536'],
    ['APP_PORT', '3000.5'],
    ['APP_PORT', 'not-a-number'],
    ['APP_PORT', ''],
    ['API_PREFIX', ''],
    ['API_PREFIX', '/api'],
    ['API_PREFIX', 'api/'],
    ['API_PREFIX', 'api/v1'],
    ['API_PREFIX', 'api?debug=true'],
    ['API_PREFIX', 'api#section'],
    ['API_PREFIX', '   '],
    ['API_PREFIX', '..'],
    ['API_VERSION', ''],
    ['API_VERSION', '0'],
    ['API_VERSION', '-1'],
    ['API_VERSION', '1.5'],
    ['API_VERSION', 'v1'],
    ['API_VERSION', 'version-one'],
  ])('rejects %s=%s', (key, value) => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, [key]: value }),
    ).toThrow(`Invalid environment configuration: ${key}:`);
  });

  it.each([
    'NODE_ENV',
    'APP_NAME',
    'APP_HOST',
    'APP_PORT',
    'API_PREFIX',
    'API_VERSION',
  ])('rejects an explicitly empty %s', (key) => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, [key]: '' }),
    ).toThrow(`Invalid environment configuration: ${key}:`);
  });

  it.each(['1', '65535'])(
    'accepts APP_PORT boundary %s as a number',
    (value) => {
      const configuration = validateEnvironment({
        ...validEnvironment,
        APP_PORT: value,
      });

      expect(configuration.APP_PORT).toBe(Number(value));
      expect(typeof configuration.APP_PORT).toBe('number');
    },
  );

  it('preserves API_VERSION as a string', () => {
    const configuration = validateEnvironment({
      ...validEnvironment,
      API_VERSION: '2',
    });

    expect(configuration.API_VERSION).toBe('2');
    expect(typeof configuration.API_VERSION).toBe('string');
  });

  it('ignores unrelated operating system variables', () => {
    expect(
      validateEnvironment({
        ...validEnvironment,
        PATH: 'C:\\tools',
        COMSPEC: 'cmd.exe',
      }),
    ).toEqual({
      NODE_ENV: Environment.Development,
      APP_NAME: 'Bakery Backend',
      APP_HOST: 'localhost',
      APP_PORT: 3000,
      API_PREFIX: 'api',
      API_VERSION: '1',
    });
  });

  it('does not include supplied values in validation errors', () => {
    const secretLikeValue = 'private-value-should-not-appear';

    try {
      validateEnvironment({
        ...validEnvironment,
        APP_NAME: secretLikeValue,
        APP_PORT: 'secret',
      });
      throw new Error('Expected environment validation to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      if (!(error instanceof Error)) {
        throw error;
      }

      expect(error.message).not.toContain(secretLikeValue);
      expect(error.message).toContain('APP_PORT');
    }
  });
});
