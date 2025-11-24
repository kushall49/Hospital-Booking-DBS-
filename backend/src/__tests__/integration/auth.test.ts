import request from 'supertest';
import app from '../../app';
import prisma from '../../config/db';

describe.skip('Auth Controller', () => {
  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      // Mock user data
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        password: '$2b$10$hashedpassword',
        role: 'PATIENT',
        active: true,
      };

      // Mock Prisma findUnique
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe('test@example.com');
    });

    it('should return 401 with invalid credentials', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'wrong@example.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password123',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new patient', async () => {
      const mockUser = {
        id: '123',
        email: 'newuser@example.com',
        role: 'PATIENT',
        active: true,
      };

      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'Password@123',
          role: 'PATIENT',
          firstName: 'John',
          lastName: 'Doe',
          dob: '1990-01-01',
          gender: 'MALE',
          bloodGroup: 'O_POSITIVE',
          phone: '+1234567890',
          emergencyContact: {
            name: 'Jane Doe',
            relationship: 'Spouse',
            phone: '+1234567891',
          },
        });

      expect(response.status).toBe(201);
      expect(response.body.user.email).toBe('newuser@example.com');
    });

    it('should return 400 for duplicate email', async () => {
      (prisma.user.create as jest.Mock).mockRejectedValue({
        code: 'P2002',
      });

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'existing@example.com',
          password: 'Password@123',
          role: 'PATIENT',
        });

      expect(response.status).toBe(400);
    });
  });
});
