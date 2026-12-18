/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/test'],
  testRegex: '.*\\.(spec|int-spec|e2e-spec)\\.ts$',
  // Integration and e2e specs start a Postgres container.
  testTimeout: 120000,
  moduleNameMapper: {
    '^@nestly/shared$': '<rootDir>/../../packages/shared/src',
  },
};
