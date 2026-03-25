const { lineClient } = require('../../config/line');
const logger = require('../../utils/logger');

async function replyText(replyToken, text) {
  return lineClient.replyMessage({
    replyToken,
    messages: [{ type: 'text', text }],
  });
}

async function replyFlex(replyToken, flexMessage) {
  return lineClient.replyMessage({
    replyToken,
    messages: [flexMessage],
  });
}

async function replyMessages(replyToken, messages) {
  return lineClient.replyMessage({ replyToken, messages });
}

async function pushText(lineUserId, text) {
  try {
    return await lineClient.pushMessage({
      to: lineUserId,
      messages: [{ type: 'text', text }],
    });
  } catch (err) {
    logger.error('pushText failed', { lineUserId, err: err.message });
  }
}

module.exports = { replyText, replyFlex, replyMessages, pushText };
