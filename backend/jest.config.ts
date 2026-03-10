import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['**/__tests__/**/*.test.ts'],
  // SQLite can't handle parallel writes across workers — serialize to one worker
  // to avoid SQLITE_BUSY errors
  maxWorkers: 1,
  // Each test file gets a fresh module registry — important because
  // tests share the Prisma client and we don't want state leaking between suites
  clearMocks: true,
  resetMocks: false,
  restoreMocks: false,
  // Longer timeout for DB operations and the concurrency test
  testTimeout: 30_000,
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: './tsconfig.test.json',
    }],
  },
};

export default config;
