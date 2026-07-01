import mysql, { type Pool, type PoolOptions, type RowDataPacket } from "mysql2/promise";
import type { DatabaseConfig } from "../config/database.js";

export interface DatabaseIdentity {
  database: string;
  version: string;
}

export function createDatabasePool(config: DatabaseConfig): Pool {
  const options: PoolOptions = {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    connectionLimit: config.connectionLimit,
    waitForConnections: true,
    queueLimit: 0,
    connectTimeout: 10_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    charset: "utf8mb4",
    timezone: "Z",
    multipleStatements: false,
    supportBigNumbers: true,
    bigNumberStrings: true
  };

  if (config.sslMode === "required") {
    options.ssl = { rejectUnauthorized: true };
  }

  return mysql.createPool(options);
}

interface IdentityRow extends RowDataPacket {
  databaseName: string;
  version: string;
}

export async function checkDatabaseConnection(pool: Pool): Promise<DatabaseIdentity> {
  const [rows] = await pool.query<IdentityRow[]>(
    "SELECT DATABASE() AS databaseName, VERSION() AS version"
  );
  const identity = rows[0];

  if (!identity?.databaseName || !identity.version) {
    throw new Error("MariaDB no devolvió la identidad de la conexión");
  }

  return {
    database: identity.databaseName,
    version: identity.version
  };
}

