import type { Migration } from "./types.js";

export const defaultSettingsMigration: Migration = {
  version: "002",
  name: "default_settings",
  statements: [
    `INSERT IGNORE INTO app_settings (setting_key, setting_value, value_type) VALUES
      ('store_name', 'Pipoki', 'texto'),
      ('currency', 'CLP', 'texto'),
      ('pending_order_hours', '48', 'numero'),
      ('bank_transfer_instructions', '', 'texto'),
      ('pickup_address', '', 'texto')`
  ]
};

