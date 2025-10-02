const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  console.log("📌 /api/abnormal 진입:", req.query);
  res.json({ ok: true, query: req.query });
});

module.exports = router;
