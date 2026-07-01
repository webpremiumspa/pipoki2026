import { createHash } from "node:crypto";
import type { Pool, PoolConnection, RowDataPacket } from "mysql2/promise";
import { migrations as registeredMigrations } from "./migrations/index.js";
import type { Migration } from "./migrations/types.js";

const MIGRATION_LOCK_TIMEOUT_SECONDS = 15;

interface LockRow extends RowDataPacket {
  acquired: number | null;
}

interface AppliedMigrationRow extends RowDataPacket {
  version: string;
  checksum: string;
}

export interface MigrationResult {
  applied: string[];
  skipped: string[];
}

export function calculateMigrationChecksum(migration: Migration): string {
  return createHash("sha256")
    .update(migration.version)
    .update("\n")
    .update(migration.name)
    .update("\n")
    .update(migration.statements.join("\n-- next statement --\n"))
    .digest("hex");
}

export function validateMigrationRegistry(
  migrations: readonly Migration[] = registeredMigrations
): void {
  const versions = new Set<string>();
  let previousVersion = "";

  for (const migration of migrations) {
    if (!/^\d{3,}$/.test(migration.version)) {
      throw new Error(`Versión de migración inválida: ${migration.version}`);
    }

    if (versions.has(migration.version)) {
      throw new Error(`Versión de migración duplicada: ${migration.version}`);
    }

    if (migration.version <= previousVersion) {
      throw new Error("Las migraciones deben estar ordenadas por versión");
    }

    if (!migration.name || migration.statements.length === 0) {
      throw new Error(`Migración incompleta: ${migration.version}`);
    }

    versions.add(migration.version);
    previousVersion = migration.version;
  }
}

async function ensureMigrationTable(connection: PoolConnection): Promise<void> {
  await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(32) NOT NULL,
    name VARCHAR(160) NOT NULL,
    checksum CHAR(64) NOT NULL,
    applied_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (version)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
}

async function acquireMigrationLock(
  connection: PoolConnection,
  databaseName: string
): Promise<string> {
  const lockName = `pipoki:migrations:${databaseName}`;
  const [rows] = await connection.query<LockRow[]>(
    "SELECT GET_LOCK(?, ?) AS acquired",
    [lockName, MIGRATION_LOCK_TIMEOUT_SECONDS]
  );

  if (Number(rows[0]?.acquired) !== 1) {
    throw new Error("No fue posible obtener el bloqueo exclusivo de migraciones");
  }

  return lockName;
}

async function releaseMigrationLock(
  connection: PoolConnection,
  lockName: string
): Promise<void> {
  await connection.query("SELECT RELEASE_LOCK(?)", [lockName]);
}

export async function runMigrations(
  pool: Pool,
  databaseName: string,
  migrations: readonly Migration[] = registeredMigrations
): Promise<MigrationResult> {
  validateMigrationRegistry(migrations);

  const connection = await pool.getConnection();
  let lockName: string | undefined;

  try {
    lockName = await acquireMigrationLock(connection, databaseName);
    await ensureMigrationTable(connection);

    const [appliedRows] = await connection.query<AppliedMigrationRow[]>(
      "SELECT version, checksum FROM schema_migrations ORDER BY version"
    );
    const appliedByVersion = new Map(
      appliedRows.map((migration) => [migration.version, migration.checksum])
    );
    const result: MigrationResult = { applied: [], skipped: [] };

    for (const migration of migrations) {
      const checksum = calculateMigrationChecksum(migration);
      const appliedChecksum = appliedByVersion.get(migration.version);

      if (appliedChecksum) {
        if (appliedChecksum !== checksum) {
          throw new Error(
            `La migración ${migration.version} fue modificada después de aplicarse`
          );
        }

        result.skipped.push(migration.version);
        continue;
      }

      for (const statement of migration.statements) {
        await connection.query(statement);
      }

      await connection.query(
        "INSERT INTO schema_migrations (version, name, checksum) VALUES (?, ?, ?)",
        [migration.version, migration.name, checksum]
      );
      result.applied.push(migration.version);
    }

    return result;
  } finally {
    if (lockName) {
      try {
        await releaseMigrationLock(connection, lockName);
      } catch {
        // La conexión se liberará de todos modos; el lock termina con ella.
      }
    }

    connection.release();
  }
}

