import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth';
import { getPagination, createPaginationResponse } from '../utils/pagination';

// Validation schemas
export const createPrescriptionSchema = z.object({
  body: z.object({
    appointmentId: z.string().uuid(),
    notes: z.string().optional(),
    items: z.array(
      z.object({
        medicineName: z.string().min(1),
        dosage: z.string().min(1),
        frequency: z.string().min(1),
        durationDays: z.number().int().positive(),
      })
    ).min(1),
  }),
});

// Create prescription
export const createPrescription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { appointmentId, notes, items } = req.body;

  // Get appointment details
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      doctor: true,
      patient: true,
    },
  });

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check if doctor is the one who had the appointment
  if (
    req.user!.role === 'DOCTOR' &&
    appointment.doctor.userId !== req.user!.userId
  ) {
    throw new AppError('You can only create prescriptions for your appointments', 403);
  }

  // Check if appointment is completed
  if (appointment.status !== 'COMPLETED') {
    throw new AppError('Can only create prescriptions for completed appointments', 400);
  }

  // Create prescription with items in a transaction
  const prescription = await prisma.$transaction(async (tx) => {
    const newPrescription = await tx.prescription.create({
      data: {
        appointmentId,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        notes,
        items: {
          create: items,
        },
      },
      include: {
        items: true,
        doctor: {
          select: {
            firstName: true,
            lastName: true,
            specialization: true,
            licenseNumber: true,
          },
        },
        patient: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return newPrescription;
  });

  res.status(201).json({
    success: true,
    message: 'Prescription created successfully',
    data: prescription,
  });
});

// Get all prescriptions
export const getPrescriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = req.query;
  const patientId = req.query.patientId as string;
  const doctorId = req.query.doctorId as string;

  const { skip, take, page: pageNum, limit: limitNum } = getPagination(
    page as string,
    limit as string
  );

  const where: any = {};

  // Apply filters
  if (patientId) where.patientId = patientId;
  if (doctorId) where.doctorId = doctorId;

  // Apply role-based filtering
  if (req.user!.role === 'PATIENT') {
    const patient = await prisma.patient.findUnique({
      where: { userId: req.user!.userId },
    });
    where.patientId = patient?.id;
  } else if (req.user!.role === 'DOCTOR') {
    const doctor = await prisma.doctor.findUnique({
      where: { userId: req.user!.userId },
    });
    where.doctorId = doctor?.id;
  }

  const [prescriptions, total] = await Promise.all([
    prisma.prescription.findMany({
      where,
      skip,
      take,
      include: {
        items: true,
        patient: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        doctor: {
          select: {
            firstName: true,
            lastName: true,
            specialization: true,
          },
        },
        appointment: {
          select: {
            scheduledStart: true,
            reason: true,
          },
        },
      },
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.prescription.count({ where }),
  ]);

  const response = createPaginationResponse(prescriptions, total, pageNum, limitNum);

  res.json({
    success: true,
    ...response,
  });
});

// Get single prescription
export const getPrescription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const prescription = await prisma.prescription.findUnique({
    where: { id },
    include: {
      items: true,
      patient: {
        select: {
          id: true,
          userId: true,
          firstName: true,
          lastName: true,
          dob: true,
          gender: true,
          bloodGroup: true,
        },
      },
      doctor: {
        select: {
          id: true,
          userId: true,
          firstName: true,
          lastName: true,
          specialization: true,
          licenseNumber: true,
        },
      },
      appointment: {
        select: {
          scheduledStart: true,
          reason: true,
          notes: true,
        },
      },
    },
  });

  if (!prescription) {
    throw new AppError('Prescription not found', 404);
  }

  // Check authorization
  if (
    req.user!.role === 'PATIENT' &&
    prescription.patient.userId !== req.user!.userId
  ) {
    throw new AppError('Access denied', 403);
  }

  if (
    req.user!.role === 'DOCTOR' &&
    prescription.doctor.userId !== req.user!.userId
  ) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    success: true,
    data: prescription,
  });
});

// Get patient prescriptions
export const getPatientPrescriptions = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { patientId } = req.params;
    const { page, limit } = req.query;

    const { skip, take, page: pageNum, limit: limitNum } = getPagination(
      page as string,
      limit as string
    );

    // Check if patient exists
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new AppError('Patient not found', 404);
    }

    // Check authorization
    if (req.user!.role === 'PATIENT' && patient.userId !== req.user!.userId) {
      throw new AppError('Access denied', 403);
    }

    const [prescriptions, total] = await Promise.all([
      prisma.prescription.findMany({
        where: { patientId },
        skip,
        take,
        include: {
          items: true,
          doctor: {
            select: {
              firstName: true,
              lastName: true,
              specialization: true,
            },
          },
          appointment: {
            select: {
              scheduledStart: true,
              reason: true,
            },
          },
        },
        orderBy: { issuedAt: 'desc' },
      }),
      prisma.prescription.count({ where: { patientId } }),
    ]);

    const response = createPaginationResponse(prescriptions, total, pageNum, limitNum);

    res.json({
      success: true,
      ...response,
    });
  }
);
