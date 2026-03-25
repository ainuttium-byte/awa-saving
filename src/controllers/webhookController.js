const { handleMessage } = require('../handlers/messageHandler');
const { handleFollow, handleUnfollow } = require('../handlers/followHandler');
const logger = require('../utils/logger');

async function handle(req, res) {
  // Always respond 200 immediately so LINE doesn't retry
  res.status(200).json({ status: 'ok' });

  const events = req.body.events || [];
  for (const event of events) {
    try {
      switch (event.type) {
        case 'message':
          await handleMessage(event);
          break;
        case 'follow':
          await handleFollow(event);
          break;
        case 'unfollow':
          await handleUnfollow(event);
          break;
        default:
          logger.debug('Unhandled event type', { type: event.type });
      }
    } catch (err) {
      logger.error('Event handling error', { type: event.type, err: err.message });
    }
  }
}

module.exports = { handle };
