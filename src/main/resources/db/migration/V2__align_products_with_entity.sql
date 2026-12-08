DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'products'
          AND column_name = 'id'
          AND data_type IN ('bigint', 'integer')
    ) THEN
        ALTER TABLE products ALTER COLUMN id DROP DEFAULT;
        ALTER TABLE products ALTER COLUMN id TYPE UUID USING gen_random_uuid();
        ALTER TABLE products ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
END $$;

ALTER TABLE products
    ALTER COLUMN name TYPE VARCHAR(255),
    ALTER COLUMN description TYPE TEXT,
    ALTER COLUMN sku TYPE VARCHAR(64),
    ADD COLUMN IF NOT EXISTS available_quantity INTEGER NOT NULL DEFAULT 0;
