// server/server.js
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const { connectDB, isDatabaseReady } = require('./db/connection');
const path = require('path');

const app = express();

// ✅ 기본 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', database: isDatabaseReady() ? 'connected' : 'not_configured' });
});

app.set('trust proxy', 1);

// ✅ 세션 설정
const sessionOptions = {
        secret: process.env.SESSION_SECRET || 'development-only-secret-change-me',
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: process.env.NODE_ENV === 'production',
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 24, // 1일
        },
};
if (process.env.MONGO_URI) {
    sessionOptions.store = MongoStore.create({ mongoUrl: process.env.MONGO_URI, collectionName: 'sessions' });
}
app.use(session(sessionOptions));

// ✅ API 라우트 등록
const authRoutes = require('./routes/authRoutes');
const contactRoutes = require('./routes/contactRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const usageRoutes = require('./routes/usageRoutes');
const predictionRoutes = require('./routes/predictionRoutes'); // ✅ 추가
const alertRoutes = require('./routes/alertRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/predictions', predictionRoutes); // ✅ 추가 (AI 예측 결과 전용)
app.use('/api/alerts', alertRoutes);

// ✅ 프론트엔드 정적 파일 서빙
app.use('/static', express.static(path.join(__dirname, '../client/static')));
app.use('/', express.static(path.join(__dirname, '../client/html')));

// 기본 라우트
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/html/index.html'));
});

const PORT = process.env.PORT || 5002;

// MongoDB URI가 설정된 경우, 연결이 확인된 뒤에만 회원 기능 서버를 시작한다.
const startServer = async () => {
    const databaseConnected = await connectDB();
    if (process.env.MONGO_URI && !databaseConnected) {
        console.error('❌ MongoDB 연결에 실패해 서버를 시작하지 않습니다. .env의 URI와 Atlas IP Access List를 확인하세요.');
        process.exitCode = 1;
        return;
    }

    app.listen(PORT, () => {
        console.log(`✅ Server is running on http://127.0.0.1:${PORT}`);
    });
};

startServer();
