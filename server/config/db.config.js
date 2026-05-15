import mongoose from 'mongoose';
import { MONGO_URI, DB_NAME } from './env.config.js';

if (!MONGO_URI) {
    throw new Error('MONGO_URI is missing in environment variables!');
}

export const connectToDataBase = async () => {
    try {
        await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
        console.log('Database Connected!');
    } catch (error) {
        console.error('Database Connection Error:', error);
        throw error;
    }
};
