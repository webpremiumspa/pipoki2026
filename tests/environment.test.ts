import { describe, expect, it } from "vitest";
import { loadEnvironment } from "../src/config/environment.js";

describe("configuración de entorno", () => {
  it("rechaza HTTP en producción", () => {
    expect(() =>
      loadEnvironment({
        NODE_ENV: "production",
        APP_URL: "http://example.com",
        PORT: "3000",
        TRUST_PROXY_HOPS: "1"
      })
    ).toThrow("APP_URL debe usar HTTPS");
  });

  it("acepta una configuración segura de producción", () => {
    const config = loadEnvironment({
      NODE_ENV: "production",
      APP_URL: "https://dev.webpremium.cl",
      PORT: "3000",
      TRUST_PROXY_HOPS: "1",
      APP_VERSION: "0.1.0"
    });

    expect(config.nodeEnv).toBe("production");
    expect(config.trustProxyHops).toBe(1);
  });
});

