declare module "node:assert/strict" {
  export function equal<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function deepEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function ok(value: unknown, message?: string | Error): asserts value;
}

declare module "node:test" {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: () => void): void;
}

declare module "node:fs" {
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: "utf8"): string;
}

declare module "node:http" {
  export interface RequestOptions {
    host?: string;
    port?: number;
    path?: string;
    method?: string;
  }
  export interface IncomingMessage {
    statusCode?: number;
    setEncoding(encoding: string): void;
    on(event: "data", listener: (chunk: string) => void): void;
    on(event: "end", listener: () => void): void;
  }
  export interface ClientRequest {
    on(event: "error", listener: (err: Error) => void): void;
    end(): void;
  }
  export function request(
    options: RequestOptions,
    callback: (res: IncomingMessage) => void
  ): ClientRequest;
}

declare module "node:path" {
  export function dirname(p: string): string;
  export function resolve(...paths: string[]): string;
}

declare module "node:url" {
  export function fileURLToPath(url: string): string;
}
