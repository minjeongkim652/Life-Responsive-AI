// server/routes/noticeRoutes.js

const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { protect } = require('../middlewares/authMiddleware');

// GET /api/notices - Get all notices (with search and pagination)
router.get('/', noticeController.getAllNotices);

// POST /api/notices - Create a new notice (protected)
router.post('/', protect, noticeController.createNotice);

// GET /api/notices/:notice_id - Get a single notice by its custom id
router.get('/:notice_id', noticeController.getNoticeById);

// POST /api/notices/:notice_id/delete - Delete a notice (protected)
router.post('/:notice_id/delete', protect, noticeController.deleteNotice);

module.exports = router;