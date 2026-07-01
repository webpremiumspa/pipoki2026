import "dotenv/config";
import { loadDatabaseConfig } from "../../config/database.js";
import { describeDatabaseError } from "../errors.js";
import { runMigrations } from "../migrator.js";
import { checkDatabaseConnection, createDatabasePool } from "../pool.js";

async function main(): Promise<void> {
  const config = loadDatabaseConfig();
  const pool = createDatabasePool(config);

  try {
    const identity = await checkDatabaseConnection(pool);
    const result = await runMigrations(pool, identity.database);

    console.info(
      JSON.stringify({
        level: "info",
        event: "database_migrations_complete",
        database: identity.database,
        version: identity.version,
        applied: result.applied,
        skipped: result.skipped
      })
    );
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(
    JSON.stringify({
      level: "error",
      event: "database_migrations_failed",
      ...describeDatabaseError(error)
    })
  );
  process.exitCode = 1;
});

