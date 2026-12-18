import pool from '../../database/db.js';

class OrderRepository {
    async createOrderInDb({ vendor_id, customer_id, address_id, payment_method = 'COD', items }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const totalAmount = items.reduce(
                (sum, item) => sum + Math.round(Number(item.price) * Number(item.quantity)),
                0
            );

            const orderQuery = `
                INSERT INTO orders (vendor_id, customer_id, address_id, total_amount, payment_method, payment_status, order_status)
                VALUES ($1, $2, $3, $4, $5, 'PENDING', 'PENDING')
                RETURNING *;
            `;
            const orderRes = await client.query(orderQuery, [
                vendor_id,
                customer_id,
                address_id,
                totalAmount,
                payment_method,
            ]);
            const order = orderRes.rows[0];

            const insertedItems = [];
            for (const item of items) {
                const itemRes = await client.query(
                    `INSERT INTO order_items (order_id, product_id, product_name, quantity, price)
                     VALUES ($1, $2, $3, $4, $5)
                     RETURNING *;`,
                    [order.id, item.product_id, item.product_name, item.quantity, Math.round(Number(item.price))]
                );
                insertedItems.push(itemRes.rows[0]);

                await client.query(
                    `UPDATE products
                     SET stock_quantity = GREATEST(0, stock_quantity - $1),
                         is_available = CASE WHEN GREATEST(0, stock_quantity - $1) <= 0 THEN FALSE ELSE is_available END,
                         updated_at = NOW()
                     WHERE id = $2;`,
                    [item.quantity, item.product_id]
                );
            }

            await client.query('COMMIT');
            return { ...order, items: insertedItems };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async findOrderById(id) {
        const orderRes = await pool.query(
            `SELECT o.*,
                    ca.address_line,
                    ca.city,
                    ca.pincode,
                    ca.phone_number AS delivery_phone,
                    COALESCE(o.customer_name, c.name) AS customer_name,
                    COALESCE(o.customer_phone, ca.phone_number, c.phone) AS customer_phone,
                    c.email AS customer_email
             FROM orders o
             LEFT JOIN customer_addresses ca ON ca.id = o.address_id
             LEFT JOIN customers c ON c.id = o.customer_id
             WHERE o.id = $1;`,
            [id]
        );
        const order = orderRes.rows[0];
        if (!order) return null;

        const itemsRes = await pool.query(
            `SELECT oi.*, p.image AS product_image
             FROM order_items oi
             LEFT JOIN products p ON p.id = oi.product_id
             WHERE oi.order_id = $1;`,
            [id]
        );
        return { ...order, items: itemsRes.rows };
    }

    async getAllOrdersFromDb({ limit = 20, offset = 0, vendor_id, order_status }) {
        let query = `SELECT * FROM orders WHERE 1=1`;
        let countQuery = `SELECT COUNT(*) FROM orders WHERE 1=1`;
        const values = [];
        let idx = 1;

        if (vendor_id) {
            query += ` AND vendor_id = $${idx}`;
            countQuery += ` AND vendor_id = $${idx}`;
            values.push(vendor_id);
            idx++;
        }

        if (order_status) {
            query += ` AND order_status = $${idx}`;
            countQuery += ` AND order_status = $${idx}`;
            values.push(order_status);
            idx++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
        const queryValues = [...values, limit, offset];

        const [ordersResult, countResult] = await Promise.all([
            pool.query(query, queryValues),
            pool.query(countQuery, values),
        ]);

        return {
            orders: ordersResult.rows,
            total: parseInt(countResult.rows[0].count, 10),
        };
    }

    async updateOrderStatusInDb(id, { order_status, payment_status }) {
        const updates = [];
        const values = [];
        let idx = 1;

        if (order_status !== undefined) {
            updates.push(`order_status = $${idx}`);
            values.push(order_status);
            idx++;
        }
        if (payment_status !== undefined) {
            updates.push(`payment_status = $${idx}`);
            values.push(payment_status);
            idx++;
        }

        if (updates.length === 0) {
            return this.findOrderById(id);
        }

        updates.push(`updated_at = NOW()`);
        values.push(id);

        const query = `
            UPDATE orders
            SET ${updates.join(', ')}
            WHERE id = $${idx}
            RETURNING *;
        `;
        const result = await pool.query(query, values);
        return result.rows[0];
    }
}

const orderRepository = new OrderRepository();
export default orderRepository;
