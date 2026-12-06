/**
 * db.js - MySQL Connection Pool Configuration
 *
 * Uses `mysql2/promise` so all route handlers can use clean async/await syntax.
 * Credentials are loaded from `.env` via `dotenv` so sensitive data is never
 * hardcoded in source files.
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'clinic_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Return DATE and TIME columns as 'YYYY-MM-DD' and 'HH:MM:SS' strings
  // to avoid JavaScript Date timezone offset issues.
  dateStrings: true,
});

module.exports = pool;

