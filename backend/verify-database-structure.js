const { query } = require('./src/config/mysql-direct');

async function verifyDatabaseStructure() {
  console.log('\n🔍 Verifying Database Structure...\n');
  console.log('='.repeat(60));

  try {
    // Check patients table structure
    console.log('\n📋 PATIENTS TABLE - Columns:');
    const patientColumns = await query('DESCRIBE patients');
    console.table(patientColumns);

    // Check doctors table structure
    console.log('\n👨‍⚕️ DOCTORS TABLE - Columns:');
    const doctorColumns = await query('DESCRIBE doctors');
    console.table(doctorColumns);

    // Check users table structure
    console.log('\n👤 USERS TABLE - Columns:');
    const userColumns = await query('DESCRIBE users');
    console.table(userColumns);

    // Sample patient data
    console.log('\n📊 SAMPLE PATIENT DATA (showing ALL fields):');
    const patients = await query(`
      SELECT 
        u.email,
        p.first_name,
        p.last_name,
        p.dob,
        p.gender,
        p.blood_group,
        p.phone,
        p.address,
        p.emergency_contact,
        p.created_at
      FROM patients p
      JOIN users u ON p.user_id = u.id
      LIMIT 3
    `);
    console.table(patients);

    // Sample doctor data
    console.log('\n👨‍⚕️ SAMPLE DOCTOR DATA (showing ALL fields):');
    const doctors = await query(`
      SELECT 
        u.email,
        d.first_name,
        d.last_name,
        d.specialization,
        d.license_number,
        d.phone,
        d.bio,
        d.availability,
        d.created_at
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      LIMIT 3
    `);
    console.table(doctors);

    console.log('\n✅ DATABASE STRUCTURE VERIFIED!');
    console.log('='.repeat(60));
    console.log('\n💡 Your database captures ALL user details:');
    console.log('   ✅ Names, emails, phones');
    console.log('   ✅ Patient: DOB, gender, blood group, address, emergency contacts');
    console.log('   ✅ Doctor: Specialization, license, bio, availability');
    console.log('   ✅ All data is stored, not just IDs!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

verifyDatabaseStructure();
