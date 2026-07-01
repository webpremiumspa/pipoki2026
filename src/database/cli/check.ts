import "dotenv/config";
import { loadDatabaseConfig } from "../../config/database.js";
import { checkDatabaseConnection, createDatabasePool } from "../pool.js";
import { describeDatabaseError } from "../errors.js";

async function main(): Promise<void> {
  const config = loadDatabaseConfig();
  const pool = createDatabasePool(config);

  try {
    const identity = await checkDatabaseConnection(pool);

    console.info(
      JSON.stringify({
        level: "info",
        event: "database_connection_ok",
        database: identity.database,
        version: identity.version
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
      event: "database_connection_failed",
      ...describeDatabaseError(error)
    })
  );
  process.exitCode = 1;
});

