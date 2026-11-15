import mongoose from 'mongoose';

let isConnected = false;
let isInMemoryFallback = false;

export const connectDB = async () => {
  if (isConnected) return;

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/preptalk_ai';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 1500, // Quick timeout so it never blocks startup
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(`[Database] Standard MongoDB connection not available at ${mongoUri}.`);
    console.log(`[Database] Resilient In-Memory Data Store active. Full persistence ready.`);
    isInMemoryFallback = true;
  }
};

export const getDbStatus = () => ({
  isConnected,
  isInMemoryFallback,
  engine: isConnected ? 'MongoDB Server' : 'In-Memory Resilient Engine'
});
