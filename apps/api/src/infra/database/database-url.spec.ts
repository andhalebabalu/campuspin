import { parseDatabasePoolOptions, parseDatabaseUrl } from './database-url.js';

describe('parseDatabaseUrl', () => {
  it('parses the XAMPP default (root, empty password)', () => {
    expect(parseDatabaseUrl('mysql://root:@localhost:3306/link_platform')).toEqual({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: '',
      database: 'link_platform',
    });
  });

  it('parses a root user WITH a password and decodes percent-encoding', () => {
    expect(parseDatabaseUrl('mysql://root:p%40ss%3Aw%2Ford@127.0.0.1:3307/link_platform')).toEqual({
      host: '127.0.0.1',
      port: 3307,
      user: 'root',
      password: 'p@ss:w/ord',
      database: 'link_platform',
    });
  });

  it('defaults the port to 3306', () => {
    expect(parseDatabaseUrl('mysql://root:@localhost/link_platform').port).toBe(3306);
  });

  it('rejects malformed URLs, other protocols and a missing database name', () => {
    expect(() => parseDatabaseUrl('not a url')).toThrow(/valid URL/);
    expect(() => parseDatabaseUrl('postgres://u:p@localhost/db')).toThrow(/mysql:\/\//);
    expect(() => parseDatabaseUrl('mysql://root:@localhost:3306')).toThrow(/name a database/);
  });

  it('turns sslaccept into TLS options (TiDB Cloud and other hosted MySQL)', () => {
    const url = 'mysql://u.root:pw@gateway01.example.tidbcloud.com:4000/campuspin?sslaccept=strict';
    expect(parseDatabaseUrl(url)).toEqual({
      host: 'gateway01.example.tidbcloud.com',
      port: 4000,
      user: 'u.root',
      password: 'pw',
      database: 'campuspin',
      ssl: { rejectUnauthorized: true },
    });
    expect(parseDatabaseUrl('mysql://u:p@h/db?sslaccept=accept_invalid_certs').ssl).toEqual({
      rejectUnauthorized: false,
    });
    expect(parseDatabaseUrl('mysql://u:p@h/db').ssl).toBeUndefined();
    expect(() => parseDatabaseUrl('mysql://u:p@h/db?sslaccept=yes')).toThrow(/sslaccept/);
  });
});

describe('parseDatabasePoolOptions', () => {
  it('reads Prisma-style pool parameters (seconds become milliseconds)', () => {
    expect(
      parseDatabasePoolOptions(
        'mysql://u:p@h/db?sslaccept=strict&connection_limit=5&connect_timeout=10&pool_timeout=15',
      ),
    ).toEqual({ connectionLimit: 5, connectTimeoutMs: 10_000, acquireTimeoutMs: 15_000 });
  });

  it('returns nothing when the URL sets no pool parameters, and rejects nonsense', () => {
    expect(parseDatabasePoolOptions('mysql://root:@localhost:3306/link_platform')).toEqual({});
    expect(() => parseDatabasePoolOptions('mysql://u:p@h/db?connect_timeout=abc')).toThrow(
      /connect_timeout/,
    );
  });
});
