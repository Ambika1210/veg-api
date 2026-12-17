CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_type') THEN 
        CREATE TYPE user_type AS ENUM ('SUPER_ADMIN', 'ADMIN'); 
    END IF; 
END $$;

ALTER TYPE user_type ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';
ALTER TYPE user_type ADD VALUE IF NOT EXISTS 'ADMIN';

CREATE TABLE IF NOT EXISTS stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_name VARCHAR(150) NOT NULL,
    store_image TEXT,
    store_address TEXT NOT NULL,
    city VARCHAR(100) DEFAULT 'Delhi',
    pincode VARCHAR(10),
    contact_phone VARCHAR(15),
    is_verified BOOLEAN DEFAULT FALSE,
    is_open BOOLEAN DEFAULT TRUE,
    commission_rate NUMERIC(5, 2) DEFAULT 10.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID REFERENCES stores(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(15),
    password_hash TEXT NOT NULL,
    role user_type NOT NULL DEFAULT 'ADMIN',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) DEFAULT 'VEGETABLES',
    image TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    stock_quantity NUMERIC(10, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(30) DEFAULT 'kg',
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
