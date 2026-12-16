const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const alertController = require('../controllers/alertController');

router.use(protect);
router.get('/reviews', alertController.getReviews);
router.put('/reviews', alertController.saveReview);

module.exports = router;
