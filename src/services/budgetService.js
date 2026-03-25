const pool = require('../config/database');
const { getUserAndDefaultCategories } = require('./categoryService');
const { getCurrentMonthRange } = require('../utils/thaiDate');
const { formatBaht } = require('../utils/currency');
const { replyText } = require('./line/replyBuilder');
const logger = require('../utils/logger');

async function setBudget(userId, categoryId, amount, period = 'monthly') {
  const { rows } = await pool.query(
    `INSERT INTO budgets (user_id, category_id, amount, period)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, category_id, period) DO UPDATE
       SET amount = EXCLUDED.amount, updated_at = NOW(), is_active = TRUE
     RETURNING *`,
    [userId, categoryId, amount, period]
  );
  return rows[0];
}

async function getBudgets(userId) {
  const { rows } = await pool.query(
    `SELECT b.*, c.name_th, c.name_en, c.icon
     FROM budgets b
     JOIN categories c ON b.category_id = c.id
     WHERE b.user_id = $1 AND b.is_active = TRUE
     ORDER BY c.name_th`,
    [userId]
  );
  return rows;
}

async function checkBudgetAlert(userId, categoryId, replyToken) {
  try {
    const { start, end } = getCurrentMonthRange();
    const { rows } = await pool.query(
      `SELECT b.amount AS budget_amount, c.name_th, c.icon,
              COALESCE(SUM(t.amount), 0) AS spent
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       LEFT JOIN transactions t ON t.category_id = b.category_id
         AND t.user_id = b.user_id AND t.type = 'expense'
         AND t.transaction_date BETWEEN $3 AND $4
       WHERE b.user_id = $1 AND b.category_id = $2 AND b.is_active = TRUE
       GROUP BY b.amount, c.name_th, c.icon`,
      [userId, categoryId, start, end]
    );

    if (!rows.length) return;

    const { budget_amount, name_th, icon, spent } = rows[0];
    const pct = (parseFloat(spent) / parseFloat(budget_amount)) * 100;

    if (pct >= 100) {
      await replyText(replyToken,
        `⚠️ เกินงบประมาณ!\n\n${icon || '📂'} ${name_th}\nใช้ไป ${formatBaht(spent)} จากงบ ${formatBaht(budget_amount)}\n\nเกิน ${formatBaht(parseFloat(spent) - parseFloat(budget_amount))} ค่ะ`
      );
    } else if (pct >= 80) {
      await replyText(replyToken,
        `⚡ ใกล้เต็มงบแล้วนะคะ\n\n${icon || '📂'} ${name_th}\nใช้ไป ${Math.round(pct)}% (${formatBaht(spent)} / ${formatBaht(budget_amount)})`
      );
    }
  } catch (err) {
    logger.error('checkBudgetAlert error', { err: err.message });
  }
}

/**
 * Parse "ตั้งงบ อาหาร 3000" text and set budget.
 */
async function setBudgetFromText(userId, text) {
  const amountMatch = text.match(/(\d[\d,]*)/);
  if (!amountMatch) {
    return { message: 'กรุณาระบุจำนวนเงิน เช่น "ตั้งงบ อาหาร 3000"' };
  }

  const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  const categories = await getUserAndDefaultCategories(userId);

  // Try to match category name in text
  let matched = null;
  for (const cat of categories) {
    if (cat.type !== 'expense') continue;
    if (text.includes(cat.name_th) || text.includes(cat.name_en.toLowerCase())) {
      matched = cat;
      break;
    }
  }

  if (!matched) {
    const catList = categories
      .filter(c => c.type === 'expense')
      .map(c => `${c.icon || ''} ${c.name_th}`)
      .join(', ');
    return {
      message: `ไม่พบหมวดหมู่ค่ะ\n\nหมวดที่มี: ${catList}\n\nตัวอย่าง: "ตั้งงบ อาหาร 3000"`,
    };
  }

  await setBudget(userId, matched.id, amount);
  return {
    message: `✅ ตั้งงบ ${matched.icon || ''} ${matched.name_th} เดือนละ ${formatBaht(amount)} แล้วค่ะ`,
  };
}

module.exports = { setBudget, getBudgets, checkBudgetAlert, setBudgetFromText };
