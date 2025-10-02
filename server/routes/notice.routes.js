const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/notice.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');

router.get('/', noticeController.getAllNotices);
router.post('/', isAuthenticated, noticeController.createNotice);
router.get('/:id', noticeController.getNoticeById);

module.exports = router;
