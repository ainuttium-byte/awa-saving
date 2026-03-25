const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน',
  'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม',
  'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.',
  'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.',
  'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

function formatThaiDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const day = d.getDate();
  const month = THAI_MONTHS[d.getMonth()];
  const year = d.getFullYear() + 543; // Buddhist Era
  return `${day} ${month} ${year}`;
}

function formatThaiDateShort(date) {
  const d = date instanceof Date ? date : new Date(date);
  const day = d.getDate();
  const month = THAI_MONTHS_SHORT[d.getMonth()];
  return `${day} ${month}`;
}

function getCurrentMonthRange(billingCycleDay = 1) {
  const now = new Date();
  let startDate, endDate;

  if (billingCycleDay === 1) {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    const day = billingCycleDay;
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), day);
    if (now >= thisMonth) {
      startDate = thisMonth;
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, day - 1);
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, day);
      endDate = new Date(now.getFullYear(), now.getMonth(), day - 1);
    }
  }

  return {
    start: startDate.toISOString().split('T')[0],
    end: endDate.toISOString().split('T')[0],
  };
}

function getCurrentWeekRange() {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    start: monday.toISOString().split('T')[0],
    end: sunday.toISOString().split('T')[0],
  };
}

module.exports = { formatThaiDate, formatThaiDateShort, getCurrentMonthRange, getCurrentWeekRange };
