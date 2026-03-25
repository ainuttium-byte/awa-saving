const { claude, MODEL } = require('../../config/claude');
const logger = require('../../utils/logger');

/**
 * Extract transaction data from a bank transfer slip image.
 * @param {string} base64Image - base64-encoded image data
 * @param {string} mediaType - e.g. 'image/jpeg'
 */
async function extractSlipData(base64Image, mediaType = 'image/jpeg') {
  try {
    const response = await claude.messages.create({
      model: MODEL,
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64Image },
            },
            {
              type: 'text',
              text: `วิเคราะห์รูปสลิปโอนเงินนี้ ตอบด้วย JSON เท่านั้น:
{
  "is_slip": true | false,
  "amount": <number หรือ null>,
  "from_bank": "<ชื่อธนาคารผู้โอน หรือ null>",
  "to_bank": "<ชื่อธนาคารผู้รับ หรือ null>",
  "to_name": "<ชื่อผู้รับ หรือ null>",
  "reference": "<รหัสอ้างอิง หรือ null>",
  "datetime": "<ISO string หรือ null>",
  "confidence": <0.00-1.00>
}`,
            },
          ],
        },
      ],
    });

    const raw = response.content[0].text.trim();
    const jsonStr = raw.replace(/^```json?\s*/i, '').replace(/```\s*$/, '').trim();
    return JSON.parse(jsonStr);
  } catch (err) {
    logger.error('slipOcr error', { err: err.message });
    return { is_slip: false, confidence: 0 };
  }
}

module.exports = { extractSlipData };
