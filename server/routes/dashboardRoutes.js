// server/routes/dashboardRoutes.js

const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');

// Protect all dashboard routes
router.use(protect);

// GET /api/dashboard/stats
router.get('/stats', dashboardController.getDashboardStats);



// GET /api/dashboard/simulate-daily-data
// router.get('/simulate-daily-data', dashboardController.simulateDailyData);

module.exports = router;
