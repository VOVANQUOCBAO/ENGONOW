/* EngoNow — central store. Single source of truth so adds/edits reflect everywhere.
   Mutates window.DATA arrays in place + notifies subscribers. */
const D = window.DATA;
const _listeners = new Set();
function subscribe(fn) { _listeners.add(fn); return () => _listeners.delete(fn); }
function emit() { _listeners.forEach(f => f()); }

const TODAY = 'Jun 1';
let invoiceSeq = 2056;
const nextInvoice = () => 'INV-' + (++invoiceSeq);

/* ---- Extra timetable slots (added from Schedule view) ---- */
const scheduleSlots = [];

/* ---- Center settings (admin-editable, backend later) ---- */
const settings = {
  centerName: 'EngoNow Academy',
  tagline: 'Today a LEARNER, tomorrow a LEADER.',
  bankName: 'Vietcombank',
  bankAcct: '0123 4567 8910',
  bankHolder: 'ENGONOW ACADEMY',
  zaloOA: 'EngoNow Academy OA',
  teachers: ['Mr. David Nguyen', 'Ms. Linh Tran', 'Mr. Khoa Le', 'Ms. Hannah Vo', 'Mr. Felix Pham'],
  campuses: ['Phùng Tá Chu', 'Đường số 5', 'Hồ Văn Long'],
};

/* ---- Incoming bank transfers waiting to be reconciled ---- */
const pending = [
  { id: 'tx1', date: 'Jun 1', amount: 6800000, from: 'NGUYEN THI HONG',  note: 'INV-2041', match: 'st1' },
  { id: 'tx2', date: 'Jun 1', amount: 5200000, from: 'PHAM VAN DUNG',    note: 'IELTS HUY',  match: null },
  { id: 'tx3', date: 'May 31', amount: 3400000, from: 'LE THI LAN',       note: 'INV-2043', match: 'st3' },
  { id: 'tx4', date: 'May 31', amount: 4200000, from: 'BUI GIA HAN MEHO', note: 'INV2048',  match: 'st8' },
];

const PALETTE = ['#2F6BFF', '#FF5B52', '#18B8A6', '#FFB020', '#6C5CE7', '#0EA5E9', '#F97316', '#8B5CF6'];

/* ---- 1-on-1 (private) students: flexible schedule, hours logbook ---- */
function hhmm(t) { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); }
function hoursBetween(start, end) { let d = hhmm(end) - hhmm(start); if (d < 0) d += 1440; return Math.round(d / 60 * 100) / 100; }
function fmtH(h) {
  const neg = h < 0; const mins = Math.round(Math.abs(h) * 60);
  const H = Math.floor(mins / 60), M = mins % 60;
  const s = M ? `${H}h${String(M).padStart(2, '0')}` : `${H}h`;
  return (neg ? '−' : '') + s;
}
const OO_BASE = 2; // default planned hours per session
const oneOnes = [
  { id: 'o1', name: 'Phạm Gia Khánh', phone: '0903 111 222', guardian: 'Mr. Phạm (father)', goal: 'IELTS Speaking 7.0', base: 2,
    sessions: [
      { date: 'May 27', start: '18:00', end: '20:30', plannedH: 2.5, actualH: 2.5, status: 'makeup',  note: 'Bù 0h30 + Unit 5 part 2', wk: true },
      { date: 'May 24', start: '18:00', end: '19:30', plannedH: 2,   actualH: 1.5, status: 'partial', note: 'Unit 4 — cue cards', wk: true },
    ] },
  { id: 'o2', name: 'Nguyễn Bảo Hân', phone: '0903 333 444', guardian: 'Mrs. Nguyễn (mother)', goal: 'Grammar foundation', base: 1.5,
    sessions: [
      { date: 'May 28', start: '17:00', end: '18:30', plannedH: 1.5, actualH: 1.5, status: 'done', note: 'Present perfect', wk: true },
    ] },
];
oneOnes.forEach(o => { o.initials = D.initials(o.name); o.color = D.avatarColor(o.name); });

function ooStats(o) {
  const counted = o.sessions.filter(s => s.status !== 'cancelled');
  const totalActual = counted.reduce((a, s) => a + s.actualH, 0);
  const makeup = Math.round((counted.length * o.base - totalActual) * 100) / 100;
  const wk = counted.filter(s => s.wk);
  return {
    sessions: counted.length, totalActual,
    makeup, suggested: Math.round((o.base + makeup) * 100) / 100,
    weekSessions: wk.length, weekHours: wk.reduce((a, s) => a + s.actualH, 0),
  };
}

/* ---- Mutations ---- */
const actions = {
  addStudent(p) {
    const klass = D.classes.find(c => c.id === p.classId);
    const fee = Number(p.fee) || klass.fee;
    const st = {
      id: 'st' + Date.now(),
      name: p.name.trim(),
      classId: p.classId,
      phone: p.phone || '',
      guardian: p.guardian || 'Self',
      status: 'due',
      balance: fee,
      total: fee,
      due: p.due || '—',
      invoice: nextInvoice(),
      history: [],
      initials: D.initials(p.name.trim()),
      color: D.avatarColor(p.name.trim()),
      startDate: p.startDate || TODAY,
      note: p.note || '',
    };
    D.students.push(st);
    emit();
    return st;
  },

  createInvoice(p) {
    const s = D.students.find(x => x.id === p.studentId);
    if (!s) return;
    const amount = Number(p.amount) || 0;
    s.invoice = nextInvoice();
    s.total = amount;
    s.balance = amount;
    s.due = p.due || s.due;
    s.status = 'due';
    s.daysLate = undefined;
    emit();
    return s;
  },

  recordPayment(studentId, amount, method) {
    const s = D.students.find(x => x.id === studentId);
    if (!s) return;
    const amt = Number(amount) || 0;
    s.history = [{ date: TODAY, amount: amt, method: method || 'Cash', invoice: s.invoice }, ...(s.history || [])];
    s.balance = Math.max(0, s.balance - amt);
    if (s.balance === 0) { s.status = 'paid'; s.paidOn = TODAY; s.daysLate = undefined; }
    emit();
    return s;
  },

  reconcile(txId) {
    const tx = pending.find(t => t.id === txId);
    if (!tx || !tx.match) return;
    actions.recordPayment(tx.match, tx.amount, 'Bank transfer');
    const i = pending.indexOf(tx); pending.splice(i, 1);
    emit();
  },
  reconcileTo(txId, studentId) {
    const tx = pending.find(t => t.id === txId);
    if (!tx) return;
    actions.recordPayment(studentId, tx.amount, 'Bank transfer');
    const i = pending.indexOf(tx); pending.splice(i, 1);
    emit();
  },
  dismissTx(txId) {
    const tx = pending.find(t => t.id === txId);
    if (tx) { pending.splice(pending.indexOf(tx), 1); emit(); }
  },

  addClass(p) {
    const id = 'c' + Date.now();
    const days = p.days || [];
    const cl = {
      id, name: p.name.trim(), code: p.code || 'NEW',
      program: p.program || p.name.trim(), fee: Number(p.fee) || 0,
      cycle: p.cycle || 'course', days, start: p.start || '18:00', end: p.end || '19:30',
      schedule: days.join(' · ') + ' — ' + (p.start || '18:00'),
      teacher: p.teacher || settings.teachers[0], room: p.room || 'Room', campus: p.campus || settings.campuses[0],
      zalo: p.zalo || ('EngoNow · ' + p.name.trim()),
      color: PALETTE[D.classes.length % PALETTE.length],
    };
    D.classes.push(cl);
    emit();
    return cl;
  },

  updateSettings(patch) { Object.assign(settings, patch); emit(); },

  addOneOne(p) {
    const o = { id: 'o' + Date.now(), name: p.name.trim(), phone: p.phone || '', guardian: p.guardian || '', goal: p.goal || '', base: Number(p.base) || OO_BASE, sessions: [] };
    o.initials = D.initials(o.name); o.color = D.avatarColor(o.name);
    oneOnes.push(o); emit(); return o;
  },
  logSession(studentId, p) {
    const o = oneOnes.find(x => x.id === studentId); if (!o) return;
    const actualH = p.status === 'cancelled' ? 0 : hoursBetween(p.start, p.end);
    o.sessions.unshift({ date: p.date || TODAY, start: p.start, end: p.end, plannedH: Number(p.plannedH) || o.base, actualH, status: p.status || 'done', note: p.note || '', wk: true });
    emit(); return o;
  },
  addSlot(p) {
    const days = p.days && p.days.length ? p.days : [p.day];
    days.forEach(day => scheduleSlots.push({ id: 's' + Date.now() + day, classId: p.classId || '', name: p.name || '', day, start: p.start || '18:00', end: p.end || '19:30', room: p.room || '' }));
    emit();
  },
  removeSlot(id) { const i = scheduleSlots.findIndex(s => s.id === id); if (i >= 0) { scheduleSlots.splice(i, 1); emit(); } },
};

/* ---- Live derived selectors (recompute on every read) ---- */
const derive = {
  overdue: () => D.students.filter(s => s.status === 'overdue'),
  due: () => D.students.filter(s => s.status === 'due'),
  paid: () => D.students.filter(s => s.status === 'paid'),
  outstanding: () => D.students.reduce((a, s) => a + s.balance, 0),
};

window.STORE = { settings, pending, oneOnes, scheduleSlots, subscribe, emit, TODAY, ...actions, actions };
window.derive = derive;
Object.assign(window, { ooStats, fmtH, hoursBetween });

/* Hook: re-render the subtree whenever the store changes */
function useStore() {
  const [, force] = React.useState(0);
  React.useEffect(() => subscribe(() => force(v => v + 1)), []);
  return window.STORE;
}
window.useStore = useStore;
