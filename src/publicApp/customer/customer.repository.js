import pool from '../../database/db.js';

const CUSTOMER_FIELDS = `id, name, email, phone, is_active, created_at, updated_at`;

class CustomerRepository {
    async createCustomerInDb({ name, email, phone }) {
        const query = `
            INSERT INTO customers (name, email, phone)
            VALUES ($1, $2, $3)
            RETURNING ${CUSTOMER_FIELDS};
        `;
        const values = [name || null, email, phone || null];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findCustomerByEmail(email) {
        const query = `SELECT ${CUSTOMER_FIELDS} FROM customers WHERE email = $1;`;
        const result = await pool.query(query, [email]);
        return result.rows[0];
    }

    async findCustomerById(id) {
        const query = `SELECT ${CUSTOMER_FIELDS} FROM customers WHERE id = $1;`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}

const customerRepository = new CustomerRepository();
export default customerRepository;
