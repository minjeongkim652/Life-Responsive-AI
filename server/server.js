// server/server.js
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const connectDB = require('./db/connection');
const path = require('path');

const app = express();

// ✅ DB 연결
connectDB();

// ✅ 기본 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 1);

// ✅ 세션 설정
app.use(
    session({
        secret: process.env.SESSION_SECRET || 'a-very-strong-secret',
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI || 'mongodb://localhost:27017/crud_app',
            collectionName: 'sessions',
        }),
        cookie: {
            secure: false, // 로컬 개발에서는 false
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 24, // 1일
        },
    })
);

// ✅ API 라우트 등록
const authRoutes = require('./routes/authRoutes');
const contactRoutes = require('./routes/contactRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const usageRoutes = require('./routes/usageRoutes');
const predictionRoutes = require('./routes/predictionRoutes'); // ✅ 추가

app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/predictions', predictionRoutes); // ✅ 추가 (AI 예측 결과 전용)

// ✅ 프론트엔드 정적 파일 서빙
app.use('/static', express.static(path.join(__dirname, '../client/static')));
app.use('/', express.static(path.join(__dirname, '../client/html')));

// 기본 라우트
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/html/index.html'));
});

// ✅ 서버 실행
const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
    console.log(`✅ Server is running on http://127.0.0.1:${PORT}`);
});
