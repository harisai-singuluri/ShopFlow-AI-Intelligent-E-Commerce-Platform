-- Enforce case-insensitive email uniqueness at the database level
-- (PostgreSQL UNIQUE on VARCHAR is case-sensitive).
CREATE UNIQUE INDEX IF NOT EXISTS uq_customers_email_lower
    ON customers (LOWER(email));

-- Enforce at most one default address per customer at the database level.
CREATE UNIQUE INDEX IF NOT EXISTS uq_addresses_single_default_per_customer
    ON addresses (customer_id)
    WHERE is_default = TRUE;
