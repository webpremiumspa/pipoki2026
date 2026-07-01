import "dotenv/config";
import path from "node:path";
import { createApp } from "./app.js";
import { loadEnvironment } from "./config/environment.js";

const config = loadEnvironment();
const runtimeRoot = typeof __dirname === "string" && __dirname.endsWith("dist")
  ? __dirname
  : process.cwd();
const app = createApp({ config, runtimeRoot });

const server = app.listen(config.port, () => {
  console.info(
    JSON.stringify({
      level: "info",
      event: "server_started",
      port: config.port,
      environment: config.nodeEnv,
      version: config.appVersion
    })
  );
});

function shutdown(signal: string): void {
  console.info(JSON.stringify({ level: "info", event: "server_stopping", signal }));

  server.close((error) => {
    if (error) {
      console.error(JSON.stringify({ level: "error", event: "server_stop_failed" }));
      process.exitCode = 1;
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

