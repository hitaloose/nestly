import { validateEnvironment } from './environment';

const VALID_RAW = {
  DATABASE_URL: 'postgres://localhost/nestly',
  PLUGGY_CLIENT_ID: 'client-id',
  PLUGGY_CLIENT_SECRET: 'client-secret',
  PLUGGY_ITEM_IDS: 'item-nubank,item-mercado-pago',
};

describe('validateEnvironment', () => {
  it('accepts an environment with DATABASE_URL', () => {
    const environment = validateEnvironment(VALID_RAW);

    expect(environment.DATABASE_URL).toBe('postgres://localhost/nestly');
  });

  it('defaults the port to 3000', () => {
    const environment = validateEnvironment(VALID_RAW);

    expect(environment.PORT).toBe(3000);
  });

  it('reads the port as a number', () => {
    const environment = validateEnvironment({ ...VALID_RAW, PORT: '8080' });

    expect(environment.PORT).toBe(8080);
  });

  it('fails when DATABASE_URL is missing', () => {
    const raw: Record<string, unknown> = { ...VALID_RAW };
    delete raw.DATABASE_URL;

    expect(() => validateEnvironment(raw)).toThrow(/DATABASE_URL/);
  });

  it('fails when PORT is not a number', () => {
    expect(() => validateEnvironment({ ...VALID_RAW, PORT: 'abc' })).toThrow(/PORT/);
  });

  it('reads the Pluggy credentials', () => {
    const environment = validateEnvironment(VALID_RAW);

    expect(environment.PLUGGY_CLIENT_ID).toBe('client-id');
    expect(environment.PLUGGY_CLIENT_SECRET).toBe('client-secret');
  });

  it.each(['PLUGGY_CLIENT_ID', 'PLUGGY_CLIENT_SECRET', 'PLUGGY_ITEM_IDS'])(
    'fails when %s is missing',
    (key) => {
      const raw: Record<string, unknown> = { ...VALID_RAW };
      delete raw[key];

      expect(() => validateEnvironment(raw)).toThrow(new RegExp(key));
    },
  );

  it('splits PLUGGY_ITEM_IDS into a trimmed list without empty entries', () => {
    const environment = validateEnvironment({
      ...VALID_RAW,
      PLUGGY_ITEM_IDS: ' item-nubank , item-mercado-pago ,',
    });

    expect(environment.PLUGGY_ITEM_IDS).toEqual([
      { itemId: 'item-nubank', institution: null },
      { itemId: 'item-mercado-pago', institution: null },
    ]);
  });

  it('reads the bank name written after the item id', () => {
    const environment = validateEnvironment({
      ...VALID_RAW,
      PLUGGY_ITEM_IDS: 'item-nubank: Nubank ,item-mercado-pago:Mercado Pago',
    });

    expect(environment.PLUGGY_ITEM_IDS).toEqual([
      { itemId: 'item-nubank', institution: 'Nubank' },
      { itemId: 'item-mercado-pago', institution: 'Mercado Pago' },
    ]);
  });

  it('fails when an item has an empty bank name', () => {
    expect(() => validateEnvironment({ ...VALID_RAW, PLUGGY_ITEM_IDS: 'item-nubank: ' })).toThrow(
      /PLUGGY_ITEM_IDS/,
    );
  });

  it('fails when PLUGGY_ITEM_IDS has no ids', () => {
    expect(() => validateEnvironment({ ...VALID_RAW, PLUGGY_ITEM_IDS: ' , ' })).toThrow(
      /PLUGGY_ITEM_IDS/,
    );
  });

  describe('Telegram', () => {
    it('is optional', () => {
      const environment = validateEnvironment(VALID_RAW);

      expect(environment.TELEGRAM_NESTLY_BOT_TOKEN).toBeNull();
      expect(environment.TELEGRAM_CHAT_IDS).toEqual([]);
    });

    it('reads the bot token and the chats separated by commas', () => {
      const environment = validateEnvironment({
        ...VALID_RAW,
        TELEGRAM_NESTLY_BOT_TOKEN: '123:abc',
        TELEGRAM_CHAT_IDS: ' 111 ,-222,, ',
      });

      expect(environment.TELEGRAM_NESTLY_BOT_TOKEN).toBe('123:abc');
      expect(environment.TELEGRAM_CHAT_IDS).toEqual(['111', '-222']);
    });

    it('reads an empty token as missing', () => {
      expect(
        validateEnvironment({ ...VALID_RAW, TELEGRAM_NESTLY_BOT_TOKEN: '' })
          .TELEGRAM_NESTLY_BOT_TOKEN,
      ).toBeNull();
    });
  });
});
