const { lineClient } = require('../config/line');
const { findOrCreateUser, requirePro } = require('../services/userService');
const { replyText } = require('../services/line/replyBuilder');
const { handleText } = require('./textHandler');
const logger = require('../utils/logger');

async function handleAudio(event) {
  const replyToken = event.replyToken;
  const lineUserId = event.source.userId;

  const user = await findOrCreateUser(lineUserId);
  const canPro = await requirePro(user.id, replyToken);
  if (!canPro) return;

  // Note: LINE audio is m4a format.
  // Full voice transcription requires a speech-to-text service (e.g. OpenAI Whisper).
  // For now, we reply with a message to type the expense manually.
  // TODO: Integrate Whisper API when available.
  try {
    await replyText(replyToken,
      '🎤 ได้ยินเสียงของคุณแล้วค่ะ!\n\n' +
      'ฟีเจอร์สั่งด้วยเสียงอยู่ระหว่างพัฒนา กรุณาพิมพ์รายการแทนได้เลยค่ะ 🙏\n\n' +
      'เช่น "กาแฟ 50" หรือ "ค่าอาหาร 120"'
    );
  } catch (err) {
    logger.error('audioHandler error', { err: err.message });
  }
}

module.exports = { handleAudio };
