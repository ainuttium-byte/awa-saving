const { handleText } = require('./textHandler');
const { handleImage } = require('./imageHandler');
const { handleAudio } = require('./audioHandler');
const logger = require('../utils/logger');

async function handleMessage(event) {
  switch (event.message.type) {
    case 'text':
      return handleText(event);
    case 'image':
      return handleImage(event);
    case 'audio':
      return handleAudio(event);
    default:
      logger.debug('Unsupported message type', { type: event.message.type });
  }
}

module.exports = { handleMessage };
