import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth';
import { getPagination, createPaginationResponse } from '../utils/pagination';

// Validation schemas
export const createAppointmentSchema = z.object({
  body: z.object({
    patientId: z.string().uuid(),
    doctorId: z.string().uuid(),
    scheduledStart: z.string().datetime(),
    scheduledEnd: z.string().datetime(),
    reason: z.string().optional(),
  }),
});

export const updateAppointmentSchema = z.object({
  body: z.object({
    status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional(),
    reason: z.string().optional(),
    notes: z.string().optional(),
  }),
});

// Create appointment
export const createAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { patientId, doctorId, scheduledStart, scheduledEnd, reason } = req.body;

  // Validate dates
  const start = new Date(scheduledStart);
  const end = new Date(scheduledEnd);

  if (start >= end) {
    throw new AppError('End time must be after start time', 400);
  }

  if (start < new Date()) {
    throw new AppError('Cannot schedule appointment in the past', 400);
  }

  // Check if patient exists
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  // Check if doctor exists
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  // Check for overlapping appointments
  const overlappingAppointment = await prisma.appointment.findFirst({
    where: {
      doctorId,
      status: {
        in: ['SCHEDULED', 'COMPLETED'],
      },
      OR: [
        {
          AND: [
            { scheduledStart: { lte: start } },
            { scheduledEnd: { gt: start } },
          ],
        },
        {
          AND: [
            { scheduledStart: { lt: end } },
            { scheduledEnd: { gte: end } },
          ],
        },
        {
          AND: [
            { scheduledStart: { gte: start } },
            { scheduledEnd: { lte: end } },
          ],
        },
      ],
    },
  });

  if (overlappingAppointment) {
    throw new AppError('Doctor has an overlapping appointment at this time', 409);
  }

  // Create appointment
  const appointment = await prisma.appointment.create({
    data: {
      patientId,
      doctorId,
      scheduledStart: start,
      scheduledEnd: end,
      reason,
      createdBy: req.user!.userId,
    },
    include: {
      patient: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      doctor: {
        select: {
          firstName: true,
          lastName: true,
          specialization: true,
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Appointment created successfully',
    data: appointment,
  });
});

// Get all appointments
export const getAppointments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = req.query;
  const patientId = req.query.patientId as string;
  const doctorId = req.query.doctorId as string;
  const date = req.query.date as string;
  const status = req.query.status as string;

  const { skip, take, page: pageNum, limit: limitNum } = getPagination(
    page as string,
    limit as string
  );

  const where: any = {};

  // Apply filters
  if (patientId) where.patientId = patientId;
  if (doctorId) where.doctorId = doctorId;
  if (status) where.status = status;

  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    where.scheduledStart = {
      gte: startOfDay,
      lte: endOfDay,
    };
  }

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

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      skip,
      take,
      include: {
        patient: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        doctor: {
          select: {
            firstName: true,
            lastName: true,
            specialization: true,
          },
        },
      },
      orderBy: { scheduledStart: 'desc' },
    }),
    prisma.appointment.count({ where }),
  ]);

  const response = createPaginationResponse(appointments, total, pageNum, limitNum);

  res.json({
    success: true,
    ...response,
  });
});

// Get single appointment
export const getAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      patient: {
        select: {
          id: true,
          userId: true,
          firstName: true,
          lastName: true,
          phone: true,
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
          phone: true,
        },
      },
      prescriptions: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check authorization
  if (req.user!.role === 'PATIENT' && appointment.patient.userId !== req.user!.userId) {
    throw new AppError('Access denied', 403);
  }

  if (req.user!.role === 'DOCTOR' && appointment.doctor.userId !== req.user!.userId) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    success: true,
    data: appointment,
  });
});

// Update appointment
export const updateAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updateData = req.body;

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      doctor: true,
    },
  });

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check authorization - only doctor, admin, or receptionist can update
  if (
    req.user!.role === 'DOCTOR' &&
    appointment.doctor.userId !== req.user!.userId
  ) {
    throw new AppError('Access denied', 403);
  }

  const updatedAppointment = await prisma.appointment.update({
    where: { id },
    data: updateData,
    include: {
      patient: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      doctor: {
        select: {
          firstName: true,
          lastName: true,
          specialization: true,
        },
      },
    },
  });

  res.json({
    success: true,
    message: 'Appointment updated successfully',
    data: updatedAppointment,
  });
});

// Cancel appointment
export const cancelAppointment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      patient: true,
      doctor: true,
    },
  });

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check authorization
  if (
    req.user!.role === 'PATIENT' &&
    appointment.patient.userId !== req.user!.userId
  ) {
    throw new AppError('Access denied', 403);
  }

  if (
    req.user!.role === 'DOCTOR' &&
    appointment.doctor.userId !== req.user!.userId
  ) {
    throw new AppError('Access denied', 403);
  }

  const updatedAppointment = await prisma.appointment.update({
    where: { id },
    data: { status: 'CANCELLED' },
  });

  res.json({
    success: true,
    message: 'Appointment cancelled successfully',
    data: updatedAppointment,
  });
});
