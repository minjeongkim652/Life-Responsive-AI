const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.get('/user', authController.checkUser);

// 새로 추가된 기능
router.post('/check-userid', authController.checkUserId);
router.post('/find-id', authController.findId);
router.post('/find-password', authController.findPassword);


module.exports = router;

