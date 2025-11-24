import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import prisma from '../config/db';
import logger from '../config/logger';

export const auditLog = (action: string, resource: string) => {
  return async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (req.user) {
        await prisma.auditLog.create({
          data: {
            userId: req.user.userId,
            action,
            resource,
            details: {
              method: req.method,
              url: req.url,
              body: req.body,
              params: req.params,
              query: req.query,
            },
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
          },
        });

        logger.info(`Audit: ${action} on ${resource} by ${req.user.email}`);
      }
    } catch (error) {
      logger.error('Failed to create audit log:', error);
    }

    next();
  };
};
