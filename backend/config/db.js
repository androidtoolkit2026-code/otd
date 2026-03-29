const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || '';
  const isPlaceholder = uri.includes('<username>') || uri.includes('<password>') || !uri.trim();

  if (isPlaceholder) {
    console.log('No valid MONGO_URI found, starting in-memory MongoDB...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const memUri = mongod.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`MongoDB Memory Server running: ${conn.connection.host}`);
    return;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
