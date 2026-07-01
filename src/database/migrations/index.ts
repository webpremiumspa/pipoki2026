import { initialSchemaMigration } from "./001-initial-schema.js";
import { defaultSettingsMigration } from "./002-default-settings.js";
import type { Migration } from "./types.js";

export const migrations: readonly Migration[] = [
  initialSchemaMigration,
  defaultSettingsMigration
];

