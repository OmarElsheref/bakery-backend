export const REQUEST_COMPLETION_LOGGER = Symbol(
  'bakery:request-completion-logger',
);

export const MONOTONIC_CLOCK = Symbol('bakery:monotonic-clock');

export interface MonotonicClock {
  now(): number;
}
