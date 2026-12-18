export interface DatabaseConnection {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  /**
   * TLS settings, present only when the URL asks for TLS (`?sslaccept=strict`). Hosted MySQL such as
   * TiDB Cloud requires TLS on its public endpoint; a local XAMPP server does not offer it.
   */
  ssl?: { rejectUnauthorized: boolean };
}

/** Pool tuning read from the URL's query string. Every field is optional (defaults apply). */
export interface DatabasePoolOptions {
  /** `connection_limit`: the most connections the pool opens. */
  connectionLimit?: number;
  /** `connect_timeout` (seconds, Prisma's unit): how long opening one connection may take. */
  connectTimeoutMs?: number;
  /** `pool_timeout` (seconds, Prisma's unit): how long a query may wait for a free connection. */
  acquireTimeoutMs?: number;
}

function parseUrl(databaseUrl: string): URL {
  let url: URL;
  try {
    url = new URL(databaseUrl);
  } catch {
    throw new Error(
      'DATABASE_URL is not a valid URL (expected mysql://USER:PASSWORD@HOST:PORT/DATABASE).',
    );
  }
  if (url.protocol !== 'mysql:') {
    throw new Error('DATABASE_URL must use the mysql:// protocol.');
  }
  return url;
}

/**
 * `sslaccept` uses Prisma's own spelling, so ONE DATABASE_URL works for the Prisma CLI (migrations)
 * and for the driver adapter at runtime:
 *   strict               TLS, and the server certificate must be valid (TiDB Cloud, most hosts).
 *   accept_invalid_certs TLS, but any certificate is accepted (self-signed servers only).
 */
function sslFrom(url: URL): DatabaseConnection['ssl'] {
  const mode = url.searchParams.get('sslaccept');
  if (mode === null) return undefined;
  if (mode === 'strict') return { rejectUnauthorized: true };
  if (mode === 'accept_invalid_certs') return { rejectUnauthorized: false };
  throw new Error('DATABASE_URL sslaccept must be "strict" or "accept_invalid_certs".');
}

function positiveNumber(url: URL, name: string): number | undefined {
  const raw = url.searchParams.get(name);
  if (raw === null) return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`DATABASE_URL ${name} must be a positive number.`);
  }
  return value;
}

/**
 * Splits a `mysql://user:password@host:port/database` URL into connection parts.
 * XAMPP's default root user has an EMPTY password (`mysql://root:@localhost:3306/db`), which is valid.
 * User and password are percent-decoded, so `p%40ss` means `p@ss`.
 */
export function parseDatabaseUrl(databaseUrl: string): DatabaseConnection {
  const url = parseUrl(databaseUrl);
  const database = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (!database) {
    throw new Error(
      'DATABASE_URL must name a database, e.g. mysql://root:@localhost:3306/link_platform.',
    );
  }
  const ssl = sslFrom(url);
  return {
    host: url.hostname || 'localhost',
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    ...(ssl ? { ssl } : {}),
  };
}

/** `connection_limit`, `connect_timeout` and `pool_timeout` from the URL, as Prisma names them. */
export function parseDatabasePoolOptions(databaseUrl: string): DatabasePoolOptions {
  const url = parseUrl(databaseUrl);
  const connectionLimit = positiveNumber(url, 'connection_limit');
  const connectTimeout = positiveNumber(url, 'connect_timeout');
  const poolTimeout = positiveNumber(url, 'pool_timeout');
  return {
    ...(connectionLimit === undefined ? {} : { connectionLimit: Math.floor(connectionLimit) }),
    ...(connectTimeout === undefined ? {} : { connectTimeoutMs: connectTimeout * 1000 }),
    ...(poolTimeout === undefined ? {} : { acquireTimeoutMs: poolTimeout * 1000 }),
  };
}
