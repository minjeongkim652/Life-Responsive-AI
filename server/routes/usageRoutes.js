const express = require('express');
const router = express.Router();
const usageController = require('../controllers/usageController');
const { protect } = require('../middlewares/authMiddleware');

// 로그인된 사용자만 사용 가능
router.use(protect);

// 사용량 데이터 조회
router.get('/', usageController.getUsageData);

module.exports = router;
