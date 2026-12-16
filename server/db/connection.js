// server/db/connection.js

const mongoose = require('mongoose');

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        console.warn('ℹ️ MONGO_URI가 없어 MongoDB 기능 없이 데모 모드로 시작합니다.');
        return false;
    }
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');
        return true;
    } catch (error) {
        console.error('⚠️ MongoDB 연결 실패. 예측 결과 데모만 사용할 수 있습니다:', error.message);
        return false;
    }
};

const isDatabaseReady = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, isDatabaseReady };
