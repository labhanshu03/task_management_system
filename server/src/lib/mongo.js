import mongoose from 'mongoose';

export async function connect() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/task_management_system';
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');
}


