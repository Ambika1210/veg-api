import pool from '../database/db.js';

async function migrateToUuid() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Check if stores.id is already UUID
        const check = await client.query(`
            SELECT data_type FROM information_schema.columns
            WHERE table_name = 'stores' AND column_name = 'id';
        `);

        if (check.rows[0]?.data_type === 'uuid') {
            console.log('✅ Tables are already using UUID!');
            await client.query('ROLLBACK');
            return;
        }

        console.log('🔄 Migrating stores, users, and products to UUID...');

        // 1. Add UUID columns
        await client.query(`ALTER TABLE stores ADD COLUMN IF NOT EXISTS uuid_id UUID DEFAULT gen_random_uuid() NOT NULL;`);
        await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS uuid_id UUID DEFAULT gen_random_uuid() NOT NULL;`);
        await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS vendor_uuid UUID;`);
        await client.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS uuid_id UUID DEFAULT gen_random_uuid() NOT NULL;`);
        await client.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS vendor_uuid UUID;`);

        // 2. Map foreign keys
        await client.query(`
            UPDATE users u SET vendor_uuid = s.uuid_id
            FROM stores s WHERE u.vendor_id = s.id;
        `);
        await client.query(`
            UPDATE products p SET vendor_uuid = s.uuid_id
            FROM stores s WHERE p.vendor_id = s.id;
        `);

        // 3. Drop old constraints & columns
        await client.query(`ALTER TABLE products DROP CONSTRAINT IF EXISTS products_vendor_id_fkey;`);
        await client.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_vendor_id_fkey;`);

        await client.query(`ALTER TABLE products DROP CONSTRAINT IF EXISTS products_pkey;`);
        await client.query(`ALTER TABLE products DROP COLUMN id, DROP COLUMN vendor_id;`);
        await client.query(`ALTER TABLE products RENAME COLUMN uuid_id TO id;`);
        await client.query(`ALTER TABLE products RENAME COLUMN vendor_uuid TO vendor_id;`);
        await client.query(`ALTER TABLE products ADD PRIMARY KEY (id);`);

        await client.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_pkey;`);
        await client.query(`ALTER TABLE users DROP COLUMN id, DROP COLUMN vendor_id;`);
        await client.query(`ALTER TABLE users RENAME COLUMN uuid_id TO id;`);
        await client.query(`ALTER TABLE users RENAME COLUMN vendor_uuid TO vendor_id;`);
        await client.query(`ALTER TABLE users ADD PRIMARY KEY (id);`);

        await client.query(`ALTER TABLE stores DROP CONSTRAINT IF EXISTS stores_pkey;`);
        await client.query(`ALTER TABLE stores DROP COLUMN id;`);
        await client.query(`ALTER TABLE stores RENAME COLUMN uuid_id TO id;`);
        await client.query(`ALTER TABLE stores ADD PRIMARY KEY (id);`);

        // 4. Re-add foreign keys
        await client.query(`ALTER TABLE users ADD CONSTRAINT users_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES stores(id) ON DELETE SET NULL;`);
        await client.query(`ALTER TABLE products ADD CONSTRAINT products_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES stores(id) ON DELETE CASCADE;`);

        await client.query('COMMIT');
        console.log('✅ Successfully migrated all tables and existing data to UUID!');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

migrateToUuid();
