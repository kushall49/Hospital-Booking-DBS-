import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth';
import { getPagination, createPaginationResponse } from '../utils/pagination';

// Validation schemas
export const createPatientSchema = z.object({
  body: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dob: z.string().datetime(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
    bloodGroup: z.enum(['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE']),
    phone: z.string(),
    address: z.string().optional(),
    emergencyContact: z.object({
      name: z.string(),
      relationship: z.string(),
      phone: z.string(),
    }),
  }),
});

export const updatePatientSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    emergencyContact: z.object({
      name: z.string(),
      relationship: z.string(),
      phone: z.string(),
    }).optional(),
  }),
});

// Get all patients (with pagination and search)
export const getPatients = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = req.query;
  const search = req.query.search as string;

  const { skip, take, page: pageNum, limit: limitNum } = getPagination(
    page as string,
    limit as string
  );

  const where = search
    ? {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search } },
          { user: { email: { contains: search, mode: 'insensitive' as const } } },
        ],
      }
    : {};

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: {
            email: true,
            active: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.patient.count({ where }),
  ]);

  const response = createPaginationResponse(patients, total, pageNum, limitNum);

  res.json({
    success: true,
    ...response,
  });
});

// Get single patient
export const getPatient = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          email: true,
          active: true,
        },
      },
      appointments: {
        include: {
          doctor: {
            select: {
              firstName: true,
              lastName: true,
              specialization: true,
            },
          },
        },
        orderBy: { scheduledStart: 'desc' },
        take: 10,
      },
    },
  });

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  // Check authorization - patients can only view their own data
  if (req.user!.role === 'PATIENT' && patient.userId !== req.user!.userId) {
    throw new AppError('Access denied', 403);
  }

  res.json({
    success: true,
    data: patient,
  });
});

// Update patient
export const updatePatient = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updateData = req.body;

  const patient = await prisma.patient.findUnique({
    where: { id },
  });

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  // Check authorization
  if (req.user!.role === 'PATIENT' && patient.userId !== req.user!.userId) {
    throw new AppError('Access denied', 403);
  }

  const updatedPatient = await prisma.patient.update({
    where: { id },
    data: updateData,
    include: {
      user: {
        select: {
          email: true,
          active: true,
        },
      },
    },
  });

  res.json({
    success: true,
    message: 'Patient updated successfully',
    data: updatedPatient,
  });
});

// Delete patient (soft delete by deactivating user)
export const deletePatient = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const patient = await prisma.patient.findUnique({
    where: { id },
  });

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  await prisma.user.update({
    where: { id: patient.userId },
    data: { active: false },
  });

  res.json({
    success: true,
    message: 'Patient deactivated successfully',
  });
});
