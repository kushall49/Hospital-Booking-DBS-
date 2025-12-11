const { pool } = require('./db');

const demoMySQLConnection = async () => {
  console.log('🔍 MySQL Workbench Connection Demo\n');
  console.log('=' .repeat(50));
  
  try {
    // Test connection
    const connection = await pool.getConnection();
    console.log('\n✅ Connected to MySQL Workbench successfully!');
    console.log(`📊 Database: hospital_db`);
    console.log(`🌐 Host: localhost:3306\n`);
    connection.release();
    
    // Show existing tables
    console.log('📋 Existing Tables in hospital_db:');
    console.log('=' .repeat(50));
    const [tables] = await pool.query('SHOW TABLES');
    tables.forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`${index + 1}. ${tableName}`);
    });
    
    // Get patient count
    console.log('\n👥 Patient Statistics:');
    console.log('=' .repeat(50));
    const [patientCount] = await pool.query('SELECT COUNT(*) as total FROM patients');
    console.log(`Total Patients: ${patientCount[0].total}`);
    
    // Get recent patients
    console.log('\n📝 Recent Patients:');
    console.log('=' .repeat(50));
    const [recentPatients] = await pool.query(`
      SELECT 
        p.id,
        CONCAT(p.first_name, ' ', p.last_name) as full_name,
        p.gender,
        p.blood_group,
        p.phone,
        DATE_FORMAT(p.created_at, '%Y-%m-%d %H:%i:%s') as registered_at
      FROM patients p
      ORDER BY p.created_at DESC
      LIMIT 5
    `);
    console.table(recentPatients);
    
    // Get appointment count
    console.log('📅 Appointment Statistics:');
    console.log('=' .repeat(50));
    const [appointmentStats] = await pool.query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM appointments
      GROUP BY status
    `);
    console.table(appointmentStats);
    
    // Get doctor count
    console.log('👨‍⚕️ Doctor Statistics:');
    console.log('=' .repeat(50));
    const [doctorCount] = await pool.query('SELECT COUNT(*) as total FROM doctors');
    console.log(`Total Doctors: ${doctorCount[0].total}`);
    
    const [doctors] = await pool.query(`
      SELECT 
        CONCAT(first_name, ' ', last_name) as doctor_name,
        specialization,
        license_number
      FROM doctors
      LIMIT 5
    `);
    console.table(doctors);
    
    // Show recent audit logs
    console.log('🔐 Recent Activity (Audit Logs):');
    console.log('=' .repeat(50));
    const [recentLogs] = await pool.query(`
      SELECT 
        action,
        resource,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as timestamp
      FROM audit_logs
      ORDER BY created_at DESC
      LIMIT 5
    `);
    console.table(recentLogs);
    
    console.log('\n✅ MySQL Workbench Demo Completed Successfully!');
    console.log('=' .repeat(50));
    console.log('\n💡 Your project is connected to MySQL database!');
    console.log('📊 You can now query any table from your application.\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ MySQL Connection Error:', error.message);
    console.error('💡 Check your credentials in backend/db.js\n');
    process.exit(1);
  }
};

demoMySQLConnection();
