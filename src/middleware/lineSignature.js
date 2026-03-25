const line = require('@line/bot-sdk');

function lineSignature(req, res, next) {
  const signature = req.headers['x-line-signature'];
  if (!signature) {
    return res.status(401).json({ error: 'Missing signature' });
  }

  const body = JSON.stringify(req.body);
  const valid = line.validateSignature(body, process.env.LINE_CHANNEL_SECRET, signature);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  next();
}

module.exports = lineSignature;
