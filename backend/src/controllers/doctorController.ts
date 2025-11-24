import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth';
import { getPagination, createPaginationResponse } from '../utils/pagination';

// Validation schemas
export const updateDoctorSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    specialization: z.string().optional(),
    phone: z.string().optional(),
    bio: z.string().optional(),
    availability: z.any().optional(),
  }),
});

// Get all doctors (with pagination and search)
export const getDoctors = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = req.query;
  const search = req.query.search as string;
  const specialization = req.query.specialization as string;

  const { skip, take, page: pageNum, limit: limitNum } = getPagination(
    page as string,
    limit as string
  );

  const where: any = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' as const } },
      { lastName: { contains: search, mode: 'insensitive' as const } },
      { specialization: { contains: search, mode: 'insensitive' as const } },
    ];
  }

  if (specialization) {
    where.specialization = { contains: specialization, mode: 'insensitive' as const };
  }

  const [doctors, total] = await Promise.all([
    prisma.doctor.findMany({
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
    prisma.doctor.count({ where }),
  ]);

  const response = createPaginationResponse(doctors, total, pageNum, limitNum);

  res.json({
    success: true,
    ...response,
  });
});

// Get single doctor
export const getDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          email: true,
          active: true,
        },
      },
    },
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  res.json({
    success: true,
    data: doctor,
  });
});

// Get doctor's available slots
export const getDoctorSlots = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { date } = req.query;

  if (!date) {
    throw new AppError('Date is required', 400);
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id },
    select: { availability: true },
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  const requestedDate = new Date(date as string);
  const dayOfWeek = requestedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  // Get doctor's availability for the day
  const availability = (doctor.availability as any)[dayOfWeek] || [];

  // Get existing appointments for the date
  const startOfDay = new Date(requestedDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(requestedDate);
  endOfDay.setHours(23, 59, 59, 999);

  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: id,
      scheduledStart: {
        gte: startOfDay,
        lte: endOfDay,
      },
      status: {
        in: ['SCHEDULED', 'COMPLETED'],
      },
    },
    select: {
      scheduledStart: true,
      scheduledEnd: true,
    },
  });

  // Calculate available slots (30-minute intervals)
  const slots: any[] = [];

  availability.forEach((slot: any) => {
    const [startHour, startMinute] = slot.start.split(':').map(Number);
    const [endHour, endMinute] = slot.end.split(':').map(Number);

    let currentTime = new Date(requestedDate);
    currentTime.setHours(startHour, startMinute, 0, 0);

    const endTime = new Date(requestedDate);
    endTime.setHours(endHour, endMinute, 0, 0);

    while (currentTime < endTime) {
      const slotEnd = new Date(currentTime.getTime() + 30 * 60000);

      const isBooked = appointments.some((apt) => {
        const aptStart = new Date(apt.scheduledStart);
        const aptEnd = new Date(apt.scheduledEnd);
        return currentTime < aptEnd && slotEnd > aptStart;
      });

      slots.push({
        start: currentTime.toISOString(),
        end: slotEnd.toISOString(),
        available: !isBooked,
      });

      currentTime = slotEnd;
    }
  });

  res.json({
    success: true,
    data: {
      date: requestedDate,
      slots,
    },
  });
});

// Update doctor
export const updateDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const updateData = req.body;

  const doctor = await prisma.doctor.findUnique({
    where: { id },
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  // Check authorization - doctors can only update their own profile
  if (req.user!.role === 'DOCTOR' && doctor.userId !== req.user!.userId) {
    throw new AppError('Access denied', 403);
  }

  const updatedDoctor = await prisma.doctor.update({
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
    message: 'Doctor updated successfully',
    data: updatedDoctor,
  });
});

// Delete doctor (soft delete by deactivating user)
export const deleteDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const doctor = await prisma.doctor.findUnique({
    where: { id },
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  await prisma.user.update({
    where: { id: doctor.userId },
    data: { active: false },
  });

  res.json({
    success: true,
    message: 'Doctor deactivated successfully',
  });
});
