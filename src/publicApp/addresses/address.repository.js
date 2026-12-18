import pool from '../../database/db.js';

class AddressRepository {
    async createAddressInDb({ customer_id, address_line, city = 'Delhi', pincode, is_default = false }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (is_default) {
                await client.query(`UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1;`, [customer_id]);
            }

            const query = `
                INSERT INTO customer_addresses (customer_id, address_line, city, pincode, is_default)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, customer_id, address_line, city, pincode, is_default, created_at, updated_at;
            `;
            const result = await client.query(query, [customer_id, address_line, city, pincode || null, is_default]);

            await client.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async getAddressesByCustomerId(customer_id) {
        const query = `
            SELECT id, customer_id, address_line, city, pincode, is_default, created_at, updated_at
            FROM customer_addresses
            WHERE customer_id = $1
            ORDER BY is_default DESC, created_at DESC;
        `;
        const result = await pool.query(query, [customer_id]);
        return result.rows;
    }

    async findAddressById(id) {
        const query = `
            SELECT id, customer_id, address_line, city, pincode, is_default, created_at, updated_at
            FROM customer_addresses
            WHERE id = $1;
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    async updateAddressInDb(id, customer_id, data) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (data.is_default) {
                await client.query(`UPDATE customer_addresses SET is_default = FALSE WHERE customer_id = $1;`, [customer_id]);
            }

            const allowedFields = ['address_line', 'city', 'pincode', 'is_default'];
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
                await client.query('ROLLBACK');
                return this.findAddressById(id);
            }

            updates.push(`updated_at = NOW()`);
            values.push(id, customer_id);

            const query = `
                UPDATE customer_addresses
                SET ${updates.join(', ')}
                WHERE id = $${idx} AND customer_id = $${idx + 1}
                RETURNING id, customer_id, address_line, city, pincode, is_default, created_at, updated_at;
            `;
            const result = await client.query(query, values);

            await client.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async deleteAddressFromDb(id, customer_id) {
        const query = `
            DELETE FROM customer_addresses
            WHERE id = $1 AND customer_id = $2
            RETURNING id, customer_id, address_line;
        `;
        const result = await pool.query(query, [id, customer_id]);
        return result.rows[0];
    }
}

const addressRepository = new AddressRepository();
export default addressRepository;
