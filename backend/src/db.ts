import mongoose from 'mongoose';
import { config } from './config.js';

export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected successfully to ${config.mongodbUri}`);
  } catch (error) {
    console.warn(`[MongoDB] Connection failed: ${(error as Error).message}.`);
    console.warn('[MongoDB] Ensure MongoDB is running on port 27017.');
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
