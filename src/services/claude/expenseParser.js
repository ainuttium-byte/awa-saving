const { claude, MODEL } = require('../../config/claude');
const logger = require('../../utils/logger');

/**
 * Parse Thai natural language text into a structured expense/income transaction.
 * Returns null if text is not a transaction.
 */
async function parseExpense(text, categories) {
  const categoryList = categories.map(c => ({
    id: c.id,
    name_th: c.name_th,
    name_en: c.name_en,
    type: c.type,
  }));

  const systemPrompt = `คุณคือ Awa ผู้ช่วยบันทึกรายรับรายจ่ายภาษาไทย
งานของคุณคือแปลงข้อความภาษาไทยให้เป็นข้อมูลธุรกรรมการเงิน

หมวดหมู่ที่มีอยู่:
${JSON.stringify(categoryList, null, 2)}

กฎ:
1. ระบุว่าเป็นรายจ่าย (expense) หรือรายรับ (income)
2. ดึงจำนวนเงิน (ตัวเลขหรือตัวเลขไทย)
3. เลือกหมวดหมู่ที่เหมาะสมที่สุดจากรายการที่ให้มา
4. สร้างโน้ตสั้นๆ เป็นภาษาไทย
5. ให้คะแนนความมั่นใจ 0.00–1.00
6. ถ้าข้อความไม่ใช่ธุรกรรมการเงิน ให้ใส่ type: "unknown"

ตอบด้วย JSON เท่านั้น ไม่มีคำอธิบาย:
{
  "type": "expense" | "income" | "unknown",
  "amount": <number>,
  "category_id": <number จากรายการ>,
  "note": "<โน้ตภาษาไทย>",
  "confidence": <0.00-1.00>
}`;

  try {
    const response = await claude.messages.create({
      model: MODEL,
      max_tokens: 256,
      system: systemPrompt,
      messages: [{ role: 'user', content: text }],
    });

    const raw = response.content[0].text.trim();
    // Strip markdown code fences if present
    const jsonStr = raw.replace(/^```json?\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(jsonStr);

    if (parsed.type === 'unknown') return null;
    if (!parsed.amount || parsed.amount <= 0) return null;

    return {
      type: parsed.type,
      amount: parseFloat(parsed.amount),
      categoryId: parsed.category_id,
      note: parsed.note || text,
      confidence: parseFloat(parsed.confidence) || 0.8,
    };
  } catch (err) {
    logger.error('expenseParser error', { err: err.message, text });
    return null;
  }
}

module.exports = { parseExpense };
