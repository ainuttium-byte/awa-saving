const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { upgradeToPro } = require('../services/userService');
const { sendMonthlySummaries } = require('../jobs/monthlySummary');

// Simple API key auth
function adminAuth(req, res, next) {
  const key = req.headers['x-admin-key'];
  if (!key || key !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

router.use(adminAuth);

// Overall stats
router.get('/stats', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE is_active = TRUE) AS total_users,
      (SELECT COUNT(*) FROM users WHERE tier = 'pro' AND is_active = TRUE) AS pro_users,
      (SELECT COUNT(*) FROM transactions) AS total_transactions,
      (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'expense') AS total_expense,
      (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'income') AS total_income
  `);
  res.json(rows[0]);
});

// List users
router.get('/users', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const { rows } = await pool.query(
    'SELECT id, line_user_id, display_name, tier, pro_expires_at, is_active, followed_at FROM users ORDER BY id DESC LIMIT $1',
    [limit]
  );
  res.json(rows);
});

// Get single user
router.get('/users/:lineUserId', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE line_user_id = $1',
    [req.params.lineUserId]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0]);
});

// Upgrade user to Pro
router.post('/users/:lineUserId/pro', async (req, res) => {
  const months = parseInt(req.body.months) || 12;
  await upgradeToPro(req.params.lineUserId, months);
  res.json({ success: true, message: `Upgraded to Pro for ${months} month(s)` });
});

// Manually trigger monthly summary
router.post('/jobs/monthly-summary', async (req, res) => {
  res.json({ message: 'Monthly summary job started' });
  sendMonthlySummaries().catch(() => {});
});

module.exports = router;
