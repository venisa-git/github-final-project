import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas (or local MongoDB) when MONGODB_URI is configured.
 * Returns true if connected, false if skipped because no URI was provided.
 */
export async function connectDatabase(mongodbUri) {
  if (!mongodbUri) {
    return false;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongodbUri, {
    serverSelectionTimeoutMS: 5000
  });
  return true;
}
