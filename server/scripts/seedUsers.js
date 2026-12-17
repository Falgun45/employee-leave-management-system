
require('dotenv').config();

const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const users = [
    {
        name: process.env.SEED_ADMIN_NAME,
        email: process.env.SEED_ADMIN_EMAIL,
        password: process.env.SEED_ADMIN_PASSWORD,
        role: 'admin'
    },
    {
        name: process.env.SEED_EMPLOYEE_NAME,
        email: process.env.SEED_EMPLOYEE_EMAIL,
        password: process.env.SEED_EMPLOYEE_PASSWORD,
        role: 'employee'
    }
];

async function seedUsers() {
    let client;

    try {
        // Validate environment configuration
        for (const user of users) {
            if (!user.name || !user.email || !user.password) {
                throw new Error('Missing demo user configuration in .env');
            }

            if (user.password.length < 8) {
                throw new Error('Demo passwords must contain at least 8 characters');
            }
        }

        client = await pool.connect();

        await client.query('BEGIN');

        for (const user of users) {
            const passwordHash = await bcrypt.hash(user.password, 12);

            await client.query(
                `INSERT INTO users (name, email, password_hash, role)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (email)
                 DO UPDATE SET
                    name = EXCLUDED.name,
                    password_hash = EXCLUDED.password_hash,
                    role = EXCLUDED.role`,
                [
                    user.name,
                    user.email.toLowerCase().trim(),
                    passwordHash,
                    user.role
                ]
            );

            console.log(`${user.role} account created/updated successfully.`);
        }

        await client.query('COMMIT');

        console.log('Demo users seeded successfully.');

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }

        console.error('Seeding failed:', error.message);
        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
}

seedUsers();
