const pool = require('../config/database');

const FREE_TIER_CUSTOM_CATEGORY_LIMIT = 5;

async function getUserAndDefaultCategories(userId) {
  const { rows } = await pool.query(
    `SELECT * FROM categories
     WHERE (user_id = $1 OR user_id IS NULL) AND is_active = TRUE
     ORDER BY type, sort_order, name_th`,
    [userId]
  );
  return rows;
}

async function getCategoriesByType(userId, type) {
  const { rows } = await pool.query(
    `SELECT * FROM categories
     WHERE (user_id = $1 OR user_id IS NULL) AND type = $2 AND is_active = TRUE
     ORDER BY sort_order, name_th`,
    [userId, type]
  );
  return rows;
}

async function getCategoryById(categoryId) {
  const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1', [categoryId]);
  return rows[0] || null;
}

async function createCategory(userId, { nameTh, nameEn, icon, type }, isPro) {
  // Enforce free tier limit
  if (!isPro) {
    const { rows } = await pool.query(
      'SELECT COUNT(*) FROM categories WHERE user_id = $1 AND is_active = TRUE',
      [userId]
    );
    if (parseInt(rows[0].count) >= FREE_TIER_CUSTOM_CATEGORY_LIMIT) {
      throw new Error(`LIMIT_REACHED:สามารถสร้างได้สูงสุด ${FREE_TIER_CUSTOM_CATEGORY_LIMIT} หมวดหมู่ (อัพเกรดเป็น Awa Pro เพื่อสร้างไม่จำกัด)`);
    }
  }

  const { rows } = await pool.query(
    `INSERT INTO categories (user_id, name_th, name_en, icon, type)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [userId, nameTh, nameEn || nameTh, icon || '📝', type]
  );
  return rows[0];
}

async function getFallbackCategory(type) {
  const { rows } = await pool.query(
    `SELECT * FROM categories WHERE user_id IS NULL AND type = $1 AND name_en = 'Other' LIMIT 1`,
    [type]
  );
  if (rows.length) return rows[0];
  // Fallback to any system category of that type
  const { rows: any } = await pool.query(
    `SELECT * FROM categories WHERE user_id IS NULL AND type = $1 LIMIT 1`,
    [type]
  );
  return any[0] || null;
}

module.exports = {
  getUserAndDefaultCategories,
  getCategoriesByType,
  getCategoryById,
  createCategory,
  getFallbackCategory,
};
