const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function viewDatabase() {
  try {
    console.log('\n========================================');
    console.log('     HOSPITAL DATABASE OVERVIEW');
    console.log('========================================\n');

    // Count all records
    const userCount = await prisma.user.count();
    const patientCount = await prisma.patient.count();
    const doctorCount = await prisma.doctor.count();
    const appointmentCount = await prisma.appointment.count();

    console.log('📊 Record Counts:');
    console.log(`   Users: ${userCount}`);
    console.log(`   Patients: ${patientCount}`);
    console.log(`   Doctors: ${doctorCount}`);
    console.log(`   Appointments: ${appointmentCount}`);

    // Show all users
    console.log('\n========================================');
    console.log('👥 ALL USERS');
    console.log('========================================\n');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        active: true,
      },
    });
    console.table(users);

    // Show all patients
    if (patientCount > 0) {
      console.log('\n========================================');
      console.log('🏥 ALL PATIENTS');
      console.log('========================================\n');
      const patients = await prisma.patient.findMany({
        include: {
          user: {
            select: { email: true },
          },
        },
      });
      console.table(patients.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        email: p.user.email,
        phone: p.phone,
        dob: p.dob.toISOString().split('T')[0],
        gender: p.gender,
        bloodGroup: p.bloodGroup,
      })));
    }

    // Show all doctors
    if (doctorCount > 0) {
      console.log('\n========================================');
      console.log('👨‍⚕️ ALL DOCTORS');
      console.log('========================================\n');
      const doctors = await prisma.doctor.findMany({
        include: {
          user: {
            select: { email: true },
          },
        },
      });
      console.table(doctors.map(d => ({
        id: d.id,
        name: `${d.firstName} ${d.lastName}`,
        email: d.user.email,
        specialization: d.specialization,
        license: d.licenseNumber,
        phone: d.phone,
      })));
    }

    // Show all appointments
    if (appointmentCount > 0) {
      console.log('\n========================================');
      console.log('📅 ALL APPOINTMENTS');
      console.log('========================================\n');
      const appointments = await prisma.appointment.findMany({
        include: {
          patient: {
            select: { firstName: true, lastName: true },
          },
          doctor: {
            select: { firstName: true, lastName: true },
          },
        },
      });
      console.table(appointments.map(a => ({
        id: a.id,
        patient: `${a.patient.firstName} ${a.patient.lastName}`,
        doctor: `Dr. ${a.doctor.firstName} ${a.doctor.lastName}`,
        date: a.scheduledStart.toISOString().split('T')[0],
        time: a.scheduledStart.toTimeString().split(' ')[0],
        status: a.status,
        reason: a.reason,
      })));
    }

    console.log('\n========================================\n');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

viewDatabase();
