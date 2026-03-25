const Anthropic = require('@anthropic-ai/sdk');

const claude = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-4-6';

module.exports = { claude, MODEL };
