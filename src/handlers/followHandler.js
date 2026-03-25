const { lineClient } = require('../config/line');
const { findOrCreateUser, markUnfollowed } = require('../services/userService');
const logger = require('../utils/logger');

const WELCOME_MESSAGE = `สวัสดีค่ะ! ยินดีต้อนรับสู่ Awa 👋

🤖 Awa คือผู้ช่วยบันทึกรายรับรายจ่ายส่วนตัวของคุณ ง่ายเหมือนแชทกับเพื่อน!

📝 วิธีบันทึก
• พิมพ์ "กาแฟ 50" → บันทึกรายจ่าย
• พิมพ์ "เงินเดือน 25000" → บันทึกรายรับ
• พิมพ์ "เติมน้ำมัน 500" → บันทึกรายจ่าย

📊 คำสั่งที่ใช้ได้
• "สรุป" หรือ "วิเคราะห์" → ดูสรุปรายรับรายจ่าย
• "ประวัติ" → ดูรายการล่าสุด
• "ตั้งงบ" → ตั้งงบประมาณ
• "ช่วยเหลือ" หรือ "help" → ดูคำแนะนำทั้งหมด

✨ ฟีเจอร์ฟรีทั้งหมด ไม่มีค่าใช้จ่าย!

เริ่มเลยสิคะ ลองพิมพ์รายจ่ายแรกของคุณ 😊`;

async function handleFollow(event) {
  const lineUserId = event.source.userId;
  try {
    await findOrCreateUser(lineUserId);
    await lineClient.replyMessage({
      replyToken: event.replyToken,
      messages: [{ type: 'text', text: WELCOME_MESSAGE }],
    });
    logger.info('New user followed', { lineUserId });
  } catch (err) {
    logger.error('Error in followHandler', { err: err.message, lineUserId });
  }
}

async function handleUnfollow(event) {
  const lineUserId = event.source.userId;
  try {
    await markUnfollowed(lineUserId);
    logger.info('User unfollowed', { lineUserId });
  } catch (err) {
    logger.error('Error in unfollowHandler', { err: err.message, lineUserId });
  }
}

module.exports = { handleFollow, handleUnfollow };
