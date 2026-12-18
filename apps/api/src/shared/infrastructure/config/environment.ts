const DEFAULT_PORT = 3000;

export interface Environment {
  DATABASE_URL: string;
  PORT: number;
  PLUGGY_CLIENT_ID: string;
  PLUGGY_CLIENT_SECRET: string;
  PLUGGY_ITEM_IDS: string[];
}

export function validateEnvironment(raw: Record<string, unknown>): Environment {
  return {
    DATABASE_URL: readDatabaseUrl(raw),
    PORT: readPort(raw),
    PLUGGY_CLIENT_ID: readRequiredString(raw, 'PLUGGY_CLIENT_ID'),
    PLUGGY_CLIENT_SECRET: readRequiredString(raw, 'PLUGGY_CLIENT_SECRET'),
    PLUGGY_ITEM_IDS: readRequiredList(raw, 'PLUGGY_ITEM_IDS'),
  };
}

function readRequiredList(raw: Record<string, unknown>, key: string): string[] {
  const items = readRequiredString(raw, key)
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (items.length === 0) {
    throw new Error(`Environment variable ${key} must list at least one value`);
  }
  return items;
}

export function readDatabaseUrl(raw: Record<string, unknown>): string {
  return readRequiredString(raw, 'DATABASE_URL');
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
