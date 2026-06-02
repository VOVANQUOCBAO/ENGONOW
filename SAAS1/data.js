/* EngoNow — mock data. Sets window.DATA. Money in VND. */
(function () {
  const AV = ['#2F6BFF','#FF5B52','#18B8A6','#FFB020','#7A5AE0','#E2557B','#16A34A','#0EA5E9','#F97316','#8B5CF6'];
  const avatarColor = (name) => AV[(name.charCodeAt(0) + (name.charCodeAt(name.length-1)||0)) % AV.length];
  const initials = (name) => {
    const p = name.trim().split(/\s+/);
    return (p[0][0] + (p[p.length-1][0] || '')).toUpperCase();
  };

  const classes = [
    { id: 'c1', name: 'IELTS 6.5 Intensive',    code: 'IELTS-A1', program: 'IELTS 6.5',        fee: 6800000, cycle: 'course', days: ['Mon','Wed','Fri'], start: '18:00', end: '19:30', schedule: 'Mon · Wed · Fri — 18:00', teacher: 'Mr. David Nguyen', room: 'Room 201', campus: 'Phùng Tá Chu', zalo: 'EngoNow · IELTS 6.5 Parents', color: '#2F6BFF' },
    { id: 'c2', name: 'IELTS Foundation 5.0',   code: 'IELTS-F2', program: 'IELTS Foundation', fee: 5200000, cycle: 'course', days: ['Tue','Thu'], start: '18:00', end: '20:00', schedule: 'Tue · Thu — 18:00',       teacher: 'Ms. Linh Tran',    room: 'Room 105', campus: 'Đường số 5',   zalo: 'EngoNow · Foundation 5.0', color: '#18B8A6' },
    { id: 'c3', name: 'IELTS 7.0+ Advanced',    code: 'IELTS-A3', program: 'IELTS 7.0+',       fee: 7400000, cycle: 'course', days: ['Sat','Sun'], start: '09:00', end: '11:00', schedule: 'Sat · Sun — 09:00',      teacher: 'Mr. Khoa Le',      room: 'Room 302', campus: 'Phùng Tá Chu', zalo: 'EngoNow · IELTS 7.0+ Advanced', color: '#6C5CE7' },
    { id: 'c4', name: 'IELTS Junior (12-15)',   code: 'IELTS-J1', program: 'IELTS Junior',     fee: 4200000, cycle: 'month',  days: ['Sat','Sun'], start: '08:00', end: '09:30', schedule: 'Sat · Sun — 08:00',      teacher: 'Ms. Hannah Vo',    room: 'Room 102', campus: 'Hồ Văn Long', zalo: 'EngoNow · Junior Parents', color: '#FFB020' },
    { id: 'c5', name: 'IELTS Speaking Booster', code: 'IELTS-S1', program: 'IELTS Speaking',   fee: 3800000, cycle: 'month',  days: ['Mon','Wed'], start: '19:30', end: '21:00', schedule: 'Mon · Wed — 19:30',      teacher: 'Mr. Felix Pham',   room: 'Room 203', campus: 'Đường số 5',   zalo: 'EngoNow · Speaking Booster', color: '#FF5B52' },
  ];

  // payments history entries: {date, amount, method, invoice}
  const S = (name, klass, phone, statusInfo, history, guardian) => ({
    name, classId: klass, phone, guardian,
    ...statusInfo, history,
    initials: initials(name), color: avatarColor(name),
  });

  // statusInfo: { status:'paid'|'due'|'overdue', balance, total, due (date string), invoice }
  const students = [
    S('Nguyễn Minh Anh','c1','0901 234 567',{status:'overdue',balance:6800000,total:6800000,due:'May 20',daysLate:12,invoice:'INV-2041'},
      [], 'Mrs. Hồng (mother)'),
    S('Trần Gia Bảo','c1','0902 345 678',{status:'paid',balance:0,total:6800000,due:'—',invoice:'INV-2042',paidOn:'May 18'},
      [{date:'May 18', amount:6800000, method:'Bank transfer', invoice:'INV-2042'}], 'Mr. Tuấn (father)'),
    S('Lê Thảo Vy','c1','0903 456 789',{status:'due',balance:3400000,total:6800000,due:'Jun 5',invoice:'INV-2043'},
      [{date:'Apr 30', amount:3400000, method:'Cash', invoice:'INV-2043a'}], 'Mrs. Lan (mother)'),
    S('Phạm Quốc Huy','c2','0904 567 890',{status:'overdue',balance:5200000,total:5200000,due:'May 25',daysLate:7,invoice:'INV-2044'},
      [], 'Mr. Dũng (father)'),
    S('Đỗ Khánh Linh','c2','0905 678 901',{status:'paid',balance:0,total:5200000,due:'—',invoice:'INV-2045',paidOn:'May 22'},
      [{date:'May 22', amount:5200000, method:'Zalo Pay', invoice:'INV-2045'}], 'Mrs. Mai (mother)'),
    S('Vũ Đức Tâm','c3','0906 789 012',{status:'due',balance:7400000,total:7400000,due:'Jun 3',invoice:'INV-2046'},
      [], 'Self'),
    S('Hoàng Bảo Ngọc','c3','0907 890 123',{status:'paid',balance:0,total:7400000,due:'—',invoice:'INV-2047',paidOn:'May 15'},
      [{date:'May 15', amount:7400000, method:'Bank transfer', invoice:'INV-2047'}], 'Self'),
    S('Bùi Gia Hân','c4','0908 901 234',{status:'overdue',balance:4200000,total:4200000,due:'May 28',daysLate:4,invoice:'INV-2048'},
      [{date:'Apr 28', amount:3200000, method:'Cash', invoice:'INV-2031'}], 'Mrs. Thu (mother)'),
    S('Ngô Phương Thảo','c4','0909 012 345',{status:'paid',balance:0,total:4200000,due:'—',invoice:'INV-2049',paidOn:'May 26'},
      [{date:'May 26', amount:4200000, method:'Zalo Pay', invoice:'INV-2049'}], 'Mr. Sơn (father)'),
    S('Đặng Tuấn Kiệt','c5','0910 123 456',{status:'due',balance:3800000,total:3800000,due:'Jun 6',invoice:'INV-2050'},
      [{date:'Apr 6', amount:3800000, method:'Bank transfer', invoice:'INV-2018'}], 'Mrs. Yến (mother)'),
    S('Lý Nhã Uyên','c5','0911 234 567',{status:'paid',balance:0,total:3800000,due:'—',invoice:'INV-2051',paidOn:'May 30'},
      [{date:'May 30', amount:3800000, method:'Cash', invoice:'INV-2051'}], 'Self'),
    S('Trương Minh Khôi','c1','0912 345 678',{status:'overdue',balance:3400000,total:6800000,due:'May 22',daysLate:10,invoice:'INV-2052'},
      [{date:'Apr 22', amount:3400000, method:'Bank transfer', invoice:'INV-2052a'}], 'Mr. Hải (father)'),
    S('Cao Yến Nhi','c2','0913 456 789',{status:'due',balance:5200000,total:5200000,due:'Jun 4',invoice:'INV-2053'},
      [], 'Mrs. Hương (mother)'),
    S('Phan Anh Dũng','c3','0914 567 890',{status:'paid',balance:0,total:7400000,due:'—',invoice:'INV-2054',paidOn:'May 12'},
      [{date:'May 12', amount:7400000, method:'Zalo Pay', invoice:'INV-2054'}], 'Self'),
    S('Mai Thúy Hiền','c4','0915 678 901',{status:'overdue',balance:4200000,total:4200000,due:'May 27',daysLate:5,invoice:'INV-2055'},
      [], 'Mrs. Nga (mother)'),
    S('Võ Hoàng Long','c5','0916 789 012',{status:'paid',balance:0,total:3800000,due:'—',invoice:'INV-2056',paidOn:'May 29'},
      [{date:'May 29', amount:3800000, method:'Bank transfer', invoice:'INV-2056'}], 'Mr. Phúc (father)'),
  ].map((s, i) => ({ id: 'st' + (i + 1), ...s }));

  // Monthly revenue (last 6 months), in millions VND
  const revenueTrend = [
    { m: 'Dec', collected: 182, expected: 205 },
    { m: 'Jan', collected: 168, expected: 190 },
    { m: 'Feb', collected: 142, expected: 165 },
    { m: 'Mar', collected: 214, expected: 232 },
    { m: 'Apr', collected: 226, expected: 248 },
    { m: 'May', collected: 198, expected: 251 },
  ];

  const programMix = [
    { label: 'IELTS 7.0+',        value: 38, color: '#6C5CE7' },
    { label: 'IELTS 6.5',         value: 64, color: '#2F6BFF' },
    { label: 'Foundation 5.0',    value: 51, color: '#18B8A6' },
    { label: 'Junior & Speaking', value: 45, color: '#FFB020' },
  ];

  const fmt = (n) => n.toLocaleString('en-US');
  const fmtVnd = (n) => n.toLocaleString('en-US') + '₫';
  const fmtShort = (n) => (n >= 1000000 ? (n/1000000).toFixed(n%1000000?1:0)+'M' : (n/1000).toFixed(0)+'k');

  /* Distinct hue per campus so repeated campus labels are tellable apart */
  const CAMPUS_PALETTE = ['#2F6BFF', '#18B8A6', '#F97316', '#8B5CF6', '#E2557B', '#0EA5E9'];
  const _campusKeys = [];
  const campusColor = (name) => {
    if (!name) return '#929CB8';
    let i = _campusKeys.indexOf(name);
    if (i === -1) { _campusKeys.push(name); i = _campusKeys.length - 1; }
    return CAMPUS_PALETTE[i % CAMPUS_PALETTE.length];
  };

  /* Payment-method identity: color + short label */
  const methodMeta = (m) => {
    const k = (m || '').toLowerCase();
    if (k.includes('cash'))  return { color: '#14A05A', bg: '#E6F6ED', label: 'Tiền mặt' };
    if (k.includes('zalo'))  return { color: '#0068FF', bg: '#E4EFFF', label: 'Zalo Pay' };
    if (k.includes('bank') || k.includes('transfer')) return { color: '#8B5CF6', bg: '#F0EAFE', label: 'Chuyển khoản' };
    return { color: '#5A6685', bg: '#EFF2F8', label: m || '—' };
  };

  window.DATA = { students, classes, revenueTrend, programMix, fmt, fmtVnd, fmtShort, avatarColor, initials, campusColor, methodMeta };
  Object.assign(window, { fmt, fmtVnd, fmtShort, campusColor, methodMeta });
})();
