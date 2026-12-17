import pool from '../../database/db.js';

export const findUserForAuth = async ({ email, mobile_number, phone }) => {
    const contact = phone || mobile_number || null;
    const query = `
        SELECT u.id, u.vendor_id, u.name, u.email, u.phone, u.password_hash, u.role, u.is_active, u.created_at, u.updated_at,
               s.store_name, s.store_address, s.city, s.pincode, s.contact_phone, s.is_open
        FROM users u
        LEFT JOIN stores s ON u.vendor_id = s.id
        WHERE ($1::text IS NOT NULL AND u.email = $1)
           OR ($2::text IS NOT NULL AND u.phone = $2);
    `;
    const result = await pool.query(query, [email || null, contact]);
    return result.rows[0];
};
