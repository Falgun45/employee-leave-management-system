
const { Pool, types } = require('pg');

// Return PostgreSQL DATE values as YYYY-MM-DD strings.
// Prevents timezone-related date shifts in API responses.
types.setTypeParser(1082, value => value);

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,

    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

// Handle unexpected database connection errors
pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL error:', err.message);
});

module.exports = pool;
