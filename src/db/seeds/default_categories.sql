INSERT INTO categories (user_id, name_th, name_en, icon, type, is_default, sort_order) VALUES
(NULL, 'อาหาร',        'Food',          '🍜', 'expense', TRUE,  1),
(NULL, 'เครื่องดื่ม',  'Drinks',        '☕', 'expense', TRUE,  2),
(NULL, 'เดินทาง',      'Travel',        '🚗', 'expense', TRUE,  3),
(NULL, 'ที่พัก',       'Housing',       '🏠', 'expense', TRUE,  4),
(NULL, 'ช้อปปิ้ง',     'Shopping',      '🛍️', 'expense', TRUE,  5),
(NULL, 'สุขภาพ',       'Health',        '💊', 'expense', TRUE,  6),
(NULL, 'บันเทิง',      'Entertainment', '🎬', 'expense', TRUE,  7),
(NULL, 'ค่าน้ำค่าไฟ', 'Utilities',     '💡', 'expense', TRUE,  8),
(NULL, 'การศึกษา',     'Education',     '📚', 'expense', TRUE,  9),
(NULL, 'อื่นๆ',        'Other',         '📝', 'expense', TRUE,  99),
(NULL, 'เงินเดือน',    'Salary',        '💰', 'income',  TRUE,  1),
(NULL, 'รายได้เสริม',  'Extra Income',  '💵', 'income',  TRUE,  2),
(NULL, 'โบนัส',        'Bonus',         '🎁', 'income',  TRUE,  3)
ON CONFLICT DO NOTHING;
