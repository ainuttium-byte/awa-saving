const pool = require('../../config/database');
const logger = require('../../utils/logger');

/**
 * Store/update a keyword→category mapping for a Pro user.
 * This is called async after transaction save — failures are silently ignored.
 */
async function updatePattern(userId, text, categoryId) {
  try {
    const keyword = text.trim().toLowerCase().slice(0, 100);
    await pool.query(
      `INSERT INTO user_patterns (user_id, keyword, category_id, occurrence, last_seen_at)
       VALUES ($1, $2, $3, 1, NOW())
       ON CONFLICT (user_id, keyword) DO UPDATE
         SET occurrence = user_patterns.occurrence + 1,
             category_id = EXCLUDED.category_id,
             last_seen_at = NOW()`,
      [userId, keyword, categoryId]
    );
  } catch (err) {
    logger.debug('updatePattern error', { err: err.message });
  }
}

/**
 * Look up a previously learned category for similar text.
 * Returns categoryId or null.
 */
async function lookupPattern(userId, text) {
  try {
    const keyword = text.trim().toLowerCase().slice(0, 100);
    const { rows } = await pool.query(
      `SELECT category_id FROM user_patterns
       WHERE user_id = $1 AND keyword = $2
       ORDER BY occurrence DESC LIMIT 1`,
      [userId, keyword]
    );
    return rows[0]?.category_id || null;
  } catch (err) {
    logger.debug('lookupPattern error', { err: err.message });
    return null;
  }
}

module.exports = { updatePattern, lookupPattern };
