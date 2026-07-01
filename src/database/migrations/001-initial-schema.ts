import type { Migration } from "./types.js";

export const initialSchemaMigration: Migration = {
  version: "001",
  name: "initial_schema",
  statements: [
    `CREATE TABLE IF NOT EXISTS admin_users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      google_subject VARCHAR(255) NOT NULL,
      email VARCHAR(254) NOT NULL,
      display_name VARCHAR(160) NOT NULL,
      avatar_url VARCHAR(2048) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      last_login_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_admin_users_google_subject (google_subject),
      UNIQUE KEY uq_admin_users_email (email),
      CONSTRAINT chk_admin_users_is_active CHECK (is_active IN (0, 1))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS categories (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(120) NOT NULL,
      slug VARCHAR(140) NOT NULL,
      description VARCHAR(500) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_categories_slug (slug),
      KEY idx_categories_catalog (is_active, sort_order, name),
      CONSTRAINT chk_categories_is_active CHECK (is_active IN (0, 1))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS products (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(180) NOT NULL,
      slug VARCHAR(200) NOT NULL,
      description TEXT NULL,
      has_variants TINYINT(1) NOT NULL DEFAULT 0,
      track_stock TINYINT(1) NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_products_slug (slug),
      KEY idx_products_catalog (is_active, name),
      CONSTRAINT chk_products_has_variants CHECK (has_variants IN (0, 1)),
      CONSTRAINT chk_products_track_stock CHECK (track_stock IN (0, 1)),
      CONSTRAINT chk_products_is_active CHECK (is_active IN (0, 1))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS product_variants (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      product_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(180) NOT NULL,
      sku VARCHAR(100) NULL,
      price_clp INT UNSIGNED NOT NULL,
      stock_quantity INT UNSIGNED NOT NULL DEFAULT 0,
      is_default TINYINT(1) NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_product_variants_sku (sku),
      KEY idx_product_variants_product (product_id, is_active, sort_order),
      CONSTRAINT fk_product_variants_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON UPDATE RESTRICT ON DELETE CASCADE,
      CONSTRAINT chk_product_variants_price CHECK (price_clp > 0),
      CONSTRAINT chk_product_variants_is_default CHECK (is_default IN (0, 1)),
      CONSTRAINT chk_product_variants_is_active CHECK (is_active IN (0, 1))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS product_images (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      product_id BIGINT UNSIGNED NOT NULL,
      storage_key VARCHAR(255) NOT NULL,
      mime_type VARCHAR(50) NOT NULL,
      file_size_bytes INT UNSIGNED NOT NULL,
      width_px SMALLINT UNSIGNED NOT NULL,
      height_px SMALLINT UNSIGNED NOT NULL,
      alt_text VARCHAR(180) NOT NULL DEFAULT '',
      sort_order TINYINT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_product_images_storage_key (storage_key),
      UNIQUE KEY uq_product_images_position (product_id, sort_order),
      CONSTRAINT fk_product_images_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON UPDATE RESTRICT ON DELETE CASCADE,
      CONSTRAINT chk_product_images_position CHECK (sort_order BETWEEN 0 AND 2),
      CONSTRAINT chk_product_images_size CHECK (file_size_bytes > 0),
      CONSTRAINT chk_product_images_dimensions CHECK (width_px > 0 AND height_px > 0)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS product_categories (
      product_id BIGINT UNSIGNED NOT NULL,
      category_id BIGINT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (product_id, category_id),
      KEY idx_product_categories_category (category_id, product_id),
      CONSTRAINT fk_product_categories_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON UPDATE RESTRICT ON DELETE CASCADE,
      CONSTRAINT fk_product_categories_category FOREIGN KEY (category_id)
        REFERENCES categories (id) ON UPDATE RESTRICT ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS orders (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      order_number VARCHAR(24) NOT NULL,
      public_token_hash CHAR(64) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'pendiente',
      payment_method VARCHAR(32) NOT NULL DEFAULT 'transferencia_bancaria',
      delivery_method VARCHAR(32) NOT NULL,
      shipping_quote_status VARCHAR(32) NOT NULL DEFAULT 'no_aplica',
      customer_email VARCHAR(254) NOT NULL,
      customer_phone VARCHAR(32) NOT NULL,
      customer_rut VARCHAR(12) NULL,
      shipping_address VARCHAR(255) NULL,
      shipping_commune VARCHAR(120) NULL,
      customer_notes VARCHAR(500) NULL,
      admin_notes TEXT NULL,
      carrier_name VARCHAR(120) NULL,
      tracking_number VARCHAR(180) NULL,
      product_subtotal_clp INT UNSIGNED NOT NULL,
      shipping_cost_clp INT UNSIGNED NULL,
      total_clp INT UNSIGNED NOT NULL,
      payment_confirmed_at DATETIME(3) NULL,
      expires_at DATETIME(3) NOT NULL,
      stock_released_at DATETIME(3) NULL,
      completed_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_orders_number (order_number),
      UNIQUE KEY uq_orders_public_token (public_token_hash),
      KEY idx_orders_status_created (status, created_at),
      KEY idx_orders_expiration (status, expires_at),
      KEY idx_orders_customer_email (customer_email, created_at),
      CONSTRAINT chk_orders_status CHECK (status IN (
        'pendiente', 'confirmado_pagado', 'preparando', 'enviado',
        'listo_para_retiro', 'completado', 'cancelado', 'reembolsado'
      )),
      CONSTRAINT chk_orders_payment_method CHECK (payment_method = 'transferencia_bancaria'),
      CONSTRAINT chk_orders_delivery_method CHECK (delivery_method IN ('retiro', 'envio_por_pagar')),
      CONSTRAINT chk_orders_shipping_quote CHECK (shipping_quote_status IN ('no_aplica', 'pendiente', 'confirmada')),
      CONSTRAINT chk_orders_subtotal CHECK (product_subtotal_clp > 0),
      CONSTRAINT chk_orders_total CHECK (total_clp >= product_subtotal_clp)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS order_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      order_id BIGINT UNSIGNED NOT NULL,
      product_id BIGINT UNSIGNED NULL,
      variant_id BIGINT UNSIGNED NULL,
      product_name VARCHAR(180) NOT NULL,
      variant_name VARCHAR(180) NOT NULL,
      sku VARCHAR(100) NULL,
      unit_price_clp INT UNSIGNED NOT NULL,
      quantity SMALLINT UNSIGNED NOT NULL,
      line_total_clp INT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      KEY idx_order_items_order (order_id),
      KEY idx_order_items_product (product_id),
      KEY idx_order_items_variant (variant_id),
      CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
        REFERENCES orders (id) ON UPDATE RESTRICT ON DELETE CASCADE,
      CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
        REFERENCES products (id) ON UPDATE RESTRICT ON DELETE SET NULL,
      CONSTRAINT fk_order_items_variant FOREIGN KEY (variant_id)
        REFERENCES product_variants (id) ON UPDATE RESTRICT ON DELETE SET NULL,
      CONSTRAINT chk_order_items_unit_price CHECK (unit_price_clp > 0),
      CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
      CONSTRAINT chk_order_items_total CHECK (line_total_clp = unit_price_clp * quantity)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS sessions (
      session_id VARCHAR(128) NOT NULL,
      session_data LONGTEXT NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (session_id),
      KEY idx_sessions_expiration (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS email_outbox (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      event_key VARCHAR(180) NOT NULL,
      recipient VARCHAR(254) NOT NULL,
      template_name VARCHAR(100) NOT NULL,
      payload JSON NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pendiente',
      attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
      available_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      locked_at DATETIME(3) NULL,
      sent_at DATETIME(3) NULL,
      last_error_code VARCHAR(100) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY uq_email_outbox_event (event_key),
      KEY idx_email_outbox_delivery (status, available_at),
      CONSTRAINT chk_email_outbox_status CHECK (status IN ('pendiente', 'enviando', 'enviado', 'fallido'))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS app_settings (
      setting_key VARCHAR(100) NOT NULL,
      setting_value LONGTEXT NOT NULL,
      value_type VARCHAR(20) NOT NULL DEFAULT 'texto',
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (setting_key),
      CONSTRAINT chk_app_settings_type CHECK (value_type IN ('texto', 'numero', 'booleano', 'json'))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  ]
};

