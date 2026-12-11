import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  corsOrigin: process.env.CORS_ORIGIN?.trim() || '*',
  walkSpeedMpm: Number(process.env.WALK_SPEED_MPM) || 80,
  jwtSecret: process.env.JWT_SECRET?.trim() || 'dev-smart-campus-jwt-secret-change-in-prod',
  adminSetupKey: process.env.ADMIN_SETUP_KEY?.trim() || 'aiet-campus-admin'
};
