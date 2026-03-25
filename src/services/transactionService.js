const pool = require('../config/database');

async function createTransaction(userId, { categoryId, type, amount, note, originalText, source, slipImageUrl, aiConfidence }) {
  const { rows } = await pool.query(
    `INSERT INTO transactions
       (user_id, category_id, type, amount, note, original_text, source, slip_image_url, ai_confidence, transaction_date, transaction_time)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_DATE, CURRENT_TIME)
     RETURNING *`,
    [userId, categoryId, type, amount, note, originalText, source || 'text', slipImageUrl, aiConfidence]
  );
  return rows[0];
}

async function getRecentTransactions(userId, limit = 10) {
  const { rows } = await pool.query(
    `SELECT t.*, c.name_th, c.name_en, c.icon
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = $1
     ORDER BY t.transaction_date DESC, t.created_at DESC
     LIMIT $2`,
    [userId, limit]
  );
  return rows;
}

async function deleteTransaction(userId, transactionId) {
  const { rowCount } = await pool.query(
    'DELETE FROM transactions WHERE id = $1 AND user_id = $2',
    [transactionId, userId]
  );
  return rowCount > 0;
}

async function getTransactionsByPeriod(userId, startDate, endDate) {
  const { rows } = await pool.query(
    `SELECT t.*, c.name_th, c.name_en, c.icon
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = $1
       AND t.transaction_date BETWEEN $2 AND $3
     ORDER BY t.transaction_date DESC, t.created_at DESC`,
    [userId, startDate, endDate]
  );
  return rows;
}

module.exports = { createTransaction, getRecentTransactions, deleteTransaction, getTransactionsByPeriod };
