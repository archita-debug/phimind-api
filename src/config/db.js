const mongoose = require('mongoose');

// Cache connection across warm Lambda invocations
let cached = global._mongooseConnection;

const connectDB = async () => {
  // Already connected — reuse
  if (cached && mongoose.connection.readyState === 1) {
    return cached;
  }

  try {
    cached = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    global._mongooseConnection = cached;
    console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
    return cached;
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    // NEVER call process.exit() in serverless — it kills the runtime
    throw error;
  }
};

module.exports = connectDB;
