import { describe, expect, it } from "vitest";
import { migrations } from "../src/database/migrations/index.js";
import {
  calculateMigrationChecksum,
  validateMigrationRegistry
} from "../src/database/migrator.js";

const requiredTables = [
  "admin_users",
  "categories",
  "products",
  "product_variants",
  "product_images",
  "product_categories",
  "orders",
  "order_items",
  "sessions",
  "email_outbox",
  "app_settings"
];

describe("registro de migraciones", () => {
  it("está ordenado, es único y tiene checksums estables", () => {
    expect(() => validateMigrationRegistry()).not.toThrow();

    for (const migration of migrations) {
      expect(calculateMigrationChecksum(migration)).toMatch(/^[a-f0-9]{64}$/);
      expect(calculateMigrationChecksum(migration)).toBe(
        calculateMigrationChecksum(migration)
      );
    }
  });

  it("crea todas las tablas funcionales acordadas", () => {
    const schemaSql = migrations.flatMap((migration) => migration.statements).join("\n");

    for (const table of requiredTables) {
      expect(schemaSql).toContain(`CREATE TABLE IF NOT EXISTS ${table}`);
    }
  });

  it("no contiene operaciones destructivas", () => {
    const schemaSql = migrations.flatMap((migration) => migration.statements).join("\n");

    expect(schemaSql).not.toMatch(/\b(DROP|TRUNCATE)\b/i);
  });

  it("limita las imágenes a tres posiciones", () => {
    const schemaSql = migrations[0]?.statements.join("\n") ?? "";

    expect(schemaSql).toContain("sort_order BETWEEN 0 AND 2");
  });

  it("incluye los estados de pedido acordados", () => {
    const schemaSql = migrations[0]?.statements.join("\n") ?? "";

    for (const status of [
      "pendiente",
      "confirmado_pagado",
      "preparando",
      "enviado",
      "listo_para_retiro",
      "completado",
      "cancelado",
      "reembolsado"
    ]) {
      expect(schemaSql).toContain(`'${status}'`);
    }
  });
});

