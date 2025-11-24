import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import prisma from '../config/db';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../config/jwt';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth';

// Validation schemas
export const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/),
    role: z.enum(['PATIENT', 'DOCTOR', 'RECEPTIONIST']),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    phone: z.string(),
    // Patient specific
    dob: z.string().datetime().optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    bloodGroup: z.enum(['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE']).optional(),
    address: z.string().optional(),
    emergencyContact: z.object({
      name: z.string(),
      relationship: z.string(),
      phone: z.string(),
    }).optional(),
    // Doctor specific
    specialization: z.string().optional(),
    licenseNumber: z.string().optional(),
    bio: z.string().optional(),
    availability: z.any().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string(),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string(),
  }),
});

// Register new user
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, role, firstName, lastName, phone, ...profileData } = req.body;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user with profile based on role
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role,
      ...(role === 'PATIENT' && {
        patient: {
          create: {
            firstName,
            lastName,
            phone,
            dob: new Date(profileData.dob),
            gender: profileData.gender,
            bloodGroup: profileData.bloodGroup,
            address: profileData.address,
            emergencyContact: profileData.emergencyContact,
          },
        },
      }),
      ...(role === 'DOCTOR' && {
        doctor: {
          create: {
            firstName,
            lastName,
            phone,
            specialization: profileData.specialization,
            licenseNumber: profileData.licenseNumber,
            bio: profileData.bio,
            availability: profileData.availability || {},
          },
        },
      }),
      ...(role === 'RECEPTIONIST' && {
        receptionist: {
          create: {
            firstName,
            lastName,
            phone,
          },
        },
      }),
    },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: user,
  });
});

// Login user
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      patient: true,
      doctor: true,
      receptionist: true,
    },
  });

  if (!user || !user.active) {
    throw new AppError('Invalid credentials', 401);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  // Generate tokens
  const tokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.patient || user.doctor || user.receptionist,
      },
      accessToken,
      refreshToken,
    },
  });
});

// Refresh access token
export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  try {
    const decoded = verifyRefreshToken(refreshToken);

    // Verify user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !user.active) {
      throw new AppError('Invalid token', 401);
    }

    // Generate new access token
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);

    res.json({
      success: true,
      data: { accessToken },
    });
  } catch (error) {
    throw new AppError('Invalid or expired refresh token', 401);
  }
});

// Logout user
export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  // In a production app, you would invalidate the refresh token here
  // For now, we'll just send a success response
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// Get current user
export const getCurrentUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      email: true,
      role: true,
      active: true,
      createdAt: true,
      patient: true,
      doctor: true,
      receptionist: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: {
      ...user,
      profile: user.patient || user.doctor || user.receptionist,
    },
  });
});
