import { describe, expect, it } from "vitest";
import { loadDatabaseConfig } from "../src/config/database.js";

const validEnvironment = {
  DB_HOST: "127.0.0.1",
  DB_PORT: "3306",
  DB_NAME: "webpremi_pipoki",
  DB_USER: "webpremi_pipokiapp",
  DB_PASSWORD: "a-strong-local-test-password",
  DB_CONNECTION_LIMIT: "5",
  DB_SSL_MODE: "disabled"
};

describe("configuración MariaDB", () => {
  it("carga una configuración válida", () => {
    const config = loadDatabaseConfig(validEnvironment);

    expect(config.database).toBe("webpremi_pipoki");
    expect(config.port).toBe(3306);
    expect(config.connectionLimit).toBe(5);
    expect(config.sslMode).toBe("disabled");
  });

  it("exige una contraseña", () => {
    expect(() =>
      loadDatabaseConfig({ ...validEnvironment, DB_PASSWORD: "" })
    ).toThrow("DB_PASSWORD: es obligatoria");
  });

  it("rechaza nombres de base manipulables", () => {
    expect(() =>
      loadDatabaseConfig({ ...validEnvironment, DB_NAME: "pipoki; DROP DATABASE mysql" })
    ).toThrow("DB_NAME: contiene caracteres no permitidos");
  });
});

