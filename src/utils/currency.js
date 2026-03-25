function formatBaht(amount) {
  return '฿' + parseFloat(amount).toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

module.exports = { formatBaht };
