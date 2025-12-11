import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');
  console.log('');

  // Create Admin User - Only admin is seeded
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hospital.com' },
    update: {},
    create: {
      email: 'admin@hospital.com',
      password: adminPassword,
      role: Role.ADMIN,
      active: true,
    },
  });
  
  console.log('✅ Admin user created successfully!');
  console.log('');
  console.log('📋 Admin Credentials:');
  console.log('   Email: admin@hospital.com');
  console.log('   Password: Admin@123');
  console.log('');
  console.log('✨ Database seeded successfully!');
  console.log('💡 Patients and Doctors can now register through the signup page');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
