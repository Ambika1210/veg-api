import pool from '../../database/db.js';

const PRODUCT_FIELDS = `id, vendor_id, name, category, image, price, stock_quantity, unit, is_available, created_at, updated_at`;

class ProductRepository {
    async createProductInDb({ vendor_id, name, category = 'VEGETABLES', image, price, stock_quantity = 0, unit = 'kg', is_available = true }) {
        const finalAvailable = Number(stock_quantity) > 0 ? is_available : false;
        const query = `
            INSERT INTO products (vendor_id, name, category, image, price, stock_quantity, unit, is_available)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING ${PRODUCT_FIELDS};
        `;
        const values = [vendor_id, name, category, image || null, Math.round(Number(price)), stock_quantity, unit, finalAvailable];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findProductById(id) {
        const query = `SELECT ${PRODUCT_FIELDS} FROM products WHERE id = $1;`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    async getAllProductsFromDb({ limit = 10, offset = 0, search, vendor_id }) {
        let query = `SELECT ${PRODUCT_FIELDS} FROM products WHERE 1=1`;
        let countQuery = `SELECT COUNT(*) FROM products WHERE 1=1`;
        const values = [];
        let idx = 1;

        if (vendor_id) {
            query += ` AND vendor_id = $${idx}`;
            countQuery += ` AND vendor_id = $${idx}`;
            values.push(vendor_id);
            idx++;
        }

        if (search) {
            query += ` AND name ILIKE $${idx}`;
            countQuery += ` AND name ILIKE $${idx}`;
            values.push(`%${search}%`);
            idx++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
        const queryValues = [...values, limit, offset];

        const [productsResult, countResult] = await Promise.all([
            pool.query(query, queryValues),
            pool.query(countQuery, values),
        ]);

        return {
            products: productsResult.rows,
            total: parseInt(countResult.rows[0].count, 10),
        };
    }

    async updateProductInDb(id, data) {
        const allowedFields = ['name', 'category', 'image', 'price', 'stock_quantity', 'unit', 'is_available'];
        if (data.stock_quantity !== undefined && Number(data.stock_quantity) <= 0) {
            data.is_available = false;
        }
        const updates = [];
        const values = [];
        let idx = 1;

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = $${idx}`);
                values.push(field === 'image' ? data[field] || null : data[field]);
                idx++;
            }
        }

        if (updates.length === 0) {
            return this.findProductById(id);
        }

        updates.push(`updated_at = NOW()`);
        values.push(id);

        const query = `
            UPDATE products
            SET ${updates.join(', ')}
            WHERE id = $${idx}
            RETURNING ${PRODUCT_FIELDS};
        `;
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async deleteProductFromDb(id) {
        const query = `DELETE FROM products WHERE id = $1 RETURNING ${PRODUCT_FIELDS};`;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    async getPublicProductsFromDb({ limit = 50, offset = 0, search, category }) {
        let query = `
            SELECT p.id, p.vendor_id, p.name, p.category, p.image, p.price, p.stock_quantity, p.unit, p.is_available, p.created_at,
                   s.store_name
            FROM products p
            LEFT JOIN stores s ON p.vendor_id = s.id
            WHERE 1=1
        `;
        let countQuery = `SELECT COUNT(*) FROM products p WHERE 1=1`;
        const values = [];
        let idx = 1;

        if (category) {
            query += ` AND p.category = $${idx}`;
            countQuery += ` AND p.category = $${idx}`;
            values.push(category);
            idx++;
        }

        if (search) {
            query += ` AND p.name ILIKE $${idx}`;
            countQuery += ` AND p.name ILIKE $${idx}`;
            values.push(`%${search}%`);
            idx++;
        }

        query += ` ORDER BY p.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
        const queryValues = [...values, limit, offset];

        const [productsResult, countResult] = await Promise.all([
            pool.query(query, queryValues),
            pool.query(countQuery, values),
        ]);

        return {
            products: productsResult.rows,
            total: parseInt(countResult.rows[0].count, 10),
        };
    }
}

const productRepository = new ProductRepository();
export default productRepository;
