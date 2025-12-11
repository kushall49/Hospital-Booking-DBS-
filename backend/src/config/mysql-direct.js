// =====================================================
// MySQL WORKBENCH CONNECTION CONFIGURATION
// This file creates a reusable MySQL connection pool
// =====================================================

const mysql = require('mysql2/promise');

// =====================================================
// DATABASE CREDENTIALS
// ⚠️ CHANGE THESE TO MATCH YOUR MYSQL WORKBENCH SETUP
// =====================================================

const dbConfig = {
  host: 'localhost',        // MySQL Workbench host (usually 'localhost')
  user: 'root',             // Your MySQL username (default: 'root')
  password: 'iamKush@12',   // Your MySQL password (CHANGE THIS!)
  database: 'hospital_db',  // Database name
  port: 3306,               // MySQL port (default: 3306)
  
  // Connection pool settings for better performance
  waitForConnections: true, // Wait if all connections are busy
  connectionLimit: 10,      // Maximum number of connections in pool
  queueLimit: 0,            // No limit on queued connection requests
  enableKeepAlive: true,    // Keep connections alive
  keepAliveInitialDelay: 0  // Start keep-alive immediately
};

// =====================================================
// CREATE CONNECTION POOL
// Using pool instead of single connection for better performance
// =====================================================

const pool = mysql.createPool(dbConfig);

// =====================================================
// TEST CONNECTION FUNCTION
// Call this to verify MySQL Workbench is connected
// =====================================================

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Successfully connected to MySQL Workbench!');
    console.log(`📊 Database: ${dbConfig.database}`);
    console.log(`🌐 Host: ${dbConfig.host}:${dbConfig.port}`);
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ MySQL Connection Failed:', error.message);
    console.error('💡 Check your credentials in mysql-direct.js');
    return false;
  }
};

// =====================================================
// QUERY HELPER FUNCTION
// Simplifies running SQL queries with proper error handling
// =====================================================

const query = async (sql, params = []) => {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('❌ Query Error:', error.message);
    throw error;
  }
};

// =====================================================
// EXPORT POOL AND HELPER FUNCTIONS
// =====================================================

module.exports = {
  pool,           // Raw pool for advanced usage
  query,          // Simple query function
  testConnection  // Test connection function
};

// =====================================================
// USAGE EXAMPLE IN OTHER FILES:
// =====================================================
/*
const { query, testConnection } = require('./config/mysql-direct');

// Test connection
await testConnection();

// Run a query
const users = await query('SELECT * FROM users');
console.log(users);

// Query with parameters (prevents SQL injection)
const user = await query('SELECT * FROM users WHERE id = ?', [userId]);
*/
