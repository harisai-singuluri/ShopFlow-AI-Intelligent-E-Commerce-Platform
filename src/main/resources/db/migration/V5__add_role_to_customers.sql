-- Add role-based authorization column to customers table.
-- Defaults existing and newly created customer accounts to ROLE_CUSTOMER.
ALTER TABLE customers
    ADD COLUMN IF NOT EXISTS role VARCHAR(30) NOT NULL DEFAULT 'ROLE_CUSTOMER';

ALTER TABLE customers
    DROP CONSTRAINT IF EXISTS chk_customers_role;

ALTER TABLE customers
    ADD CONSTRAINT chk_customers_role CHECK (role IN ('ROLE_CUSTOMER', 'ROLE_ADMIN'));
