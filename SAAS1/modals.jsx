/* EngoNow — modal dialogs: Add student / New invoice / Add class / Record payment / Post to Zalo */
const { useState: useMState } = React;
const _D = window.DATA;
const RELATIONS = ['mother', 'father', 'guardian', 'self'];

/* primary/ghost button helpers */
function PrimaryBtn({ children, onClick, disabled, color }) {
  return <button className="btn primary" onClick={onClick} disabled={disabled} style={{ background: disabled ? 'var(--line)' : (color || 'var(--accent)'), boxShadow: disabled ? 'none' : undefined, opacity: disabled ? .7 : 1 }}>{children}</button>;
}
function GhostBtn({ children, onClick }) { return <button className="btn ghost" onClick={onClick}>{children}</button>; }

/* ============ ADD STUDENT ============ */
function AddStudentModal({ onClose }) {
  const [f, setF] = useMState({ name: '', classId: _D.classes[0].id, phone: '', guardian: '', relation: 'mother', fee: '', startDate: STORE.TODAY, due: 'Jun 15', sibling: '', note: '' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const klass = _D.classes.find(c => c.id === f.classId);
  const valid = f.name.trim() && f.phone.trim();
  const save = () => {
    STORE.addStudent({ name: f.name, classId: f.classId, phone: f.phone, guardian: f.guardian ? `${f.guardian} (${f.relation})` : 'Self', fee: f.fee, startDate: f.startDate, due: f.due, note: f.note });
    window.toast(`Đã lưu ${f.name.trim()} vào hệ thống`);
    onClose();
  };
  return (
    <Modal title="Thêm học sinh mới" sub="Admin nhập thông tin & lưu vào hệ thống" icon={Icons.Students} onClose={onClose} width={560}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={save} disabled={!valid}><Icons.Check size={16} /> Lưu vào hệ thống</PrimaryBtn></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ gridColumn: 'span 2' }}><Field label="Họ và tên học sinh" required><TextField value={f.name} onChange={v => set('name', v)} placeholder="Nguyễn Minh Anh" /></Field></div>
        <Field label="Lớp" required><SelectField value={f.classId} onChange={v => set('classId', v)} options={_D.classes.map(c => ({ value: c.id, label: c.name }))} /></Field>
        <Field label="Học phí" hint="mặc định theo lớp"><MoneyField value={f.fee} onChange={v => set('fee', v)} placeholder={fmt(klass.fee)} /></Field>
        <Field label="Số Zalo / điện thoại phụ huynh" required><TextField value={f.phone} onChange={v => set('phone', v)} placeholder="0901 234 567" /></Field>
        <Field label="Hạn thanh toán" required><TextField value={f.due} onChange={v => set('due', v)} placeholder="Jun 15" /></Field>
        <Field label="Ngày bắt đầu học"><TextField value={f.startDate} onChange={v => set('startDate', v)} placeholder="Jun 1" /></Field>
        <Field label="Tên người giám hộ"><TextField value={f.guardian} onChange={v => set('guardian', v)} placeholder="Mrs. Hồng" /></Field>
        <Field label="Quan hệ"><SelectField value={f.relation} onChange={v => set('relation', v)} options={RELATIONS} /></Field>
        <div style={{ gridColumn: 'span 2' }}><Field label="Ghi chú" hint="anh/chị em ruột để giảm giá, dị ứng, v.v."><TextArea value={f.note} onChange={v => set('note', v)} rows={2} placeholder="VD: em ruột của Trần Gia Bảo — giảm 10%" /></Field></div>
      </div>
      <div style={{ display: 'flex', gap: 9, marginTop: 16, padding: '11px 13px', borderRadius: 11, background: 'var(--accent-soft)', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
        <Icons.Students size={17} style={{ color: 'var(--accent)', flex: 'none', marginTop: 1 }} />
        Hồ sơ học sinh với học phí <b style={{ margin: '0 3px' }}>{fmtVnd(Number(f.fee) || klass.fee)}</b> và hạn <b style={{ margin: '0 3px' }}>{f.due}</b> sẽ được lưu vào hệ thống.
      </div>
    </Modal>
  );
}

/* ============ NEW INVOICE ============ */
function NewInvoiceModal({ onClose, studentId }) {
  const first = studentId || _D.students[0].id;
  const [f, setF] = useMState(() => { const s = _D.students.find(x => x.id === first); const c = classById(s.classId); return { studentId: first, amount: String(s.balance || c.fee), due: 'Jun 15', method: 'Bank transfer' }; });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const s = _D.students.find(x => x.id === f.studentId);
  const c = classById(s.classId);
  const onStudent = (id) => { const st = _D.students.find(x => x.id === id); set('studentId', id); set('amount', String(st.balance || classById(st.classId).fee)); };
  const valid = Number(f.amount) > 0;
  const save = (send) => {
    STORE.createInvoice({ studentId: f.studentId, amount: f.amount, due: f.due });
    window.toast(send ? `Đã gửi hóa đơn tới Zalo của ${s.guardian.split('(')[0].trim()}` : `Đã tạo hóa đơn cho ${s.name}`);
    onClose();
  };
  return (
    <Modal title="Tạo hóa đơn" sub="Phát hành hóa đơn học phí mới" icon={Icons.Invoice} onClose={onClose} width={520}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><button className="btn" onClick={() => save(false)} disabled={!valid} style={{ border: '1px solid var(--line)', color: 'var(--ink-2)' }}>Lưu nháp</button><PrimaryBtn onClick={() => save(true)} disabled={!valid} color="var(--zalo)"><Icons.Zalo size={16} /> Tạo & gửi Zalo</PrimaryBtn></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ gridColumn: 'span 2' }}><Field label="Học sinh" required><SelectField value={f.studentId} onChange={onStudent} options={_D.students.map(x => ({ value: x.id, label: `${x.name} — ${classById(x.classId).name}` }))} /></Field></div>
        <Field label="Số tiền" required><MoneyField value={f.amount} onChange={v => set('amount', v)} /></Field>
        <Field label="Hạn thanh toán"><TextField value={f.due} onChange={v => set('due', v)} placeholder="Jun 15" /></Field>
        <Field label="Phương thức mong đợi"><SelectField value={f.method} onChange={v => set('method', v)} options={['Bank transfer', 'Cash', 'Zalo Pay']} /></Field>
        <Field label="Mã hóa đơn" hint="tự sinh"><div style={{ ...inputStyle, display: 'flex', alignItems: 'center', color: 'var(--accent)', fontWeight: 700, background: 'var(--surface-2)' }}>INV-2057</div></Field>
      </div>
      <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px dashed var(--line)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 8 }}>Nội dung chuyển khoản (để tự đối soát)</div>
        <div className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>INV-2057 {s.name.toUpperCase()}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 4 }}>{STORE.settings.bankName} · {STORE.settings.bankAcct} · {STORE.settings.bankHolder}</div>
      </div>
    </Modal>
  );
}

/* ============ ADD CLASS ============ */
const WDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function AddClassModal({ onClose }) {
  const [f, setF] = useMState({ name: '', code: '', program: '', fee: '', cycle: 'course', days: ['Mon', 'Wed'], start: '18:00', end: '19:30', room: '', campus: STORE.settings.campuses[0], teacher: STORE.settings.teachers[0], zalo: '' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const toggleDay = (d) => setF(p => ({ ...p, days: p.days.includes(d) ? p.days.filter(x => x !== d) : [...p.days, d] }));
  const valid = f.name.trim() && f.days.length;
  const save = () => { STORE.addClass(f); window.toast(`Đã thêm lớp ${f.name.trim()}`); onClose(); };
  return (
    <Modal title="Thêm lớp" sub="Tạo lớp học mới & nhóm Zalo" icon={Icons.Classes} onClose={onClose} width={560}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={save} disabled={!valid}><Icons.Check size={16} /> Lưu lớp</PrimaryBtn></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ gridColumn: 'span 2' }}><Field label="Tên lớp" required><TextField value={f.name} onChange={v => set('name', v)} placeholder="IELTS 6.5 Intensive" /></Field></div>
        <Field label="Mã lớp"><TextField value={f.code} onChange={v => set('code', v)} placeholder="IELTS-A1" /></Field>
        <Field label="Mục tiêu / chương trình"><TextField value={f.program} onChange={v => set('program', v)} placeholder="IELTS 6.5" /></Field>
        <Field label="Học phí"><MoneyField value={f.fee} onChange={v => set('fee', v)} placeholder="6800000" /></Field>
        <Field label="Chu kỳ"><SelectField value={f.cycle} onChange={v => set('cycle', v)} options={[{ value: 'course', label: 'Theo khóa' }, { value: 'month', label: 'Theo tháng' }]} /></Field>
        <div style={{ gridColumn: 'span 2' }}>
          <Field label="Ngày học" required>
            <div style={{ display: 'flex', gap: 7 }}>
              {WDAYS.map(d => { const on = f.days.includes(d); return (
                <button key={d} onClick={() => toggleDay(d)} style={{ flex: 1, padding: '9px 0', borderRadius: 9, border: `1.5px solid ${on ? 'var(--accent)' : 'var(--line)'}`, background: on ? 'var(--accent-soft)' : 'var(--surface)', color: on ? 'var(--accent)' : 'var(--ink-2)', fontSize: 12.5, fontWeight: 700 }}>{d}</button>
              ); })}
            </div>
          </Field>
        </div>
        <Field label="Giờ bắt đầu"><TextField value={f.start} onChange={v => set('start', v)} placeholder="18:00" /></Field>
        <Field label="Giờ kết thúc"><TextField value={f.end} onChange={v => set('end', v)} placeholder="19:30" /></Field>
        <Field label="Phòng"><TextField value={f.room} onChange={v => set('room', v)} placeholder="Room 201" /></Field>
        <Field label="Cơ sở"><SelectField value={f.campus} onChange={v => set('campus', v)} options={STORE.settings.campuses} /></Field>
        <Field label="Giáo viên"><SelectField value={f.teacher} onChange={v => set('teacher', v)} options={STORE.settings.teachers} /></Field>
        <Field label="Tên nhóm Zalo" hint="tùy chọn"><TextField value={f.zalo} onChange={v => set('zalo', v)} placeholder="EngoNow · IELTS 6.5" /></Field>
      </div>
    </Modal>
  );
}

/* ============ RECORD PAYMENT ============ */
function RecordPaymentModal({ onClose, studentId }) {
  const s = _D.students.find(x => x.id === studentId);
  const [amount, setAmount] = useMState(String(s.balance));
  const [method, setMethod] = useMState('Cash');
  const valid = Number(amount) > 0;
  const save = () => { STORE.recordPayment(studentId, amount, method); window.toast(`Đã ghi nhận ${fmtVnd(Number(amount))} cho ${s.name}`); onClose(); };
  return (
    <Modal title="Ghi nhận thanh toán" sub={`${s.name} · ${classById(s.classId).name}`} icon={Icons.Money} onClose={onClose} width={440}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={save} disabled={!valid} color="var(--paid)"><Icons.Check size={16} /> Xác nhận đã thu</PrimaryBtn></>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 11, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
          <span style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 600 }}>Số dư còn lại</span>
          <span className="tnum" style={{ fontSize: 15, fontWeight: 800, color: 'var(--overdue)' }}>{fmtVnd(s.balance)}</span>
        </div>
        <Field label="Số tiền nhận" required><MoneyField value={amount} onChange={setAmount} /></Field>
        <Field label="Phương thức"><SelectField value={method} onChange={setMethod} options={['Cash', 'Bank transfer', 'Zalo Pay']} /></Field>
      </div>
    </Modal>
  );
}

/* ============ POST TO ZALO (teacher / admin) ============ */
function PostZaloModal({ onClose, classId }) {
  const c = classById(classId || _D.classes[0].id);
  const members = _D.students.filter(s => s.classId === c.id).length;
  const [text, setText] = useMState(`📢 ${c.name}\nChào cả lớp! Buổi học tiếp theo: ${c.schedule}.\nCác em nhớ mang đầy đủ tài liệu nhé. Hẹn gặp! 🌟`);
  const post = () => { window.toast(`Đã đăng vào ${c.zalo}`); onClose(); };
  return (
    <Modal title="Đăng vào nhóm Zalo" sub={c.zalo} icon={Icons.Zalo} onClose={onClose} width={480}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={post} color="var(--zalo)"><Icons.Send size={16} /> Đăng ngay</PrimaryBtn></>}>
      <Field label="Nội dung"><TextArea value={text} onChange={setText} rows={5} /></Field>
      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.4px', margin: '16px 0 8px' }}>Xem trước</div>
      <div style={{ background: '#EAF2FF', border: '1px solid #D6E4FF', borderRadius: '4px 16px 16px 16px', padding: '13px 15px', fontSize: 13, lineHeight: 1.6, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>{text}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 10, fontSize: 11.5, color: 'var(--ink-3)' }}>
        <Icons.Zalo size={14} /> Gửi tới 1 giáo viên + {members} phụ huynh
      </div>
    </Modal>
  );
}

/* ============ ADD 1-1 STUDENT ============ */
function AddOneOneModal({ onClose }) {
  const [f, setF] = useMState({ name: '', phone: '', goal: '', guardian: '', relation: 'mother', base: '2' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.phone.trim();
  const save = () => {
    STORE.addOneOne({ name: f.name, phone: f.phone, goal: f.goal, guardian: f.guardian ? `${f.guardian} (${f.relation})` : '', base: f.base });
    window.toast(`Đã thêm học sinh 1-1: ${f.name.trim()}`);
    onClose();
  };
  return (
    <Modal title="Thêm học sinh 1-1" sub="Lớp kèm riêng — lịch tự do, tính theo giờ thực học" icon={Icons.User} onClose={onClose} width={520}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={save} disabled={!valid}><Icons.Check size={16} /> Lưu học sinh</PrimaryBtn></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ gridColumn: 'span 2' }}><Field label="Họ và tên học sinh" required><TextField value={f.name} onChange={v => set('name', v)} placeholder="Phạm Gia Khánh" /></Field></div>
        <Field label="Mục tiêu / trình độ"><TextField value={f.goal} onChange={v => set('goal', v)} placeholder="IELTS Speaking 7.0" /></Field>
        <Field label="Thời lượng mặc định / buổi" hint="giờ"><TextField value={f.base} onChange={v => set('base', v.replace(/[^\d.]/g, ''))} placeholder="2" /></Field>
        <Field label="Số Zalo / điện thoại phụ huynh" required><TextField value={f.phone} onChange={v => set('phone', v)} placeholder="0901 234 567" /></Field>
        <Field label="Người giám hộ"><TextField value={f.guardian} onChange={v => set('guardian', v)} placeholder="Mr. Phạm" /></Field>
        <div style={{ gridColumn: 'span 2' }}><Field label="Quan hệ"><SelectField value={f.relation} onChange={v => set('relation', v)} options={RELATIONS} /></Field></div>
      </div>
      <div style={{ display: 'flex', gap: 9, marginTop: 16, padding: '11px 13px', borderRadius: 11, background: 'var(--accent-soft)', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
        <Icons.Clock size={17} style={{ color: 'var(--accent)', flex: 'none', marginTop: 1 }} />
        Lịch học hai bên tự deal. Mỗi buổi bạn ghi nhận giờ thực học — hệ thống tự tính giờ cần bù.
      </div>
    </Modal>
  );
}

/* ============ LOG 1-1 SESSION ============ */
const OO_STATUS_OPTS = [
  { value: 'done', label: 'Hoàn thành' },
  { value: 'partial', label: 'Học thiếu' },
  { value: 'makeup', label: 'Buổi bù' },
  { value: 'cancelled', label: 'Nghỉ' },
];
function LogSessionModal({ onClose, studentId }) {
  const o = STORE.oneOnes.find(x => x.id === studentId);
  const stat = ooStats(o);
  const [f, setF] = useMState({ date: STORE.TODAY, start: '18:00', end: fmtEnd('18:00', stat.suggested), plannedH: String(stat.suggested), status: 'done', note: '' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const cancelled = f.status === 'cancelled';
  const actualH = cancelled ? 0 : hoursBetween(f.start, f.end);
  const diff = Math.round((Number(f.plannedH) - actualH) * 100) / 100;
  const valid = f.date.trim() && (cancelled || (f.start && f.end));
  const save = () => {
    STORE.logSession(studentId, { date: f.date, start: f.start, end: f.end, plannedH: f.plannedH, status: f.status, note: f.note });
    window.toast(cancelled ? 'Đã ghi nhận buổi nghỉ' : `Đã ghi nhận ${fmtH(actualH)} cho ${o.name}`);
    onClose();
  };
  return (
    <Modal title="Ghi nhận buổi học" sub={`${o.name} · gợi ý buổi này ${fmtH(stat.suggested)}`} icon={Icons.Clock} onClose={onClose} width={500}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={save} disabled={!valid} color="var(--paid)"><Icons.Check size={16} /> Lưu buổi học</PrimaryBtn></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Ngày học" required><TextField value={f.date} onChange={v => set('date', v)} placeholder="Jun 1" /></Field>
        <Field label="Trạng thái"><SelectField value={f.status} onChange={v => set('status', v)} options={OO_STATUS_OPTS} /></Field>
        {!cancelled && <>
          <Field label="Giờ bắt đầu" required><TextField value={f.start} onChange={v => set('start', v)} placeholder="18:00" /></Field>
          <Field label="Giờ kết thúc" required><TextField value={f.end} onChange={v => set('end', v)} placeholder="19:30" /></Field>
        </>}
        <div style={{ gridColumn: 'span 2' }}><Field label="Nội dung buổi học" hint="tùy chọn"><TextArea value={f.note} onChange={v => set('note', v)} rows={2} placeholder="VD: Unit 5 — speaking part 2" /></Field></div>
      </div>
      {!cancelled && (
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <div style={{ flex: 1, padding: '12px 14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--line)', textAlign: 'center' }}>
            <div style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>Thực học</div>
            <div className="tnum" style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>{fmtH(actualH)}</div>
          </div>
          <div style={{ flex: 1, padding: '12px 14px', borderRadius: 12, background: diff > 0.001 ? 'var(--overdue-bg)' : diff < -0.001 ? 'var(--paid-bg)' : 'var(--surface-2)', border: '1px solid var(--line)', textAlign: 'center' }}>
            <div style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>So với dự kiến {fmtH(Number(f.plannedH))}</div>
            <div className="tnum" style={{ fontSize: 22, fontWeight: 800, marginTop: 2, color: diff > 0.001 ? 'var(--overdue)' : diff < -0.001 ? 'var(--paid)' : 'var(--ink)' }}>{diff > 0.001 ? `thiếu ${fmtH(diff)}` : diff < -0.001 ? `dư ${fmtH(-diff)}` : 'đủ giờ'}</div>
          </div>
        </div>
      )}
    </Modal>
  );
}
function fmtEnd(start, hrs) {
  const [h, m] = start.split(':').map(Number);
  let total = h * 60 + m + Math.round(hrs * 60);
  total = ((total % 1440) + 1440) % 1440;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

/* ============ ADD SCHEDULE SLOT ============ */
const SLOT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOT_DAY_VI = { Mon: 'T2', Tue: 'T3', Wed: 'T4', Thu: 'T5', Fri: 'T6', Sat: 'T7', Sun: 'CN' };
function AddSlotModal({ onClose }) {
  const [f, setF] = useMState({ classId: _D.classes[0].id, days: ['Mon'], start: '18:00', end: '19:30', room: _D.classes[0].room });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const toggleDay = (d) => setF(p => ({ ...p, days: p.days.includes(d) ? p.days.filter(x => x !== d) : [...p.days, d] }));
  const onClass = (id) => { const c = classById(id); set('classId', id); set('room', c.room); };
  const c = classById(f.classId);
  const valid = f.days.length && f.start && f.end;
  const save = () => {
    STORE.addSlot({ classId: f.classId, days: f.days, start: f.start, end: f.end, room: f.room });
    window.toast(`Đã thêm ${f.days.length} buổi cho ${c.name} vào lịch`);
    onClose();
  };
  return (
    <Modal title="Thêm lịch học" sub="Thêm buổi học vào thời khóa biểu tuần" icon={Icons.Calendar} onClose={onClose} width={500}
      footer={<><GhostBtn onClick={onClose}>Hủy</GhostBtn><PrimaryBtn onClick={save} disabled={!valid}><Icons.Check size={16} /> Thêm vào lịch</PrimaryBtn></>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Lớp" required><SelectField value={f.classId} onChange={onClass} options={_D.classes.map(c => ({ value: c.id, label: c.name }))} /></Field>
        <Field label="Ngày học" required>
          <div style={{ display: 'flex', gap: 6 }}>
            {SLOT_DAYS.map(d => { const on = f.days.includes(d); return (
              <button key={d} onClick={() => toggleDay(d)} style={{ flex: 1, padding: '10px 0', borderRadius: 9, border: `1.5px solid ${on ? 'var(--accent)' : 'var(--line)'}`, background: on ? 'var(--accent-soft)' : 'var(--surface)', color: on ? 'var(--accent)' : 'var(--ink-2)', fontSize: 12.5, fontWeight: 700 }}>{SLOT_DAY_VI[d]}</button>
            ); })}
          </div>
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Giờ bắt đầu" required><TextField value={f.start} onChange={v => set('start', v)} placeholder="18:00" /></Field>
          <Field label="Giờ kết thúc" required><TextField value={f.end} onChange={v => set('end', v)} placeholder="19:30" /></Field>
        </div>
        <Field label="Phòng"><TextField value={f.room} onChange={v => set('room', v)} placeholder="Room 201" /></Field>
      </div>
    </Modal>
  );
}

/* ============ MODAL HOST ============ */
function ModalHost({ modal, onClose }) {
  if (!modal) return null;
  const P = { onClose, ...(modal.props || {}) };
  switch (modal.type) {
    case 'addStudent': return <AddStudentModal {...P} />;
    case 'newInvoice': return <NewInvoiceModal {...P} />;
    case 'addClass': return <AddClassModal {...P} />;
    case 'recordPayment': return <RecordPaymentModal {...P} />;
    case 'postZalo': return <PostZaloModal {...P} />;
    case 'addOneOne': return <AddOneOneModal {...P} />;
    case 'logSession': return <LogSessionModal {...P} />;
    case 'addSlot': return <AddSlotModal {...P} />;
    default: return null;
  }
}

Object.assign(window, { ModalHost });
