export interface RequiredHealthProbe {
  readonly name: string;
  readonly check: (signal: AbortSignal) => boolean | void | Promise<boolean | void>;
}

export const REQUIRED_HEALTH_PROBES = Symbol('REQUIRED_HEALTH_PROBES');

