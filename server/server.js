
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const crypto = require('crypto');
const { connectDB } = require('./db/database');

const authRoutes = require('./routes/auth.routes');
const noticeRoutes = require('./routes/notice.routes');
const contactRoutes = require('./routes/contact.routes');
const usageRoutes = require('./routes/usage.routes');
const abnormalRoutes = require('./routes/abnormal.routes');


const app = express();
const port = 5002;

// JSON 및 URL-encoded 바디 파서 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 세션 미들웨어
const sessionSecret = crypto.randomBytes(32).toString('hex');
app.use(session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: 'mongodb://localhost:27017/crud_app',
        collectionName: 'sessions'
    }),
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // 프로덕션 환경에서는 true로 설정
        maxAge: 1000 * 60 * 60 * 24 // 1일
    }
}));

// 라우트 등록
app.use('/api/auth', authRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/abnormal', abnormalRoutes);


// 미들웨어
app.use(express.static(path.join(__dirname, '..', 'client', 'static')));




// 서버 실행
async function startServer() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}
startServer();
