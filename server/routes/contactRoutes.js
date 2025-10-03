// server/routes/contactRoutes.js

const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { protect } = require('../middlewares/authMiddleware');

// 로그인 필요
router.use(protect);

router.get('/', contactController.getAllContacts);
router.get('/:id', contactController.getContactById); // ✅ 추가됨
router.post('/', contactController.addContact);
router.put('/:id', contactController.editContact);
router.delete('/:id', contactController.deleteContact);
router.post('/memo/:id', contactController.saveMemo);

module.exports = router;
