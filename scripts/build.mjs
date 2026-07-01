import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(projectRoot, "dist");

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

await build({
  absWorkingDir: projectRoot,
  entryPoints: [
    { in: "src/server.ts", out: "app" },
    { in: "src/database/cli/check.ts", out: "db-check" },
    { in: "src/database/cli/migrate.ts", out: "migrate" }
  ],
  outdir: "dist",
  bundle: true,
  platform: "node",
  target: "node24",
  format: "cjs",
  minify: false,
  sourcemap: false,
  legalComments: "none",
  logLevel: "info"
});

await Promise.all([
  cp(path.join(projectRoot, "src/views"), path.join(distDir, "views"), {
    recursive: true
  }),
  cp(path.join(projectRoot, "src/public"), path.join(distDir, "public"), {
    recursive: true
  })
]);

console.log("Paquete autocontenido generado en dist/");
