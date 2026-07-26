import mongoose from 'mongoose';
import { mockStore } from '../services/mockStore.js';
export const connectDB = async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blogify';
    try {
        mongoose.set('strictQuery', false);
        // Try connecting with a 2-second timeout so server starts instantly
        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 2000,
        });
        console.log(`✅ Connected to MongoDB at: ${mongoose.connection.host}`);
        mockStore.isUsingMock = false;
    }
    catch (error) {
        console.warn(`⚠️ MongoDB connection failed or not running locally. Switching to Hybrid In-Memory Mock Store engine.`);
        console.warn(`💡 Blogify API will run seamlessly with full preloaded seed data & live interactive CRUD capabilities.`);
        mockStore.isUsingMock = true;
    }
};
