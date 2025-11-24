const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/mydb'; // fallback for local dev

/**
 * Connect to MongoDB using MONGODB_URI env or provided uri.
 * Usage:
 *   const connectDB = require('./connect');
 *   await connectDB();
 */
async function connectDB(uri = process.env.MONGODB_URI || DEFAULT_URI) {
    if (!uri) throw new Error('MongoDB URI not provided (set MONGODB_URI env)');
    // Optional mongoose settings
    mongoose.set('strictQuery', false);

    try {
        // In modern Mongoose versions these options are no longer needed
        await mongoose.connect(uri);
        console.log('MongoDB connected:', uri.includes('@') ? uri.split('@').pop() : uri);
    } catch (err) {
        console.error('MongoDB connection error:', err);
        throw err;
    }
}

// Graceful shutdown
function closeDB() {
    return mongoose.connection.close().then(() => {
        console.log('MongoDB connection closed');
    });
}

// Auto-close on app termination
process.on('SIGINT', () => {
    closeDB().finally(() => process.exit(0));
});
process.on('SIGTERM', () => {
    closeDB().finally(() => process.exit(0));
});

module.exports = {
    connectDB,
    closeDB,
    mongoose,
};