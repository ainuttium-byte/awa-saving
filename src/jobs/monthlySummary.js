const pool = require('../config/database');
const { getSummary } = require('../services/summaryService');
const { generateSummaryText } = require('../services/claude/summaryGenerator');
const { pushText } = require('../services/line/replyBuilder');
const logger = require('../utils/logger');

/**
 * Send monthly summary to all active Pro users.
 * Called by the cron scheduler at end of month.
 */
async function sendMonthlySummaries() {
  logger.info('Running monthly summary job');

  const { rows: proUsers } = await pool.query(
    `SELECT id, line_user_id, billing_cycle_day
     FROM users
     WHERE tier = 'pro' AND is_active = TRUE
       AND (pro_expires_at IS NULL OR pro_expires_at > NOW())`
  );

  logger.info(`Sending monthly summaries to ${proUsers.length} Pro users`);

  for (const user of proUsers) {
    try {
      const summary = await getSummary(user.id, 'monthly', user.billing_cycle_day);
      const text = await generateSummaryText(summary, 'เดือน');
      const header = `📅 รายงานสรุปประจำเดือน\nจาก Awa ค่ะ 💙\n\n`;
      await pushText(user.line_user_id, header + text);
      logger.info('Monthly summary sent', { userId: user.id });
    } catch (err) {
      logger.error('Monthly summary failed for user', { userId: user.id, err: err.message });
    }
  }
}

module.exports = { sendMonthlySummaries };
