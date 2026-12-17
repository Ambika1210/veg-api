import pool from '../../database/db.js';

const VENDOR_FIELDS = `id, store_name, store_image, store_address, city, pincode, contact_phone, is_verified, is_open, commission_rate, created_at, updated_at`;

class VendorRepository {
    async createVendorInDb({
        store_name,
        store_image,
        store_address,
        city = 'Delhi',
        pincode,
        contact_phone,
        is_verified = false,
        is_open = true,
        commission_rate = 10.0,
    }) {
        const query = `
            INSERT INTO stores (store_name, store_image, store_address, city, pincode, contact_phone, is_verified, is_open, commission_rate)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING ${VENDOR_FIELDS};
        `;
        const values = [
            store_name,
            store_image || null,
            store_address,
            city,
            pincode || null,
            contact_phone || null,
            is_verified,
            is_open,
            commission_rate,
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findVendorById(id) {
        const query = `SELECT ${VENDOR_FIELDS} FROM stores WHERE id = $1;`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    async getAllVendorsFromDb({ limit = 10, offset = 0, search, city }) {
        let query = `SELECT ${VENDOR_FIELDS} FROM stores WHERE 1=1`;
        let countQuery = `SELECT COUNT(*) FROM stores WHERE 1=1`;
        const values = [];
        let idx = 1;

        if (city) {
            query += ` AND city ILIKE $${idx}`;
            countQuery += ` AND city ILIKE $${idx}`;
            values.push(`%${city}%`);
            idx++;
        }

        if (search) {
            query += ` AND (store_name ILIKE $${idx} OR store_address ILIKE $${idx} OR city ILIKE $${idx})`;
            countQuery += ` AND (store_name ILIKE $${idx} OR store_address ILIKE $${idx} OR city ILIKE $${idx})`;
            values.push(`%${search}%`);
            idx++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
        const queryValues = [...values, limit, offset];

        const [vendorsResult, countResult] = await Promise.all([
            pool.query(query, queryValues),
            pool.query(countQuery, values),
        ]);

        return {
            vendors: vendorsResult.rows,
            total: parseInt(countResult.rows[0].count, 10),
        };
    }

    async updateVendorInDb(id, data) {
        const allowedFields = [
            'store_name',
            'store_image',
            'store_address',
            'city',
            'pincode',
            'contact_phone',
            'is_verified',
            'is_open',
            'commission_rate',
        ];
        const updates = [];
        const values = [];
        let idx = 1;

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = $${idx}`);
                values.push(data[field]);
                idx++;
            }
        }

        if (updates.length === 0) {
            return this.findVendorById(id);
        }

        updates.push(`updated_at = NOW()`);
        values.push(id);

        const query = `
            UPDATE stores
            SET ${updates.join(', ')}
            WHERE id = $${idx}
            RETURNING ${VENDOR_FIELDS};
        `;
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async deleteVendorFromDb(id) {
        const query = `DELETE FROM stores WHERE id = $1 RETURNING ${VENDOR_FIELDS};`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}

const vendorRepository = new VendorRepository();
export default vendorRepository;
