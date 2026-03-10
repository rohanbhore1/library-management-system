/**
 * Test database setup — uses a separate SQLite file so tests
 * never touch the development database.
 *
 * We set DATABASE_URL before importing anything that creates a Prisma client,
 * because Prisma reads the env var at import time.
 */

import { execSync } from 'child_process';
import path from 'path';

const TEST_DB_URL =
  process.env['TEST_DATABASE_URL'] ?? 'file:./prisma/test.db';

// Point Prisma at the test database before any test imports the client
process.env['DATABASE_URL'] = TEST_DB_URL;
process.env['NODE_ENV'] = 'test';

// Run migrations on the test database before the suite starts.
// This ensures the schema is always up to date without manual steps.
execSync('npx prisma migrate deploy', {
  cwd: path.join(__dirname, '..'),
  env: { ...process.env, DATABASE_URL: TEST_DB_URL },
  stdio: 'pipe',
});
