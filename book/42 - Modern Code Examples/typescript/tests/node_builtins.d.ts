declare module "node:assert/strict" {
  export function equal<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function deepEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function ok(value: unknown, message?: string | Error): asserts value;
}

declare module "node:test" {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: () => void): void;
}
