import pool from '../../database/db.js';

class PublicOrderRepository {
    async getProduct(tx, product_id, vendor_id) {
        const res = await tx.query(
            `SELECT id, vendor_id, name, price, stock_quantity, is_available
             FROM products
             WHERE id = $1 AND vendor_id = $2
             FOR UPDATE;`,
            [product_id, vendor_id]
        );
        return res.rows[0];
    }

    async insertOrder(tx, { vendor_id, customer_id, address_id, total_amount, payment_method }) {
        const res = await tx.query(
            `INSERT INTO orders (vendor_id, customer_id, address_id, total_amount, payment_method, payment_status, order_status, delivery_status)
             VALUES ($1, $2, $3, $4, $5, 'PENDING', 'PENDING', 'PENDING')
             RETURNING *;`,
            [vendor_id, customer_id, address_id, total_amount, payment_method]
        );
        return res.rows[0];
    }

    async insertOrderItem(tx, { order_id, product_id, product_name, quantity, price }) {
        const res = await tx.query(
            `INSERT INTO order_items (order_id, product_id, product_name, quantity, price)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *;`,
            [order_id, product_id, product_name, quantity, price]
        );
        return res.rows[0];
    }

    async deductProductStock(tx, { product_id, vendor_id, quantity }) {
        await tx.query(
            `UPDATE products
             SET stock_quantity = stock_quantity - $1,
                 is_available = CASE WHEN (stock_quantity - $1) <= 0 THEN FALSE ELSE TRUE END,
                 updated_at = NOW()
             WHERE id = $2 AND vendor_id = $3;`,
            [quantity, product_id, vendor_id]
        );
    }
}

const publicOrderRepository = new PublicOrderRepository();
export default publicOrderRepository;
