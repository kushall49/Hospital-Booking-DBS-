const { pool } = require('./db');

const testConnection = async () => {
  console.log('🔍 Testing MySQL Connection...\n');
  
  try {
    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ Successfully connected to MySQL Workbench!');
    connection.release();
    
    // Insert test user
    console.log('\n📝 Inserting test user...');
    const [result] = await pool.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      ['Dr. Sarah Johnson', 'sarah@hospital.com']
    );
    console.log(`✅ User created with ID: ${result.insertId}`);
    
    // Get all users
    console.log('\n📋 Fetching all users...');
    const [users] = await pool.query('SELECT * FROM users');
    console.log(`✅ Found ${users.length} users:`);
    console.table(users);
    
    // Clean up - delete test user
    await pool.query('DELETE FROM users WHERE id = ?', [result.insertId]);
    console.log(`\n🗑️  Test user deleted`);
    
    console.log('\n✅ MySQL Workbench connection test PASSED!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testConnection();
