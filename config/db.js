import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = () => {
  mongoose
    .connect(process.env.MONGO_URI)
    .then((res) => console.log("Connected to mongoDB".bgBlue))
    .catch((error) => console.error("MongoDB connection failed:", error.message));
};

export default connectDB;
