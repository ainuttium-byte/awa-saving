const { parseIntent, INTENT } = require('../utils/intentParser');
const { findOrCreateUser, isProUser, requirePro } = require('../services/userService');
const { parseExpense } = require('../services/claude/expenseParser');
const { getUserAndDefaultCategories, getCategoryById, getFallbackCategory } = require('../services/categoryService');
const { createTransaction, getRecentTransactions } = require('../services/transactionService');
const { getSummary } = require('../services/summaryService');
const { generateSummaryText } = require('../services/claude/summaryGenerator');
const { checkBudgetAlert } = require('../services/budgetService');
const { setBudgetFromText } = require('../services/budgetService');
const { transactionConfirmFlex, recentTransactionsFlex } = require('../services/line/flexMessages');
const { replyText, replyFlex, replyMessages } = require('../services/line/replyBuilder');
const { updatePattern } = require('../services/claude/patternLearner');
const { exportToExcel } = require('../services/exportService');
const logger = require('../utils/logger');

const HELP_TEXT = `📖 วิธีใช้ Awa

📝 บันทึกรายจ่าย/รายรับ
• พิมพ์ตามปกติ เช่น "กาแฟ 50", "ค่าอาหาร 120"
• "เงินเดือน 25000", "รับเงิน 500"

📊 ดูข้อมูล
• "สรุป" → สรุปรายรับรายจ่ายเดือนนี้
• "สรุปสัปดาห์" → สรุปสัปดาห์นี้
• "ประวัติ" → รายการล่าสุด

💰 งบประมาณ
• "ตั้งงบ อาหาร 3000" → ตั้งงบหมวดอาหาร 3,000 บาท/เดือน

⚙️ อื่นๆ
• "ช่วยเหลือ" → ดูคู่มือนี้
• "สมัคร pro" → ดูฟีเจอร์ Awa Pro

✨ Awa Pro (฿365/ปี)
• สแกนสลิปโอนเงิน
• สั่งด้วยเสียง
• ส่งออก Excel
• รายงานอัตโนมัติรายเดือน`;

const UPGRADE_TEXT = `✨ Awa Pro — เพิ่มพลังให้การจัดการเงิน!

💎 ฟีเจอร์ Awa Pro:
📸 สแกนสลิปโอนเงิน → บันทึกอัตโนมัติ
🎤 ส่งเสียงพูด → บันทึกได้เลย
📊 ส่งออก Excel ทุกรายการ
📅 ตั้งวันเริ่มรอบบิลเอง
📬 รายงานสรุปส่งให้ทุกเดือน
🧠 AI จำรูปแบบการใช้จ่ายของคุณ

💰 ราคา ฿365/ปี (วันละบาทเท่านั้น!)

👉 ติดต่อสมัคร: [กรุณาติดต่อแอดมิน]`;

async function handleText(event) {
  const replyToken = event.replyToken;
  const lineUserId = event.source.userId;
  const text = event.message.text?.trim();

  if (!text) return;

  let user;
  try {
    user = await findOrCreateUser(lineUserId);
  } catch (err) {
    logger.error('findOrCreateUser failed', { err: err.message });
    return;
  }

  const intent = parseIntent(text);
  const isPro = await isProUser(user.id);

  try {
    switch (intent) {
      case INTENT.COMMAND_HELP:
        return replyText(replyToken, HELP_TEXT);

      case INTENT.COMMAND_UPGRADE:
        return replyText(replyToken, UPGRADE_TEXT);

      case INTENT.COMMAND_HISTORY: {
        const transactions = await getRecentTransactions(user.id, 10);
        const flex = recentTransactionsFlex(transactions);
        return replyFlex(replyToken, flex);
      }

      case INTENT.COMMAND_SUMMARY: {
        const isWeekly = text.includes('สัปดาห์') || text.includes('week');
        const billingDay = isPro ? user.billing_cycle_day : 1;
        const summary = await getSummary(user.id, isWeekly ? 'weekly' : 'monthly', billingDay);
        const summaryText = await generateSummaryText(summary, isWeekly ? 'สัปดาห์' : 'เดือน');
        return replyText(replyToken, summaryText);
      }

      case INTENT.COMMAND_BUDGET: {
        const result = await setBudgetFromText(user.id, text);
        return replyText(replyToken, result.message);
      }

      case INTENT.COMMAND_EXPORT: {
        const canPro = await requirePro(user.id, replyToken);
        if (!canPro) return;
        const buffer = await exportToExcel(user.id);
        // Send as file — push a text message as fallback (LINE file API requires push)
        return replyText(replyToken, 'กำลังเตรียมไฟล์ Excel ค่ะ... (ฟีเจอร์นี้จะส่งไฟล์ให้เร็วๆ นี้)');
      }

      case INTENT.COMMAND_DELETE:
        return replyText(replyToken, 'หากต้องการลบรายการ กรุณาพิมพ์ "ลบ [หมายเลขรายการ]" ค่ะ\nดูหมายเลขรายการได้จาก "ประวัติ"');

      case INTENT.EXPENSE_OR_INCOME:
      default: {
        const categories = await getUserAndDefaultCategories(user.id);
        const parsed = await parseExpense(text, categories);

        if (!parsed) {
          return replyText(replyToken, 'ไม่เข้าใจรายการนี้ค่ะ 🤔\n\nลองพิมพ์ใหม่ เช่น:\n• "กาแฟ 50"\n• "ค่าอาหาร 120"\n• "เงินเดือน 25000"\n\nพิมพ์ "ช่วยเหลือ" เพื่อดูวิธีใช้');
        }

        // Validate category exists for this user
        let category = categories.find(c => c.id === parsed.categoryId);
        if (!category) {
          category = await getFallbackCategory(parsed.type);
          parsed.categoryId = category?.id;
        }

        const transaction = await createTransaction(user.id, {
          categoryId: parsed.categoryId,
          type: parsed.type,
          amount: parsed.amount,
          note: parsed.note,
          originalText: text,
          source: 'text',
          aiConfidence: parsed.confidence,
        });

        // Update AI patterns for Pro users
        if (isPro) {
          updatePattern(user.id, text, parsed.categoryId).catch(() => {});
        }

        // Check budget alerts
        if (parsed.type === 'expense' && parsed.categoryId) {
          checkBudgetAlert(user.id, parsed.categoryId, replyToken).catch(() => {});
        }

        const flex = transactionConfirmFlex(transaction, category);
        return replyFlex(replyToken, flex);
      }
    }
  } catch (err) {
    logger.error('textHandler error', { err: err.message, lineUserId, text });
    return replyText(replyToken, 'เกิดข้อผิดพลาดค่ะ กรุณาลองใหม่อีกครั้ง 🙏');
  }
}

module.exports = { handleText };
