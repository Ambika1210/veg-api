import pool from '../../database/db.js';

class UserRepository {
    async createUserInDb({ vendor_id, name, email, phone, password_hash, role }) {
        const query = `
            INSERT INTO users (vendor_id, name, email, phone, password_hash, role)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, vendor_id, name, email, phone, role, is_active, created_at, updated_at;
        `;
        const values = [vendor_id || null, name, email, phone || null, password_hash, role || 'CUSTOMER'];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findUserByEmail(email) {
        const query = `SELECT * FROM users WHERE email = $1;`;
        const result = await pool.query(query, [email]);
        return result.rows[0];
    }

    async findUserByPhone(phone) {
        const query = `SELECT * FROM users WHERE phone = $1;`;
        const result = await pool.query(query, [phone]);
        return result.rows[0];
    }

    async findUserById(id) {
        const query = `SELECT id, vendor_id, name, email, phone, role, is_active, created_at, updated_at FROM users WHERE id = $1;`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    async getAllUsersFromDb({ limit = 10, offset = 0, role, search, vendor_id }) {
        let query = `SELECT id, vendor_id, name, email, phone, role, is_active, created_at, updated_at FROM users WHERE vendor_id = $1`;
        let countQuery = `SELECT COUNT(*) FROM users WHERE vendor_id = $1`;
        const values = [vendor_id];
        let idx = 2;

        if (role) {
            query += ` AND role = $${idx}`;
            countQuery += ` AND role = $${idx}`;
            values.push(role);
            idx++;
        }

        if (search) {
            query += ` AND (name ILIKE $${idx} OR email ILIKE $${idx} OR phone ILIKE $${idx})`;
            countQuery += ` AND (name ILIKE $${idx} OR email ILIKE $${idx} OR phone ILIKE $${idx})`;
            values.push(`%${search}%`);
            idx++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
        const queryValues = [...values, limit, offset];

        const [usersResult, countResult] = await Promise.all([
            pool.query(query, queryValues),
            pool.query(countQuery, values),
        ]);

        return {
            users: usersResult.rows,
            total: parseInt(countResult.rows[0].count, 10),
        };
    }

    async updateUserInDb(id, { vendor_id, name, phone, role, is_active }) {
        const updates = [];
        const values = [];
        let idx = 1;

        if (vendor_id !== undefined) {
            updates.push(`vendor_id = $${idx}`);
            values.push(vendor_id);
            idx++;
        }
        if (name !== undefined) {
            updates.push(`name = $${idx}`);
            values.push(name);
            idx++;
        }
        if (phone !== undefined) {
            updates.push(`phone = $${idx}`);
            values.push(phone);
            idx++;
        }
        if (role !== undefined) {
            updates.push(`role = $${idx}`);
            values.push(role);
            idx++;
        }
        if (is_active !== undefined) {
            updates.push(`is_active = $${idx}`);
            values.push(is_active);
            idx++;
        }

        if (updates.length === 0) {
            return this.findUserById(id);
        }

        updates.push(`updated_at = NOW()`);
        values.push(id);

        const query = `
            UPDATE users
            SET ${updates.join(', ')}
            WHERE id = $${idx}
            RETURNING id, vendor_id, name, email, phone, role, is_active, created_at, updated_at;
        `;

        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async deleteUserFromDb(id) {
        const query = `DELETE FROM users WHERE id = $1 RETURNING id, vendor_id, name, email, phone, role, is_active, created_at, updated_at;`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}

const userRepository = new UserRepository();

export const findUserById = (id) => userRepository.findUserById(id);
export default userRepository;
