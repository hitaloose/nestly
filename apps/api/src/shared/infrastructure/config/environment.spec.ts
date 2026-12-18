import { validateEnvironment } from './environment';

describe('validateEnvironment', () => {
  it('accepts an environment with DATABASE_URL', () => {
    const environment = validateEnvironment({ DATABASE_URL: 'postgres://localhost/nestly' });

    expect(environment.DATABASE_URL).toBe('postgres://localhost/nestly');
  });

  it('defaults the port to 3000', () => {
    const environment = validateEnvironment({ DATABASE_URL: 'postgres://localhost/nestly' });

    expect(environment.PORT).toBe(3000);
  });

  it('reads the port as a number', () => {
    const environment = validateEnvironment({
      DATABASE_URL: 'postgres://localhost/nestly',
      PORT: '8080',
    });

    expect(environment.PORT).toBe(8080);
  });

  it('fails when DATABASE_URL is missing', () => {
    expect(() => validateEnvironment({})).toThrow(/DATABASE_URL/);
  });

  it('fails when PORT is not a number', () => {
    expect(() =>
      validateEnvironment({ DATABASE_URL: 'postgres://localhost/nestly', PORT: 'abc' }),
    ).toThrow(/PORT/);
  });
});
