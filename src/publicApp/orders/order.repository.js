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

    async getOrdersByCustomer(customer_id) {
        const res = await pool.query(
            `SELECT
                o.id,
                o.vendor_id,
                s.store_name,
                o.address_id,
                ca.address_line,
                ca.city,
                ca.pincode,
                o.total_amount,
                o.payment_method,
                o.payment_status,
                o.order_status,
                o.delivery_status,
                o.created_at,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'id', oi.id,
                            'product_id', oi.product_id,
                            'product_name', oi.product_name,
                            'quantity', oi.quantity,
                            'price', oi.price
                        )
                    ) FILTER (WHERE oi.id IS NOT NULL),
                    '[]'
                ) AS items
             FROM orders o
             LEFT JOIN stores s ON s.id = o.vendor_id
             LEFT JOIN customer_addresses ca ON ca.id = o.address_id
             LEFT JOIN order_items oi ON oi.order_id = o.id
             WHERE o.customer_id = $1
             GROUP BY o.id, s.store_name, ca.address_line, ca.city, ca.pincode
             ORDER BY o.created_at DESC;`,
            [customer_id]
        );
        return res.rows;
    }
}

const publicOrderRepository = new PublicOrderRepository();
export default publicOrderRepository;
