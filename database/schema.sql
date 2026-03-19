-- ============================================================================
-- LOGISTI Transport Platform - MySQL Database Schema
-- ============================================================================
--
-- Platform:    LOGISTI - منصة دليل النقل التفاعلي
-- Database:    MySQL 8.0+
-- Engine:      InnoDB (all tables)
-- Charset:     utf8mb4 / utf8mb4_unicode_ci (Arabic text support)
-- Timestamps:  All in UTC
--
-- Authentication:
--   This platform uses IdentityServer4 (SSO) for authentication.
--   We do NOT store passwords, tokens, or auth credentials.
--   Each user row links to the external identity via `identity_user_id`,
--   which is the UUID (sub claim) issued by IdentityServer4.
--   The `users` table stores profile/role data only.
--
-- Conventions:
--   - Primary keys: BIGINT UNSIGNED AUTO_INCREMENT
--   - Foreign keys: named fk_<table>_<column>
--   - Indexes: named idx_<table>_<column(s)>
--   - Soft delete: `deleted_at` TIMESTAMP NULL (NULL = active)
--   - Audit: `created_at` / `updated_at` on every table
--
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `logisti`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `logisti`;

-- ============================================================================
-- 1. LOOKUP TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- regions: Saudi administrative regions
-- Managed by admin (content management). Used for carrier coverage.
-- ----------------------------------------------------------------------------
CREATE TABLE `regions` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(100) NOT NULL COMMENT 'Arabic region name',
  `is_active`  TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_regions_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Saudi administrative regions lookup';

-- ----------------------------------------------------------------------------
-- transport_types: Categories of transport services
-- Managed by admin (content management).
-- ----------------------------------------------------------------------------
CREATE TABLE `transport_types` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(100) NOT NULL COMMENT 'Arabic transport type name',
  `icon`       VARCHAR(20)  NULL COMMENT 'Emoji or icon identifier',
  `is_active`  TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_transport_types_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Transport service categories (admin-managed)';

-- ----------------------------------------------------------------------------
-- shipment_types: Types of shipments (goods classification)
-- Used in transport request forms.
-- ----------------------------------------------------------------------------
CREATE TABLE `shipment_types` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(100) NOT NULL COMMENT 'Arabic shipment type name',
  `is_active`  TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_shipment_types_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Shipment/goods classification lookup';

-- ============================================================================
-- 2. USERS & COMPANIES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- users: Platform users linked to IdentityServer4
-- Stores role, status, and basic contact info.
-- Does NOT store passwords or auth tokens.
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identity_user_id`  VARCHAR(36) NOT NULL COMMENT 'UUID from IdentityServer4 (sub claim)',
  `role`              ENUM('shipper','carrier','admin') NOT NULL DEFAULT 'shipper',
  `status`            ENUM('active','pending','suspended') NOT NULL DEFAULT 'pending',
  `contact_person`    VARCHAR(200) NOT NULL COMMENT 'Full name of contact person',
  `phone`             VARCHAR(20)  NOT NULL,
  `email`             VARCHAR(255) NOT NULL,
  `avatar_url`        VARCHAR(500) NULL COMMENT 'Profile avatar URL',
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`        TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_identity_user_id` (`identity_user_id`),
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_status` (`status`),
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Platform users linked to IdentityServer4. No auth data stored.';

-- ----------------------------------------------------------------------------
-- companies: Company details for shippers and carriers
-- One-to-one with users (each user belongs to one company).
-- ----------------------------------------------------------------------------
CREATE TABLE `companies` (
  `id`                       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`                  BIGINT UNSIGNED NOT NULL COMMENT 'Owner user',
  `company_name`             VARCHAR(300) NOT NULL,
  `activity_type`            VARCHAR(200) NULL COMMENT 'Business activity type (carrier)',
  `commercial_reg_number`    VARCHAR(50)  NULL COMMENT 'Commercial registration number',
  `tax_number`               VARCHAR(50)  NULL COMMENT 'Tax/VAT number',
  `address`                  TEXT NULL COMMENT 'Full postal address',
  `emergency_contact`        VARCHAR(20)  NULL COMMENT 'Emergency phone number',
  `created_at`               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`               TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_companies_user_id` (`user_id`),
  INDEX `idx_companies_company_name` (`company_name`),
  INDEX `idx_companies_commercial_reg` (`commercial_reg_number`),
  CONSTRAINT `fk_companies_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Company/business details for shippers and carriers';

-- ============================================================================
-- 3. CARRIER-SPECIFIC TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- carrier_licenses: License/permit information for carriers
-- ----------------------------------------------------------------------------
CREATE TABLE `carrier_licenses` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`         BIGINT UNSIGNED NOT NULL COMMENT 'Carrier user',
  `license_number`  VARCHAR(100) NOT NULL,
  `license_type`    VARCHAR(200) NOT NULL COMMENT 'e.g. نقل بضائع عامة — ترخيص وزارة النقل',
  `expiry_date`     DATE NOT NULL,
  `license_file_url` VARCHAR(500) NULL COMMENT 'Uploaded license document URL',
  `status`          ENUM('active','expired','pending_review','revoked') NOT NULL DEFAULT 'pending_review',
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_carrier_licenses_user_id` (`user_id`),
  INDEX `idx_carrier_licenses_status` (`status`),
  INDEX `idx_carrier_licenses_expiry` (`expiry_date`),
  CONSTRAINT `fk_carrier_licenses_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carrier transport licenses and permits';

-- ----------------------------------------------------------------------------
-- carrier_regions: Many-to-many linking carriers to their coverage regions
-- ----------------------------------------------------------------------------
CREATE TABLE `carrier_regions` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED NOT NULL COMMENT 'Carrier user',
  `region_id`  BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carrier_regions` (`user_id`, `region_id`),
  INDEX `idx_carrier_regions_region_id` (`region_id`),
  CONSTRAINT `fk_carrier_regions_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_carrier_regions_region_id` FOREIGN KEY (`region_id`)
    REFERENCES `regions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carrier coverage regions (many-to-many)';

-- ----------------------------------------------------------------------------
-- carrier_transport_types: Many-to-many linking carriers to transport types
-- ----------------------------------------------------------------------------
CREATE TABLE `carrier_transport_types` (
  `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`           BIGINT UNSIGNED NOT NULL COMMENT 'Carrier user',
  `transport_type_id` BIGINT UNSIGNED NOT NULL,
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carrier_transport_types` (`user_id`, `transport_type_id`),
  INDEX `idx_carrier_transport_types_type_id` (`transport_type_id`),
  CONSTRAINT `fk_carrier_transport_types_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_carrier_transport_types_type_id` FOREIGN KEY (`transport_type_id`)
    REFERENCES `transport_types` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carrier offered transport types (many-to-many)';

-- ----------------------------------------------------------------------------
-- carrier_settings: Carrier-specific flags and preferences
-- ----------------------------------------------------------------------------
CREATE TABLE `carrier_settings` (
  `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`           BIGINT UNSIGNED NOT NULL COMMENT 'Carrier user',
  `accepts_online`    TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Accepts online/platform requests',
  `supports_tracking` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Provides real-time tracking',
  `badge`             ENUM('عادي','مميز','موثوق') NOT NULL DEFAULT 'عادي' COMMENT 'Admin-assigned badge',
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carrier_settings_user_id` (`user_id`),
  CONSTRAINT `fk_carrier_settings_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carrier-specific settings and admin-assigned badges';

-- ----------------------------------------------------------------------------
-- vehicles: Fleet management - trucks/vehicles per carrier
-- ----------------------------------------------------------------------------
CREATE TABLE `vehicles` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`       BIGINT UNSIGNED NOT NULL COMMENT 'Owner carrier user',
  `vehicle_type`  VARCHAR(200) NOT NULL COMMENT 'e.g. شاحنة مبردة, شاحنة مسطحة',
  `plate_number`  VARCHAR(50)  NOT NULL,
  `vehicle_model` VARCHAR(100) NULL COMMENT 'Year or model name',
  `max_load`      VARCHAR(50)  NULL COMMENT 'Maximum load capacity e.g. 12,000 كجم',
  `is_active`     TINYINT(1) NOT NULL DEFAULT 1,
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`    TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_vehicles_user_id` (`user_id`),
  INDEX `idx_vehicles_plate_number` (`plate_number`),
  CONSTRAINT `fk_vehicles_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carrier fleet - individual vehicles/trucks';

-- ----------------------------------------------------------------------------
-- vehicle_features: Features per vehicle (many-to-many with string values)
-- e.g. تبريد, GPS, تتبع مباشر, رافعة هيدروليكية
-- ----------------------------------------------------------------------------
CREATE TABLE `vehicle_features` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `vehicle_id`  BIGINT UNSIGNED NOT NULL,
  `feature`     VARCHAR(100) NOT NULL COMMENT 'Feature name in Arabic',
  `created_at`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_vehicle_features` (`vehicle_id`, `feature`),
  CONSTRAINT `fk_vehicle_features_vehicle_id` FOREIGN KEY (`vehicle_id`)
    REFERENCES `vehicles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Vehicle features/capabilities (cooling, GPS, etc.)';

-- ============================================================================
-- 4. TRANSPORT REQUESTS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- transport_requests: The main entity - a shipper's request for transport
-- Contains all shipment, route, and timing data from the create form.
-- ----------------------------------------------------------------------------
CREATE TABLE `transport_requests` (
  `id`                    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_number`        VARCHAR(20) NOT NULL COMMENT 'Human-readable ID e.g. TR-2026-001',
  `shipper_user_id`       BIGINT UNSIGNED NOT NULL COMMENT 'Shipper who created the request',
  `status`                ENUM('waiting','negotiation','accepted','in-progress','completed','cancelled')
                            NOT NULL DEFAULT 'waiting',

  -- Shipment data (Step 1 of create form)
  `shipment_type_id`      BIGINT UNSIGNED NULL COMMENT 'FK to shipment_types lookup',
  `shipment_type_text`    VARCHAR(200) NOT NULL COMMENT 'Shipment type label at time of creation',
  `shipment_description`  TEXT NULL COMMENT 'Detailed description of goods',
  `weight`                VARCHAR(50)  NULL COMMENT 'e.g. 2,500 كجم',
  `weight_kg`             DECIMAL(12,2) NULL COMMENT 'Numeric weight in kg for filtering',
  `volume`                VARCHAR(50)  NULL COMMENT 'Volume in cubic meters',
  `dimensions`            VARCHAR(100) NULL COMMENT 'e.g. 3x2x2 متر',
  `units_count`           INT UNSIGNED NULL COMMENT 'Number of units/packages',
  `declared_value`        DECIMAL(14,2) NULL COMMENT 'Declared goods value in SAR',
  `special_instructions`  TEXT NULL COMMENT 'Special handling instructions',

  -- Route data (Step 2 of create form)
  `origin`                VARCHAR(500) NOT NULL COMMENT 'Origin location (city + address)',
  `origin_region_id`      BIGINT UNSIGNED NULL COMMENT 'FK to regions for origin',
  `destination`           VARCHAR(500) NOT NULL COMMENT 'Destination location (city + address)',
  `destination_region_id` BIGINT UNSIGNED NULL COMMENT 'FK to regions for destination',
  `load_date`             DATE NULL COMMENT 'Requested loading date',
  `delivery_date`         DATE NULL COMMENT 'Requested/expected delivery date',
  `date_flexibility`      VARCHAR(100) NULL COMMENT 'e.g. ± يوم واحد',

  -- Execution tracking
  `execution_step`        ENUM('preparing','heading-to-pickup','loading','loading-done','on-the-way','delivered')
                            NULL DEFAULT NULL COMMENT 'Current execution step (set after acceptance)',
  `accepted_offer_id`     BIGINT UNSIGNED NULL COMMENT 'FK to the accepted offer (set later)',

  -- Delivery confirmation
  `delivery_confirmed`    TINYINT(1) NOT NULL DEFAULT 0,
  `rated`                 TINYINT(1) NOT NULL DEFAULT 0,
  `cancel_reason`         TEXT NULL,

  -- Timestamps
  `created_at`            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`            TIMESTAMP NULL DEFAULT NULL,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_transport_requests_number` (`request_number`),
  INDEX `idx_transport_requests_shipper` (`shipper_user_id`),
  INDEX `idx_transport_requests_status` (`status`),
  INDEX `idx_transport_requests_shipment_type` (`shipment_type_id`),
  INDEX `idx_transport_requests_origin_region` (`origin_region_id`),
  INDEX `idx_transport_requests_dest_region` (`destination_region_id`),
  INDEX `idx_transport_requests_load_date` (`load_date`),
  INDEX `idx_transport_requests_created_at` (`created_at`),
  INDEX `idx_transport_requests_deleted_at` (`deleted_at`),
  CONSTRAINT `fk_transport_requests_shipper` FOREIGN KEY (`shipper_user_id`)
    REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_transport_requests_shipment_type` FOREIGN KEY (`shipment_type_id`)
    REFERENCES `shipment_types` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_transport_requests_origin_region` FOREIGN KEY (`origin_region_id`)
    REFERENCES `regions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_transport_requests_dest_region` FOREIGN KEY (`destination_region_id`)
    REFERENCES `regions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Transport requests created by shippers - main transactional entity';

-- ----------------------------------------------------------------------------
-- request_attachments: Files uploaded with a transport request
-- e.g. photos of goods, packing lists, etc.
-- ----------------------------------------------------------------------------
CREATE TABLE `request_attachments` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id`   BIGINT UNSIGNED NOT NULL,
  `file_name`    VARCHAR(300) NOT NULL,
  `file_url`     VARCHAR(500) NOT NULL,
  `file_type`    VARCHAR(50) NULL COMMENT 'MIME type',
  `file_size`    INT UNSIGNED NULL COMMENT 'Size in bytes',
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_request_attachments_request_id` (`request_id`),
  CONSTRAINT `fk_request_attachments_request_id` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='File attachments uploaded with transport requests';

-- ============================================================================
-- 5. OFFERS / PROPOSALS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- offers: Carrier bids/proposals on transport requests
-- ----------------------------------------------------------------------------
CREATE TABLE `offers` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id`      BIGINT UNSIGNED NOT NULL,
  `carrier_user_id` BIGINT UNSIGNED NOT NULL COMMENT 'Carrier who submitted the offer',
  `price`           DECIMAL(12,2) NOT NULL COMMENT 'Offered price in SAR',
  `delivery_days`   VARCHAR(50) NOT NULL COMMENT 'e.g. يومين, 3 أيام',
  `delivery_days_num` INT UNSIGNED NULL COMMENT 'Numeric days for sorting',
  `vehicle_type`    VARCHAR(200) NULL COMMENT 'Proposed vehicle type',
  `insurance`       TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Includes insurance coverage',
  `negotiable`      TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Price is negotiable',
  `notes`           TEXT NULL COMMENT 'Carrier notes/comments',
  `status`          ENUM('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_offers_request_id` (`request_id`),
  INDEX `idx_offers_carrier_user_id` (`carrier_user_id`),
  INDEX `idx_offers_status` (`status`),
  INDEX `idx_offers_price` (`price`),
  UNIQUE KEY `uq_offers_request_carrier` (`request_id`, `carrier_user_id`),
  CONSTRAINT `fk_offers_request_id` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_offers_carrier_user_id` FOREIGN KEY (`carrier_user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Carrier offers/bids on transport requests';

-- Add the deferred FK from transport_requests to offers (accepted_offer_id)
ALTER TABLE `transport_requests`
  ADD CONSTRAINT `fk_transport_requests_accepted_offer` FOREIGN KEY (`accepted_offer_id`)
    REFERENCES `offers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- ============================================================================
-- 6. CHAT / NEGOTIATION
-- ============================================================================

-- ----------------------------------------------------------------------------
-- chat_messages: Negotiation messages between shipper and carrier per offer
-- ----------------------------------------------------------------------------
CREATE TABLE `chat_messages` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `offer_id`     BIGINT UNSIGNED NOT NULL COMMENT 'The offer being negotiated',
  `sender_user_id` BIGINT UNSIGNED NOT NULL,
  `message`      TEXT NOT NULL,
  `is_read`      TINYINT(1) NOT NULL DEFAULT 0,
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_chat_messages_offer_id` (`offer_id`),
  INDEX `idx_chat_messages_sender` (`sender_user_id`),
  INDEX `idx_chat_messages_created_at` (`created_at`),
  CONSTRAINT `fk_chat_messages_offer_id` FOREIGN KEY (`offer_id`)
    REFERENCES `offers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_chat_messages_sender` FOREIGN KEY (`sender_user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Chat messages for offer negotiation between shipper and carrier';

-- ============================================================================
-- 7. EXECUTION & TRACKING
-- ============================================================================

-- ----------------------------------------------------------------------------
-- execution_status_updates: Timeline entries tracking shipment progress
-- Each row represents one step completion in the 6-step execution flow.
-- ----------------------------------------------------------------------------
CREATE TABLE `execution_status_updates` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id`   BIGINT UNSIGNED NOT NULL,
  `step`         ENUM('preparing','heading-to-pickup','loading','loading-done','on-the-way','delivered') NOT NULL,
  `updated_by`   BIGINT UNSIGNED NOT NULL COMMENT 'Carrier user who posted the update',
  `notes`        TEXT NULL,
  `occurred_at`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'When the step actually happened',
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_execution_updates_request_id` (`request_id`),
  INDEX `idx_execution_updates_step` (`step`),
  UNIQUE KEY `uq_execution_updates_request_step` (`request_id`, `step`),
  CONSTRAINT `fk_execution_updates_request_id` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_execution_updates_updated_by` FOREIGN KEY (`updated_by`)
    REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='6-step execution timeline updates per transport request';

-- ----------------------------------------------------------------------------
-- request_vehicle_assignments: Vehicle and driver assigned to an accepted request
-- Set by carrier after offer is accepted.
-- ----------------------------------------------------------------------------
CREATE TABLE `request_vehicle_assignments` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id`      BIGINT UNSIGNED NOT NULL,
  `vehicle_id`      BIGINT UNSIGNED NULL COMMENT 'FK to vehicles table (optional)',
  `plate_number`    VARCHAR(50)  NOT NULL,
  `vehicle_type`    VARCHAR(200) NULL,
  `vehicle_model`   VARCHAR(100) NULL,
  `driver_name`     VARCHAR(200) NOT NULL,
  `driver_phone`    VARCHAR(20)  NOT NULL,
  `driver_license`  VARCHAR(50)  NULL,
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_request_vehicle_request_id` (`request_id`),
  INDEX `idx_request_vehicle_vehicle_id` (`vehicle_id`),
  CONSTRAINT `fk_request_vehicle_request_id` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_request_vehicle_vehicle_id` FOREIGN KEY (`vehicle_id`)
    REFERENCES `vehicles` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Vehicle and driver assigned to execute a transport request';

-- ============================================================================
-- 8. DELIVERY CONFIRMATIONS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- delivery_confirmations: Proof of delivery submitted by shipper or carrier
-- ----------------------------------------------------------------------------
CREATE TABLE `delivery_confirmations` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id`      BIGINT UNSIGNED NOT NULL,
  `confirmed_by`    BIGINT UNSIGNED NOT NULL COMMENT 'User who confirmed delivery',
  `receiver_name`   VARCHAR(200) NOT NULL,
  `delivery_date`   DATE NOT NULL,
  `notes`           TEXT NULL,
  `photo_url`       VARCHAR(500) NULL COMMENT 'Proof-of-delivery photo URL',
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_delivery_confirmations_request` (`request_id`),
  CONSTRAINT `fk_delivery_confirmations_request` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_delivery_confirmations_user` FOREIGN KEY (`confirmed_by`)
    REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Delivery confirmation records with receiver info and proof';

-- ============================================================================
-- 9. RATINGS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- ratings: Shipper rates the carrier after delivery (5 criteria + comment)
-- ----------------------------------------------------------------------------
CREATE TABLE `ratings` (
  `id`                       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id`               BIGINT UNSIGNED NOT NULL,
  `shipper_user_id`          BIGINT UNSIGNED NOT NULL COMMENT 'Shipper who gave the rating',
  `carrier_user_id`          BIGINT UNSIGNED NOT NULL COMMENT 'Carrier being rated',
  `time_punctuality`         TINYINT UNSIGNED NOT NULL COMMENT '1-5 stars: الالتزام بالوقت',
  `goods_safety`             TINYINT UNSIGNED NOT NULL COMMENT '1-5 stars: سلامة البضاعة',
  `driver_professionalism`   TINYINT UNSIGNED NOT NULL COMMENT '1-5 stars: احترافية السائق',
  `communication`            TINYINT UNSIGNED NOT NULL COMMENT '1-5 stars: التواصل',
  `pricing`                  TINYINT UNSIGNED NOT NULL COMMENT '1-5 stars: التسعير',
  `overall_rating`           DECIMAL(2,1) NOT NULL COMMENT 'Computed average of 5 criteria',
  `comment`                  TEXT NULL COMMENT 'Written review text',
  `created_at`               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_ratings_request` (`request_id`),
  INDEX `idx_ratings_carrier` (`carrier_user_id`),
  INDEX `idx_ratings_shipper` (`shipper_user_id`),
  INDEX `idx_ratings_overall` (`overall_rating`),
  INDEX `idx_ratings_created_at` (`created_at`),
  CONSTRAINT `fk_ratings_request_id` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ratings_shipper` FOREIGN KEY (`shipper_user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ratings_carrier` FOREIGN KEY (`carrier_user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Shipper ratings of carriers with 5 criteria (1-5 stars each)';

-- ============================================================================
-- 10. COMPLAINTS / REPORTS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- complaints: Issue reports filed by shippers or carriers
-- ----------------------------------------------------------------------------
CREATE TABLE `complaints` (
  `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `complaint_number`  VARCHAR(20) NOT NULL COMMENT 'Human-readable ID e.g. CMP-301',
  `request_id`        BIGINT UNSIGNED NOT NULL COMMENT 'Related transport request',
  `complainant_id`    BIGINT UNSIGNED NOT NULL COMMENT 'User who filed the complaint',
  `defendant_id`      BIGINT UNSIGNED NOT NULL COMMENT 'User being complained about',
  `type`              VARCHAR(200) NOT NULL COMMENT 'Complaint category e.g. تأخير في التسليم',
  `description`       TEXT NOT NULL COMMENT 'Detailed complaint description',
  `status`            ENUM('open','investigating','resolved') NOT NULL DEFAULT 'open',
  `resolution_notes`  TEXT NULL COMMENT 'Admin resolution notes',
  `resolved_by`       BIGINT UNSIGNED NULL COMMENT 'Admin who resolved',
  `resolved_at`       TIMESTAMP NULL DEFAULT NULL,
  `created_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_complaints_number` (`complaint_number`),
  INDEX `idx_complaints_request_id` (`request_id`),
  INDEX `idx_complaints_complainant` (`complainant_id`),
  INDEX `idx_complaints_defendant` (`defendant_id`),
  INDEX `idx_complaints_status` (`status`),
  INDEX `idx_complaints_created_at` (`created_at`),
  CONSTRAINT `fk_complaints_request_id` FOREIGN KEY (`request_id`)
    REFERENCES `transport_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_complaints_complainant` FOREIGN KEY (`complainant_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_complaints_defendant` FOREIGN KEY (`defendant_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_complaints_resolved_by` FOREIGN KEY (`resolved_by`)
    REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Complaints/reports filed by users about transport issues';

-- ----------------------------------------------------------------------------
-- complaint_evidence: Evidence files attached to complaints
-- ----------------------------------------------------------------------------
CREATE TABLE `complaint_evidence` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `complaint_id`  BIGINT UNSIGNED NOT NULL,
  `file_name`     VARCHAR(300) NOT NULL,
  `file_url`      VARCHAR(500) NOT NULL,
  `file_type`     VARCHAR(50) NULL COMMENT 'MIME type',
  `file_size`     INT UNSIGNED NULL COMMENT 'Size in bytes',
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_complaint_evidence_complaint_id` (`complaint_id`),
  CONSTRAINT `fk_complaint_evidence_complaint_id` FOREIGN KEY (`complaint_id`)
    REFERENCES `complaints` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Evidence files (photos, documents) attached to complaints';

-- ============================================================================
-- 11. DOCUMENTS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- documents: User-uploaded documents (commercial reg, insurance, etc.)
-- Managed via user profile. Admin reviews and approves/rejects.
-- ----------------------------------------------------------------------------
CREATE TABLE `documents` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`      BIGINT UNSIGNED NOT NULL,
  `name`         VARCHAR(300) NOT NULL COMMENT 'Document title e.g. السجل التجاري',
  `file_url`     VARCHAR(500) NOT NULL,
  `file_type`    VARCHAR(50) NULL COMMENT 'MIME type or extension (PDF, JPG)',
  `file_size`    INT UNSIGNED NULL COMMENT 'Size in bytes',
  `status`       ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `rejection_reason` TEXT NULL COMMENT 'Reason if rejected by admin',
  `reviewed_by`  BIGINT UNSIGNED NULL COMMENT 'Admin who reviewed',
  `reviewed_at`  TIMESTAMP NULL DEFAULT NULL,
  `upload_date`  DATE NOT NULL,
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_documents_user_id` (`user_id`),
  INDEX `idx_documents_status` (`status`),
  CONSTRAINT `fk_documents_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_documents_reviewed_by` FOREIGN KEY (`reviewed_by`)
    REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='User-uploaded documents (commercial reg, licenses, insurance, etc.)';

-- ============================================================================
-- 12. NOTIFICATIONS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- notification_settings: Per-user notification preferences
-- ----------------------------------------------------------------------------
CREATE TABLE `notification_settings` (
  `id`                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`             BIGINT UNSIGNED NOT NULL,
  `email_enabled`       TINYINT(1) NOT NULL DEFAULT 1,
  `sms_enabled`         TINYINT(1) NOT NULL DEFAULT 1,
  `platform_enabled`    TINYINT(1) NOT NULL DEFAULT 1,
  `event_new_offers`    TINYINT(1) NOT NULL DEFAULT 1,
  `event_status_updates` TINYINT(1) NOT NULL DEFAULT 1,
  `event_payment`       TINYINT(1) NOT NULL DEFAULT 1,
  `event_marketing`     TINYINT(1) NOT NULL DEFAULT 0,
  `created_at`          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_notification_settings_user_id` (`user_id`),
  CONSTRAINT `fk_notification_settings_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Per-user notification channel and event preferences';

-- ----------------------------------------------------------------------------
-- notifications: Notification log (in-app, email, SMS)
-- ----------------------------------------------------------------------------
CREATE TABLE `notifications` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`      BIGINT UNSIGNED NOT NULL COMMENT 'Recipient user',
  `title`        VARCHAR(300) NOT NULL,
  `body`         TEXT NULL,
  `channel`      ENUM('platform','email','sms') NOT NULL DEFAULT 'platform',
  `type`         VARCHAR(100) NULL COMMENT 'Notification category e.g. offer_received, status_update',
  `reference_type` VARCHAR(50) NULL COMMENT 'Related entity type e.g. request, offer, complaint',
  `reference_id`   BIGINT UNSIGNED NULL COMMENT 'Related entity ID',
  `is_read`      TINYINT(1) NOT NULL DEFAULT 0,
  `read_at`      TIMESTAMP NULL DEFAULT NULL,
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_notifications_user_id` (`user_id`),
  INDEX `idx_notifications_is_read` (`user_id`, `is_read`),
  INDEX `idx_notifications_type` (`type`),
  INDEX `idx_notifications_created_at` (`created_at`),
  CONSTRAINT `fk_notifications_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Notification log for all channels (platform, email, SMS)';

-- ============================================================================
-- 13. ADMIN TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- carrier_suspensions: Log of carrier suspension/reactivation actions
-- ----------------------------------------------------------------------------
CREATE TABLE `carrier_suspensions` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `carrier_user_id` BIGINT UNSIGNED NOT NULL,
  `action`          ENUM('suspended','reactivated') NOT NULL,
  `reason`          TEXT NOT NULL COMMENT 'Reason for suspension',
  `admin_user_id`   BIGINT UNSIGNED NOT NULL COMMENT 'Admin who performed the action',
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_carrier_suspensions_carrier` (`carrier_user_id`),
  INDEX `idx_carrier_suspensions_admin` (`admin_user_id`),
  INDEX `idx_carrier_suspensions_created_at` (`created_at`),
  CONSTRAINT `fk_carrier_suspensions_carrier` FOREIGN KEY (`carrier_user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_carrier_suspensions_admin` FOREIGN KEY (`admin_user_id`)
    REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Audit log of carrier suspension and reactivation actions';

-- ----------------------------------------------------------------------------
-- carrier_badge_history: Log of badge changes by admin
-- ----------------------------------------------------------------------------
CREATE TABLE `carrier_badge_history` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `carrier_user_id` BIGINT UNSIGNED NOT NULL,
  `old_badge`       ENUM('عادي','مميز','موثوق') NULL,
  `new_badge`       ENUM('عادي','مميز','موثوق') NOT NULL,
  `admin_user_id`   BIGINT UNSIGNED NOT NULL,
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_carrier_badge_history_carrier` (`carrier_user_id`),
  CONSTRAINT `fk_badge_history_carrier` FOREIGN KEY (`carrier_user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_badge_history_admin` FOREIGN KEY (`admin_user_id`)
    REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Audit log of admin-assigned carrier badge changes';

-- ============================================================================
-- 14. SEED DATA
-- ============================================================================

-- Saudi regions (13 administrative regions)
INSERT INTO `regions` (`name`, `is_active`) VALUES
  ('الرياض', 1),
  ('مكة المكرمة', 1),
  ('المنطقة الشرقية', 1),
  ('المدينة المنورة', 1),
  ('القصيم', 1),
  ('عسير', 1),
  ('تبوك', 1),
  ('حائل', 1),
  ('جازان', 1),
  ('نجران', 1),
  ('الباحة', 1),
  ('الجوف', 1),
  ('الحدود الشمالية', 1);

-- Transport types
INSERT INTO `transport_types` (`name`, `icon`, `is_active`) VALUES
  ('بضائع عامة', '📦', 1),
  ('حاويات', '🚢', 1),
  ('نقل مبرد', '❄️', 1),
  ('مواد خطرة', '⚠️', 1),
  ('أثاث ومنقولات', '🪑', 1),
  ('معدات ثقيلة', '🏗️', 1),
  ('إلكترونيات', '💻', 1),
  ('مواد غذائية', '🍎', 1);

-- Shipment types (goods classification, used in request forms)
INSERT INTO `shipment_types` (`name`, `is_active`) VALUES
  ('بضائع عامة', 1),
  ('نقل مبرد', 1),
  ('مواد خطرة', 1),
  ('حاويات', 1),
  ('أثاث ومنقولات', 1),
  ('إلكترونيات', 1),
  ('معدات ثقيلة', 1),
  ('مواد غذائية', 1),
  ('مواد كيميائية', 1),
  ('مواد بناء', 1),
  ('سيارات ومركبات', 1);

-- ============================================================================
-- 15. VIEWS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- carrier_directory_view: Powers the carrier directory/search page
-- Aggregates carrier info with company, license, ratings, and settings.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `carrier_directory_view` AS
SELECT
  u.id                       AS carrier_id,
  u.identity_user_id,
  c.company_name,
  u.phone,
  u.email,
  cl.license_type,
  cl.license_number,
  cs.accepts_online,
  cs.supports_tracking,
  cs.badge,
  COALESCE(r_avg.avg_rating, 0)    AS rating,
  COALESCE(r_avg.review_count, 0)  AS review_count,
  u.status,
  u.created_at
FROM `users` u
  INNER JOIN `companies` c ON c.user_id = u.id
  LEFT JOIN `carrier_licenses` cl ON cl.user_id = u.id AND cl.status = 'active'
  LEFT JOIN `carrier_settings` cs ON cs.user_id = u.id
  LEFT JOIN (
    SELECT
      carrier_user_id,
      ROUND(AVG(overall_rating), 1) AS avg_rating,
      COUNT(*)                       AS review_count
    FROM `ratings`
    GROUP BY carrier_user_id
  ) r_avg ON r_avg.carrier_user_id = u.id
WHERE u.role = 'carrier'
  AND u.status = 'active'
  AND u.deleted_at IS NULL;

-- ----------------------------------------------------------------------------
-- request_summary_view: Summary of transport requests with offer counts
-- Used for shipper's "My Requests" page and admin order monitoring.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `request_summary_view` AS
SELECT
  tr.id,
  tr.request_number,
  tr.shipper_user_id,
  shipper_co.company_name   AS shipper_company,
  tr.status,
  tr.shipment_type_text,
  tr.origin,
  tr.destination,
  tr.weight,
  tr.load_date,
  tr.delivery_date,
  tr.execution_step,
  tr.delivery_confirmed,
  tr.rated,
  tr.created_at,
  COALESCE(o_cnt.offers_count, 0)   AS offers_count,
  COALESCE(o_cnt.pending_offers, 0) AS pending_offers,
  accepted.carrier_company          AS accepted_carrier,
  accepted.price                    AS accepted_price
FROM `transport_requests` tr
  INNER JOIN `users` shipper_u ON shipper_u.id = tr.shipper_user_id
  LEFT JOIN `companies` shipper_co ON shipper_co.user_id = shipper_u.id
  LEFT JOIN (
    SELECT
      request_id,
      COUNT(*)                                    AS offers_count,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_offers
    FROM `offers`
    GROUP BY request_id
  ) o_cnt ON o_cnt.request_id = tr.id
  LEFT JOIN (
    SELECT
      o.request_id,
      co.company_name AS carrier_company,
      o.price
    FROM `offers` o
      INNER JOIN `companies` co ON co.user_id = o.carrier_user_id
    WHERE o.status = 'accepted'
  ) accepted ON accepted.request_id = tr.id
WHERE tr.deleted_at IS NULL;

-- ----------------------------------------------------------------------------
-- admin_kpi_view: KPI metrics for the admin dashboard
-- Returns one row with aggregated platform-wide statistics.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `admin_kpi_view` AS
SELECT
  (SELECT COUNT(*) FROM `users` WHERE deleted_at IS NULL)
    AS total_users,
  (SELECT COUNT(*) FROM `users` WHERE role = 'carrier' AND status = 'active' AND deleted_at IS NULL)
    AS active_carriers,
  (SELECT COUNT(*) FROM `users` WHERE role = 'carrier' AND status = 'pending' AND deleted_at IS NULL)
    AS pending_carriers,
  (SELECT COUNT(*) FROM `users` WHERE role = 'carrier' AND status = 'suspended' AND deleted_at IS NULL)
    AS suspended_carriers,
  (SELECT COUNT(*) FROM `transport_requests` WHERE deleted_at IS NULL AND created_at >= DATE_FORMAT(NOW(), '%Y-%m-01'))
    AS requests_this_month,
  (SELECT COUNT(*) FROM `transport_requests` WHERE status = 'completed' AND deleted_at IS NULL AND created_at >= DATE_FORMAT(NOW(), '%Y-%m-01'))
    AS completed_this_month,
  (SELECT COUNT(*) FROM `transport_requests` WHERE status = 'cancelled' AND deleted_at IS NULL AND created_at >= DATE_FORMAT(NOW(), '%Y-%m-01'))
    AS cancelled_this_month,
  (SELECT COUNT(*) FROM `transport_requests` WHERE status = 'in-progress' AND deleted_at IS NULL)
    AS in_progress_total,
  (SELECT COUNT(*) FROM `complaints` WHERE status = 'open')
    AS open_complaints,
  (SELECT COUNT(*) FROM `complaints` WHERE status = 'investigating')
    AS investigating_complaints,
  (SELECT COALESCE(ROUND(AVG(overall_rating), 2), 0) FROM `ratings`)
    AS platform_avg_rating;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
