-- ====================================================================
-- Campus Care: Database Migration V1 — Foundation Baseline
-- ====================================================================

-- Foundation system metadata table
CREATE TABLE IF NOT EXISTS system_metadata (
    id INT AUTO_INCREMENT PRIMARY KEY,
    property_key VARCHAR(100) NOT NULL UNIQUE,
    property_value VARCHAR(255) NOT NULL,
    description VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed foundation baseline record
INSERT INTO system_metadata (property_key, property_value, description)
VALUES 
    ('app_name', 'Campus Care', 'Official platform title'),
    ('schema_version', '1.0.0-BASELINE', 'Baseline Flyway migration applied'),
    ('environment', 'foundation', 'Platform setup status')
ON DUPLICATE KEY UPDATE property_value = VALUES(property_value);
