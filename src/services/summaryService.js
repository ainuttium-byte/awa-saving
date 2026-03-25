const pool = require('../config/database');
const { getCurrentMonthRange, getCurrentWeekRange } = require('../utils/thaiDate');

async function getSummary(userId, period = 'monthly', billingCycleDay = 1) {
  const { start, end } = period === 'weekly'
    ? getCurrentWeekRange()
    : getCurrentMonthRange(billingCycleDay);

  // Totals
  const { rows: totals } = await pool.query(
    `SELECT type, COALESCE(SUM(amount), 0) AS total
     FROM transactions
     WHERE user_id = $1 AND transaction_date BETWEEN $2 AND $3
     GROUP BY type`,
    [userId, start, end]
  );

  const totalIncome = parseFloat(totals.find(r => r.type === 'income')?.total || 0);
  const totalExpense = parseFloat(totals.find(r => r.type === 'expense')?.total || 0);

  // By category
  const { rows: byCategory } = await pool.query(
    `SELECT c.name_th, c.name_en, c.icon, t.type,
            COALESCE(SUM(t.amount), 0) AS total,
            COUNT(*) AS count
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = $1 AND t.transaction_date BETWEEN $2 AND $3
     GROUP BY c.name_th, c.name_en, c.icon, t.type
     ORDER BY total DESC`,
    [userId, start, end]
  );

  // Budgets
  const { rows: budgets } = await pool.query(
    `SELECT b.amount AS budget_amount, b.period,
            c.name_th, c.icon,
            COALESCE(SUM(t.amount), 0) AS spent
     FROM budgets b
     JOIN categories c ON b.category_id = c.id
     LEFT JOIN transactions t ON t.category_id = b.category_id
       AND t.user_id = b.user_id
       AND t.type = 'expense'
       AND t.transaction_date BETWEEN $2 AND $3
     WHERE b.user_id = $1 AND b.is_active = TRUE
     GROUP BY b.amount, b.period, c.name_th, c.icon`,
    [userId, start, end]
  );

  return {
    period,
    start,
    end,
    totalIncome,
    totalExpense,
    net: totalIncome - totalExpense,
    byCategory,
    budgets,
  };
}

module.exports = { getSummary };
