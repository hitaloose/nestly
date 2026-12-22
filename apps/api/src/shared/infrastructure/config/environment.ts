const DEFAULT_PORT = 3000;
const ITEM_NAME_SEPARATOR = ':';
const PLUGGY_ITEMS_KEY = 'PLUGGY_ITEM_IDS';

export interface PluggyItemEntry {
  itemId: string;
  institution: string | null;
}

export interface Environment {
  DATABASE_URL: string;
  PORT: number;
  PLUGGY_CLIENT_ID: string;
  PLUGGY_CLIENT_SECRET: string;
  PLUGGY_ITEM_IDS: PluggyItemEntry[];
  /** null when the daily report is not sent to Telegram. */
  TELEGRAM_NESTLY_BOT_TOKEN: string | null;
  TELEGRAM_CHAT_IDS: string[];
}

export function validateEnvironment(raw: Record<string, unknown>): Environment {
  return {
    DATABASE_URL: readDatabaseUrl(raw),
    PORT: readPort(raw),
    PLUGGY_CLIENT_ID: readRequiredString(raw, 'PLUGGY_CLIENT_ID'),
    PLUGGY_CLIENT_SECRET: readRequiredString(raw, 'PLUGGY_CLIENT_SECRET'),
    PLUGGY_ITEM_IDS: readRequiredList(raw, PLUGGY_ITEMS_KEY).map(parsePluggyItemEntry),
    TELEGRAM_NESTLY_BOT_TOKEN: readOptionalString(raw, 'TELEGRAM_NESTLY_BOT_TOKEN'),
    TELEGRAM_CHAT_IDS: splitList(readOptionalString(raw, 'TELEGRAM_CHAT_IDS') ?? ''),
  };
}

function readRequiredList(raw: Record<string, unknown>, key: string): string[] {
  const items = splitList(readRequiredString(raw, key));
  if (items.length === 0) {
    throw new Error(`Environment variable ${key} must list at least one value`);
  }
  return items;
}

// "<item id>:<bank name>", the name being optional.
function parsePluggyItemEntry(entry: string): PluggyItemEntry {
  const separatorIndex = entry.indexOf(ITEM_NAME_SEPARATOR);
  if (separatorIndex === -1) {
    return { itemId: entry, institution: null };
  }
  const institution = entry.slice(separatorIndex + 1).trim();
  if (institution.length === 0) {
    throw new Error(
      `Environment variable ${PLUGGY_ITEMS_KEY} has an empty bank name in "${entry}"`,
    );
  }
  return { itemId: entry.slice(0, separatorIndex).trim(), institution };
}

export function readDatabaseUrl(raw: Record<string, unknown>): string {
  return readRequiredString(raw, 'DATABASE_URL');
}

function splitList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function readOptionalString(raw: Record<string, unknown>, key: string): string | null {
  const value = raw[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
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
