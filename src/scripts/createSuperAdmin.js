import pool, { connectDB } from '../database/db.js';
import userService from '../modules/users/user.service.js';

async function seedSuperAdmin() {
    try {
        await connectDB();
        const email = 'superadmin@veggies.com';
        const existing = await pool.query('SELECT id, email, role FROM users WHERE email = $1', [email]);

        if (existing.rows.length > 0) {
            console.log('Super Admin already exists:', existing.rows[0]);
            process.exit(0);
        }

        const admin = await userService.registerUser({
            vendor_id: null,
            name: 'Super Admin',
            email,
            phone: '9999999999',
            password: 'SuperAdmin@123',
            role: 'SUPER_ADMIN',
        });

        console.log('✅ Initial Super Admin created:', {
            id: admin.id,
            email: admin.email,
            role: admin.role,
            vendor_id: admin.vendor_id,
        });
    } catch (error) {
        console.error('❌ Error seeding Super Admin:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

seedSuperAdmin();
