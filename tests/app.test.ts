import path from "node:path";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { AppConfig } from "../src/config/environment.js";

const config: AppConfig = {
  nodeEnv: "test",
  appUrl: "http://localhost:3000",
  port: 3000,
  trustProxyHops: 0,
  appVersion: "test"
};

const app = createApp({ config, runtimeRoot: path.resolve(".") });

describe("aplicación base", () => {
  it("responde el health check sin caché", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.body).toEqual({
      status: "ok",
      service: "pipoki-store",
      version: "test"
    });
  });

  it("sirve la página inicial con cabeceras seguras", async () => {
    const response = await request(app).get("/").expect(200);

    expect(response.text).toContain("Pipoki");
    expect(response.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  it("responde con una página 404", async () => {
    const response = await request(app).get("/ruta-inexistente").expect(404);

    expect(response.text).toContain("No encontramos esa página");
  });
});

