/**
 * Classify user intent from Thai text using keyword matching.
 * This runs BEFORE Claude API calls to handle commands cheaply.
 */

const INTENT = {
  COMMAND_SUMMARY: 'COMMAND_SUMMARY',
  COMMAND_HISTORY: 'COMMAND_HISTORY',
  COMMAND_BUDGET: 'COMMAND_BUDGET',
  COMMAND_HELP: 'COMMAND_HELP',
  COMMAND_UPGRADE: 'COMMAND_UPGRADE',
  COMMAND_DELETE: 'COMMAND_DELETE',
  COMMAND_EXPORT: 'COMMAND_EXPORT',
  COMMAND_CATEGORY: 'COMMAND_CATEGORY',
  EXPENSE_OR_INCOME: 'EXPENSE_OR_INCOME',
};

const PATTERNS = [
  { intent: INTENT.COMMAND_SUMMARY,  keywords: ['สรุป', 'วิเคราะห์', 'รายงาน', 'สถิติ', 'overview', 'summary'] },
  { intent: INTENT.COMMAND_HISTORY,  keywords: ['ประวัติ', 'รายการ', 'ดูรายการ', 'history', 'รายรับ', 'รายจ่าย', 'ดูข้อมูล'] },
  { intent: INTENT.COMMAND_BUDGET,   keywords: ['ตั้งงบ', 'งบประมาณ', 'budget', 'งบ', 'ตั้งงบประมาณ'] },
  { intent: INTENT.COMMAND_HELP,     keywords: ['ช่วยเหลือ', 'help', 'คำสั่ง', 'วิธีใช้', 'คำแนะนำ', 'menu', 'เมนู'] },
  { intent: INTENT.COMMAND_UPGRADE,  keywords: ['pro', 'สมัคร', 'อัพเกรด', 'upgrade', 'premium', 'หลานโปร', 'awa pro'] },
  { intent: INTENT.COMMAND_DELETE,   keywords: ['ลบ', 'delete', 'ยกเลิก', 'cancel', 'แก้ไข', 'edit'] },
  { intent: INTENT.COMMAND_EXPORT,   keywords: ['export', 'ดาวน์โหลด', 'excel', 'xlsx', 'ส่งออก'] },
  { intent: INTENT.COMMAND_CATEGORY, keywords: ['หมวด', 'category', 'เพิ่มหมวด', 'จัดการหมวด'] },
];

function parseIntent(text) {
  if (!text || typeof text !== 'string') return INTENT.EXPENSE_OR_INCOME;

  const lower = text.toLowerCase().trim();

  for (const { intent, keywords } of PATTERNS) {
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        return intent;
      }
    }
  }

  return INTENT.EXPENSE_OR_INCOME;
}

module.exports = { parseIntent, INTENT };
