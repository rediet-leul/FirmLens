import sql from 'mssql';

export interface DbConfigSummary {
  configured: boolean;
  server: string | null;
  database: string;
}

let poolPromise: Promise<sql.ConnectionPool> | null = null;
let lastConnectError: string | null = null;

export function getDbConfigSummary(): DbConfigSummary {
  const server = process.env.DB_SERVER?.trim() || null;
  const user = process.env.DB_USER?.trim() || null;
  const password = process.env.DB_PASSWORD || null;
  const database = process.env.DB_NAME?.trim() || 'FirmLens';
  return {
    configured: Boolean(server && user && password),
    server: server ? '[configured]' : null,
    database,
  };
}

export function getLastDbError(): string | null {
  return lastConnectError;
}

export async function getSqlPool(): Promise<sql.ConnectionPool | null> {
  const server = process.env.DB_SERVER?.trim();
  const user = process.env.DB_USER?.trim();
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME?.trim() || 'FirmLens';
  const portRaw = Number(process.env.DB_PORT || '1433');
  const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw < 65536 ? portRaw : 1433;

  if (!server || !user || !password) {
    lastConnectError = 'SQL Server environment variables are not configured.';
    return null;
  }

  if (!poolPromise) {
    const config: sql.config = {
      server,
      port,
      database,
      user,
      password,
      connectionTimeout: 8000,
      requestTimeout: 15000,
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },
      options: {
        encrypt: process.env.DB_ENCRYPT !== 'false',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true',
      },
    };

    poolPromise = sql
      .connect(config)
      .then((pool) => {
        lastConnectError = null;
        return pool;
      })
      .catch((err: unknown) => {
        lastConnectError = err instanceof Error ? err.message : 'Unable to connect to SQL Server';
        poolPromise = null;
        throw err;
      });
  }

  try {
    return await poolPromise;
  } catch {
    return null;
  }
}

export async function closeSqlPool(): Promise<void> {
  if (poolPromise) {
    try {
      const pool = await poolPromise;
      await pool.close();
    } catch {
      // ignore close error
    } finally {
      poolPromise = null;
    }
  }
}
