"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seed...');
    // Create Admin User
    const adminPassword = await bcrypt_1.default.hash('Admin@123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@hospital.com' },
        update: {},
        create: {
            email: 'admin@hospital.com',
            password: adminPassword,
            role: client_1.Role.ADMIN,
            active: true,
        },
    });
    console.log('✅ Admin created:', admin.email);
    // Create Receptionist
    const receptionistPassword = await bcrypt_1.default.hash('Reception@123', 10);
    const receptionistUser = await prisma.user.upsert({
        where: { email: 'receptionist@hospital.com' },
        update: {},
        create: {
            email: 'receptionist@hospital.com',
            password: receptionistPassword,
            role: client_1.Role.RECEPTIONIST,
            active: true,
            receptionist: {
                create: {
                    firstName: 'Sarah',
                    lastName: 'Johnson',
                    phone: '+1-555-0100',
                },
            },
        },
    });
    console.log('✅ Receptionist created:', receptionistUser.email);
    // Create Doctors
    const doctors = [
        {
            email: 'dr.smith@hospital.com',
            password: await bcrypt_1.default.hash('Doctor@123', 10),
            firstName: 'John',
            lastName: 'Smith',
            specialization: 'Cardiology',
            licenseNumber: 'MD-12345',
            phone: '+1-555-0101',
            bio: 'Board-certified cardiologist with 15 years of experience',
            availability: {
                monday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
                tuesday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
                wednesday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
                thursday: [{ start: '09:00', end: '12:00' }, { start: '14:00', end: '17:00' }],
                friday: [{ start: '09:00', end: '12:00' }],
            },
        },
        {
            email: 'dr.williams@hospital.com',
            password: await bcrypt_1.default.hash('Doctor@123', 10),
            firstName: 'Emily',
            lastName: 'Williams',
            specialization: 'Pediatrics',
            licenseNumber: 'MD-12346',
            phone: '+1-555-0102',
            bio: 'Pediatric specialist focused on child health and development',
            availability: {
                monday: [{ start: '10:00', end: '13:00' }, { start: '15:00', end: '18:00' }],
                tuesday: [{ start: '10:00', end: '13:00' }, { start: '15:00', end: '18:00' }],
                wednesday: [{ start: '10:00', end: '13:00' }],
                thursday: [{ start: '10:00', end: '13:00' }, { start: '15:00', end: '18:00' }],
                friday: [{ start: '10:00', end: '13:00' }, { start: '15:00', end: '18:00' }],
            },
        },
        {
            email: 'dr.brown@hospital.com',
            password: await bcrypt_1.default.hash('Doctor@123', 10),
            firstName: 'Michael',
            lastName: 'Brown',
            specialization: 'Orthopedics',
            licenseNumber: 'MD-12347',
            phone: '+1-555-0103',
            bio: 'Orthopedic surgeon specializing in sports injuries',
            availability: {
                monday: [{ start: '08:00', end: '11:00' }, { start: '13:00', end: '16:00' }],
                wednesday: [{ start: '08:00', end: '11:00' }, { start: '13:00', end: '16:00' }],
                thursday: [{ start: '08:00', end: '11:00' }],
                friday: [{ start: '08:00', end: '11:00' }, { start: '13:00', end: '16:00' }],
            },
        },
    ];
    for (const doctorData of doctors) {
        const doctor = await prisma.user.upsert({
            where: { email: doctorData.email },
            update: {},
            create: {
                email: doctorData.email,
                password: doctorData.password,
                role: client_1.Role.DOCTOR,
                active: true,
                doctor: {
                    create: {
                        firstName: doctorData.firstName,
                        lastName: doctorData.lastName,
                        specialization: doctorData.specialization,
                        licenseNumber: doctorData.licenseNumber,
                        phone: doctorData.phone,
                        bio: doctorData.bio,
                        availability: doctorData.availability,
                    },
                },
            },
        });
        console.log('✅ Doctor created:', doctor.email);
    }
    // Create Patients
    const patients = [
        {
            email: 'patient1@email.com',
            password: await bcrypt_1.default.hash('Patient@123', 10),
            firstName: 'Alice',
            lastName: 'Anderson',
            dob: new Date('1990-05-15'),
            gender: client_1.Gender.FEMALE,
            bloodGroup: client_1.BloodGroup.A_POSITIVE,
            phone: '+1-555-0201',
            address: '123 Main St, Springfield, IL 62701',
            emergencyContact: {
                name: 'Bob Anderson',
                relationship: 'Husband',
                phone: '+1-555-0202',
            },
        },
        {
            email: 'patient2@email.com',
            password: await bcrypt_1.default.hash('Patient@123', 10),
            firstName: 'Robert',
            lastName: 'Davis',
            dob: new Date('1985-08-22'),
            gender: client_1.Gender.MALE,
            bloodGroup: client_1.BloodGroup.O_POSITIVE,
            phone: '+1-555-0203',
            address: '456 Oak Ave, Springfield, IL 62702',
            emergencyContact: {
                name: 'Jennifer Davis',
                relationship: 'Wife',
                phone: '+1-555-0204',
            },
        },
        {
            email: 'patient3@email.com',
            password: await bcrypt_1.default.hash('Patient@123', 10),
            firstName: 'Maria',
            lastName: 'Garcia',
            dob: new Date('1995-03-10'),
            gender: client_1.Gender.FEMALE,
            bloodGroup: client_1.BloodGroup.B_POSITIVE,
            phone: '+1-555-0205',
            address: '789 Elm St, Springfield, IL 62703',
            emergencyContact: {
                name: 'Carlos Garcia',
                relationship: 'Father',
                phone: '+1-555-0206',
            },
        },
        {
            email: 'patient4@email.com',
            password: await bcrypt_1.default.hash('Patient@123', 10),
            firstName: 'James',
            lastName: 'Wilson',
            dob: new Date('1978-11-30'),
            gender: client_1.Gender.MALE,
            bloodGroup: client_1.BloodGroup.AB_NEGATIVE,
            phone: '+1-555-0207',
            address: '321 Pine Rd, Springfield, IL 62704',
            emergencyContact: {
                name: 'Linda Wilson',
                relationship: 'Wife',
                phone: '+1-555-0208',
            },
        },
        {
            email: 'patient5@email.com',
            password: await bcrypt_1.default.hash('Patient@123', 10),
            firstName: 'Sarah',
            lastName: 'Martinez',
            dob: new Date('2000-07-18'),
            gender: client_1.Gender.FEMALE,
            bloodGroup: client_1.BloodGroup.O_NEGATIVE,
            phone: '+1-555-0209',
            address: '555 Maple Dr, Springfield, IL 62705',
            emergencyContact: {
                name: 'Rosa Martinez',
                relationship: 'Mother',
                phone: '+1-555-0210',
            },
        },
    ];
    for (const patientData of patients) {
        const patient = await prisma.user.upsert({
            where: { email: patientData.email },
            update: {},
            create: {
                email: patientData.email,
                password: patientData.password,
                role: client_1.Role.PATIENT,
                active: true,
                patient: {
                    create: {
                        firstName: patientData.firstName,
                        lastName: patientData.lastName,
                        dob: patientData.dob,
                        gender: patientData.gender,
                        bloodGroup: patientData.bloodGroup,
                        phone: patientData.phone,
                        address: patientData.address,
                        emergencyContact: patientData.emergencyContact,
                    },
                },
            },
        });
        console.log('✅ Patient created:', patient.email);
    }
    console.log('🎉 Database seeding completed successfully!');
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map