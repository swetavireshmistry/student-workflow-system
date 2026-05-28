import mongoose from 'mongoose';
import { env } from '@/config/env.js';
import { logger } from '@/shared/logger/logger.js';

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => logger.info('Mongo connected'));
  mongoose.connection.on('error', (err) => logger.error({ err }, 'Mongo error'));
  mongoose.connection.on('disconnected', () => logger.warn('Mongo disconnected'));

  await mongoose.connect(env.MONGO_URI, {
    serverSelectionTimeoutMS: 5_000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
