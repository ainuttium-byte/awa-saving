const ExcelJS = require('exceljs');
const pool = require('../config/database');

async function exportToExcel(userId) {
  const { rows } = await pool.query(
    `SELECT t.transaction_date, t.type,
            c.name_th AS category, c.icon,
            t.amount, t.note, t.source, t.created_at
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.user_id = $1
     ORDER BY t.transaction_date DESC, t.created_at DESC`,
    [userId]
  );

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Awa';
  const sheet = workbook.addWorksheet('รายรับรายจ่าย');

  sheet.columns = [
    { header: 'วันที่', key: 'date', width: 14 },
    { header: 'ประเภท', key: 'type', width: 10 },
    { header: 'หมวดหมู่', key: 'category', width: 18 },
    { header: 'จำนวนเงิน (บาท)', key: 'amount', width: 18 },
    { header: 'รายละเอียด', key: 'note', width: 30 },
    { header: 'วิธีบันทึก', key: 'source', width: 12 },
  ];

  // Style header row
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: 'pattern', pattern: 'solid',
    fgColor: { argb: 'FF5C6BC0' },
  };
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  for (const row of rows) {
    sheet.addRow({
      date: row.transaction_date,
      type: row.type === 'expense' ? 'รายจ่าย' : 'รายรับ',
      category: `${row.icon || ''} ${row.category || 'อื่นๆ'}`,
      amount: parseFloat(row.amount),
      note: row.note || '',
      source: row.source === 'slip' ? 'สแกนสลิป' : row.source === 'voice' ? 'เสียง' : 'พิมพ์',
    });
  }

  // Amount column format
  sheet.getColumn('amount').numFmt = '#,##0.00';

  return workbook.xlsx.writeBuffer();
}

module.exports = { exportToExcel };
