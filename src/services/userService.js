const pool = require('../config/database');
const { lineClient } = require('../config/line');
const logger = require('../utils/logger');

async function findOrCreateUser(lineUserId) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE line_user_id = $1',
    [lineUserId]
  );
  if (rows.length > 0) return rows[0];

  // Fetch LINE profile
  let displayName = null;
  let pictureUrl = null;
  try {
    const profile = await lineClient.getProfile(lineUserId);
    displayName = profile.displayName;
    pictureUrl = profile.pictureUrl;
  } catch (err) {
    logger.warn('Could not fetch LINE profile', { lineUserId, err: err.message });
  }

  const { rows: newRows } = await pool.query(
    `INSERT INTO users (line_user_id, display_name, picture_url)
     VALUES ($1, $2, $3)
     ON CONFLICT (line_user_id) DO UPDATE SET display_name = EXCLUDED.display_name, picture_url = EXCLUDED.picture_url
     RETURNING *`,
    [lineUserId, displayName, pictureUrl]
  );
  return newRows[0];
}

async function getUserByLineId(lineUserId) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE line_user_id = $1',
    [lineUserId]
  );
  return rows[0] || null;
}

async function isProUser(userId) {
  const { rows } = await pool.query('SELECT tier, pro_expires_at FROM users WHERE id = $1', [userId]);
  if (!rows.length) return false;
  const user = rows[0];
  if (user.tier !== 'pro') return false;
  if (user.pro_expires_at && new Date(user.pro_expires_at) < new Date()) {
    await pool.query("UPDATE users SET tier = 'free', pro_expires_at = NULL WHERE id = $1", [userId]);
    return false;
  }
  return true;
}

async function requirePro(userId, replyToken) {
  const pro = await isProUser(userId);
  if (!pro) {
    const { lineClient } = require('../config/line');
    await lineClient.replyMessage({
      replyToken,
      messages: [{
        type: 'text',
        text: '✨ ฟีเจอร์นี้สำหรับ Awa Pro เท่านั้น\n\n💎 สมัคร Awa Pro เพียง ฿365/ปี (วันละบาท!)\n\nพิมพ์ "สมัคร pro" เพื่อดูรายละเอียด',
      }],
    });
    return false;
  }
  return true;
}

async function markUnfollowed(lineUserId) {
  await pool.query(
    'UPDATE users SET is_active = FALSE, unfollowed_at = NOW() WHERE line_user_id = $1',
    [lineUserId]
  );
}

async function upgradeToPro(lineUserId, months = 12) {
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + months);
  await pool.query(
    "UPDATE users SET tier = 'pro', pro_expires_at = $1, updated_at = NOW() WHERE line_user_id = $2",
    [expiresAt, lineUserId]
  );
}

module.exports = { findOrCreateUser, getUserByLineId, isProUser, requirePro, markUnfollowed, upgradeToPro };
