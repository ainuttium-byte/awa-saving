const cron = require('node-cron');
const { sendMonthlySummaries } = require('./monthlySummary');
const logger = require('../utils/logger');

function start() {
  // Send monthly summaries on the last day of each month at 9:00 AM Bangkok time
  cron.schedule('0 9 28-31 * *', async () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    // Only run on the actual last day of the month
    if (tomorrow.getMonth() !== today.getMonth()) {
      await sendMonthlySummaries();
    }
  }, {
    timezone: 'Asia/Bangkok',
  });

  logger.info('Scheduler started: monthly summary job registered');
}

module.exports = { start };
