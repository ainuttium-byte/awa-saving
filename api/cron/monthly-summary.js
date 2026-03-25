require('dotenv').config();
const { sendMonthlySummaries } = require('../../src/jobs/monthlySummary');

module.exports = async (req, res) => {
  // Vercel automatically adds Authorization header for cron jobs
  const auth = req.headers.authorization;
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    await sendMonthlySummaries();
    res.json({ ok: true, ran_at: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
