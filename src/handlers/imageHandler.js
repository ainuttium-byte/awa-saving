const { lineClient } = require('../config/line');
const { findOrCreateUser, requirePro } = require('../services/userService');
const { extractSlipData } = require('../services/claude/slipOcr');
const { getUserAndDefaultCategories, getFallbackCategory } = require('../services/categoryService');
const { createTransaction } = require('../services/transactionService');
const { transactionConfirmFlex } = require('../services/line/flexMessages');
const { replyText, replyFlex } = require('../services/line/replyBuilder');
const logger = require('../utils/logger');

async function handleImage(event) {
  const replyToken = event.replyToken;
  const lineUserId = event.source.userId;

  const user = await findOrCreateUser(lineUserId);
  const canPro = await requirePro(user.id, replyToken);
  if (!canPro) return;

  try {
    await replyText(replyToken, '📸 กำลังอ่านสลิปค่ะ...');

    // Download image from LINE
    const stream = await lineClient.getMessageContent(event.message.id);
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    const base64 = buffer.toString('base64');

    const slipData = await extractSlipData(base64, 'image/jpeg');

    if (!slipData.is_slip || !slipData.amount) {
      return lineClient.pushMessage({
        to: lineUserId,
        messages: [{ type: 'text', text: 'ไม่สามารถอ่านสลิปได้ค่ะ 🙏\nลองส่งรูปที่ชัดขึ้น หรือพิมพ์ยอดเองได้เลย' }],
      });
    }

    const categories = await getUserAndDefaultCategories(user.id);
    const fallback = await getFallbackCategory('expense');

    const transaction = await createTransaction(user.id, {
      categoryId: fallback?.id,
      type: 'expense',
      amount: slipData.amount,
      note: slipData.to_name ? `โอนให้ ${slipData.to_name}` : 'จากสลิปโอนเงิน',
      originalText: `[slip] ${slipData.reference || ''}`,
      source: 'slip',
      aiConfidence: slipData.confidence,
    });

    const flex = transactionConfirmFlex(transaction, fallback);
    await lineClient.pushMessage({ to: lineUserId, messages: [flex] });
  } catch (err) {
    logger.error('imageHandler error', { err: err.message, lineUserId });
    await lineClient.pushMessage({
      to: lineUserId,
      messages: [{ type: 'text', text: 'เกิดข้อผิดพลาดในการอ่านสลิปค่ะ กรุณาลองใหม่ 🙏' }],
    });
  }
}

module.exports = { handleImage };
