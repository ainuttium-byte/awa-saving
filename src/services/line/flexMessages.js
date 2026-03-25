const { formatBaht } = require('../../utils/currency');
const { formatThaiDateShort } = require('../../utils/thaiDate');

/**
 * Build a Flex Message confirming a recorded transaction.
 */
function transactionConfirmFlex(transaction, category) {
  const isExpense = transaction.type === 'expense';
  const amountColor = isExpense ? '#E53935' : '#43A047';
  const amountPrefix = isExpense ? '-' : '+';
  const icon = category?.icon || (isExpense ? '💸' : '💰');
  const categoryName = category?.name_th || 'อื่นๆ';
  const dateLabel = formatThaiDateShort(transaction.transaction_date);

  return {
    type: 'flex',
    altText: `${isExpense ? 'บันทึกรายจ่าย' : 'บันทึกรายรับ'} ${formatBaht(transaction.amount)}`,
    contents: {
      type: 'bubble',
      size: 'kilo',
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          {
            type: 'box',
            layout: 'horizontal',
            contents: [
              {
                type: 'text',
                text: isExpense ? '💸 รายจ่าย' : '💰 รายรับ',
                size: 'xs',
                color: '#888888',
                flex: 1,
              },
              {
                type: 'text',
                text: dateLabel,
                size: 'xs',
                color: '#888888',
                align: 'end',
              },
            ],
          },
          {
            type: 'text',
            text: `${amountPrefix}${formatBaht(transaction.amount)}`,
            size: 'xxl',
            weight: 'bold',
            color: amountColor,
          },
          {
            type: 'text',
            text: `${icon} ${categoryName}${transaction.note ? '  •  ' + transaction.note : ''}`,
            size: 'sm',
            color: '#555555',
            wrap: true,
          },
        ],
      },
      styles: {
        body: { backgroundColor: '#FAFAFA' },
      },
    },
  };
}

/**
 * Build a Flex Message listing recent transactions.
 */
function recentTransactionsFlex(transactions) {
  if (!transactions.length) {
    return { type: 'text', text: 'ยังไม่มีรายการในช่วงนี้ค่ะ ลองพิมพ์รายจ่ายแรกได้เลย 😊' };
  }

  const rows = transactions.slice(0, 10).map(t => ({
    type: 'box',
    layout: 'horizontal',
    contents: [
      {
        type: 'text',
        text: `${t.icon || '📝'} ${t.note || t.name_th || 'รายการ'}`,
        size: 'sm',
        flex: 3,
        wrap: false,
        color: '#333333',
      },
      {
        type: 'text',
        text: `${t.type === 'expense' ? '-' : '+'}${formatBaht(t.amount)}`,
        size: 'sm',
        flex: 2,
        align: 'end',
        color: t.type === 'expense' ? '#E53935' : '#43A047',
        weight: 'bold',
      },
    ],
  }));

  return {
    type: 'flex',
    altText: 'รายการล่าสุด',
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        contents: [{ type: 'text', text: '📋 รายการล่าสุด', weight: 'bold', size: 'md', color: '#FFFFFF' }],
        backgroundColor: '#5C6BC0',
        paddingAll: '16px',
      },
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: rows,
      },
    },
  };
}

module.exports = { transactionConfirmFlex, recentTransactionsFlex };
