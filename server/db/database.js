const { MongoClient } = require('mongodb');

const MONGO_URI = "mongodb://localhost:27017/";
const DATABASE_NAME = "crud_app";

const client = new MongoClient(MONGO_URI);
let db;

const connectDB = async () => {
    try {
        await client.connect();
        db = client.db(DATABASE_NAME);
        console.log("✅ MongoDB connected successfully via module.");
        
        // Setup indexes
        await db.collection('users').createIndex({ "username": 1 }, { unique: true });
        await db.collection('users').createIndex({ "userid": 1 }, { unique: true });
        console.log("Indexes created for 'users' collection.");
    } catch (error) {
        console.error("❌ Failed to connect to MongoDB", error);
        process.exit(1);
    }
};

const getDB = () => {
    if (!db) {
        throw new Error("Database not initialized!");
    }
    return db;
};

module.exports = { connectDB, getDB };
