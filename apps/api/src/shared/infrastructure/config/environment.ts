const DEFAULT_PORT = 3000;

export interface Environment {
  DATABASE_URL: string;
  PORT: number;
}

export function validateEnvironment(raw: Record<string, unknown>): Environment {
  return {
    DATABASE_URL: readRequiredString(raw, 'DATABASE_URL'),
    PORT: readPort(raw),
  };
}

function readRequiredString(raw: Record<string, unknown>, key: string): string {
  const value = raw[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Missing required environment variable ${key}`);
  }
  return value;
}

function readPort(raw: Record<string, unknown>): number {
  if (raw.PORT === undefined) {
    return DEFAULT_PORT;
  }
  const port = Number(raw.PORT);
  if (!Number.isInteger(port)) {
    throw new Error(`Environment variable PORT must be an integer, received "${String(raw.PORT)}"`);
  }
  return port;
}
