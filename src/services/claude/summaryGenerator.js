const { claude, MODEL } = require('../../config/claude');
const { formatBaht } = require('../../utils/currency');
const logger = require('../../utils/logger');

/**
 * Generate a warm, human-readable Thai summary from summary data.
 */
async function generateSummaryText(summaryData, periodLabel = 'เดือน') {
  const { totalIncome, totalExpense, net, byCategory, budgets, start, end } = summaryData;

  // Build a concise data string to send to Claude
  const topExpenses = byCategory
    .filter(r => r.type === 'expense')
    .slice(0, 5)
    .map(r => `${r.icon || '📝'} ${r.name_th}: ${formatBaht(r.total)} (${r.count} รายการ)`)
    .join('\n');

  const budgetAlerts = budgets
    .filter(b => parseFloat(b.spent) > parseFloat(b.budget_amount))
    .map(b => `${b.icon || '⚠️'} ${b.name_th}: ใช้ ${formatBaht(b.spent)} / งบ ${formatBaht(b.budget_amount)}`)
    .join('\n');

  const dataText = `ช่วงเวลา: ${start} ถึง ${end}
รายรับรวม: ${formatBaht(totalIncome)}
รายจ่ายรวม: ${formatBaht(totalExpense)}
คงเหลือ: ${formatBaht(net)}

หมวดรายจ่ายสูงสุด:
${topExpenses || 'ไม่มีรายการ'}

${budgetAlerts ? `⚠️ เกินงบประมาณ:\n${budgetAlerts}` : ''}`;

  try {
    const response = await claude.messages.create({
      model: MODEL,
      max_tokens: 600,
      system: `คุณคือ Awa ผู้ช่วยการเงินส่วนตัวที่เป็นมิตรและให้กำลังใจ
เขียนสรุป${periodLabel}การเงินเป็นภาษาไทย แบบอบอุ่น กระชับ ใช้ emoji ประกอบ
ความยาวไม่เกิน 500 ตัวอักษร รูปแบบอ่านง่ายบน LINE
ถ้าค่าใช้จ่ายเยอะมาก ให้กล่าวถึงอย่างอ่อนโยน ไม่ตำหนิ
จบด้วยคำแนะนำหรือกำลังใจสั้นๆ`,
      messages: [{ role: 'user', content: dataText }],
    });

    return response.content[0].text.trim();
  } catch (err) {
    logger.error('summaryGenerator error', { err: err.message });
    // Fallback: plain text summary
    const sign = net >= 0 ? '+' : '';
    return `📊 สรุป${periodLabel}นี้ (${start} – ${end})

💰 รายรับ: ${formatBaht(totalIncome)}
💸 รายจ่าย: ${formatBaht(totalExpense)}
📈 คงเหลือ: ${sign}${formatBaht(net)}

${topExpenses ? `🏆 รายจ่ายสูงสุด:\n${topExpenses}` : ''}${budgetAlerts ? `\n\n⚠️ เกินงบ:\n${budgetAlerts}` : ''}

ขอให้มีวินัยทางการเงินที่ดีนะคะ 😊`;
  }
}

module.exports = { generateSummaryText };
