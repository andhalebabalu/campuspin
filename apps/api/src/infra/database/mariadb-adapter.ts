import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { parseDatabasePoolOptions, parseDatabaseUrl } from './database-url.js';

/**
 * Builds the Prisma driver adapter for MySQL/MariaDB (XAMPP locally, TiDB Cloud / MySQL when
 * hosted). Shared by PrismaService (the API), the seed and the maintenance scripts, so every process
 * connects with identical settings.
 *
 * TLS and pool tuning come from the DATABASE_URL query string (`sslaccept`, `connection_limit`,
 * `connect_timeout`, `pool_timeout`), the same parameters the Prisma CLI reads for migrations.
 */
export function createMariaDbAdapter(databaseUrl: string): PrismaMariaDb {
  const { host, port, user, password, database, ssl } = parseDatabaseUrl(databaseUrl);
  const pool = parseDatabasePoolOptions(databaseUrl);
  return new PrismaMariaDb({
    host,
    port,
    user,
    password,
    database,
    ...(ssl ? { ssl } : {}),
    connectionLimit: pool.connectionLimit ?? 10,
    // Fail fast when the server is down (e.g. XAMPP MySQL not started) instead of hanging
    // requests: bound opening a connection, waiting for a pooled one, and pool start-up.
    // A remote database over TLS needs longer: set connect_timeout / pool_timeout in the URL.
    connectTimeout: pool.connectTimeoutMs ?? 3_000,
    acquireTimeout: pool.acquireTimeoutMs ?? 3_000,
    initializationTimeout: pool.connectTimeoutMs ?? 3_000,
  });
}
