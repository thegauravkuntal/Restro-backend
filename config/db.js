import mongoose from 'mongoose';

let connecting = null;

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return mongoose.connection;
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGO_URI)
      .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        connecting = null;
        console.error(`MongoDB connection error: ${error.message}`);
        throw error;
      });
  }
  return connecting;
};

export default connectDB;
