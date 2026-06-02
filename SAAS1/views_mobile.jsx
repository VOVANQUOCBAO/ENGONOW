/* EngoNow — Parent mobile app (iOS frame) + Teacher roster */
const { useState } = React;

/* Fake QR matrix (deterministic) */
function QRCode({ size = 150, seed = 7 }) {
  const n = 21;
  let x = seed * 9973;
  const rnd = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 8) & 1; };
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const finder = (rr, cc) => rr < 7 && cc < 7;
    const inFinder = finder(r, c) || finder(r, n - 1 - c) || finder(n - 1 - r, c);
    let on;
    if (inFinder) {
      const lr = Math.min(r, n - 1 - r), lc = Math.min(c, n - 1 - c < 7 ? n - 1 - c : c);
      const rr = r < 7 ? r : n - 1 - r, ccc = c < 7 ? c : n - 1 - c;
      on = (rr === 0 || rr === 6 || ccc === 0 || ccc === 6 || (rr >= 2 && rr <= 4 && ccc >= 2 && ccc <= 4));
    } else on = rnd();
    if (on) cells.push(<rect key={r + '-' + c} x={c} y={r} width={1.02} height={1.02} fill="#16235A" />);
  }
  return <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} style={{ borderRadius: 8 }}>{cells}</svg>;
}

function ParentApp() {
  useStore();
  const child = STUDENTS.find(s => s.id === 'st1'); // overdue example
  const c = classById(child.classId);
  const [paid, setPaid] = useState(false);
  const [tab, setTab] = useState('pay');

  const tabs = [
    { id: 'pay', label: 'Học phí', icon: Icons.Money },
    { id: 'schedule', label: 'Lịch học', icon: Icons.Calendar },
  ];

  return (
    <IOSDevice title="EngoNow">
      <div style={{ background: 'var(--bg)', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* header */}
        <div style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-deep))', padding: '14px 18px 22px', color: '#fff', flex: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(255,255,255,.2)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 15 }}>E</span>
            <span style={{ fontWeight: 700, fontSize: 15 }}>{STORE.settings.centerName}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar name={child.name} color="rgba(255,255,255,.25)" initials={child.initials} size={44} />
            <div>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{child.name}</div>
              <div style={{ fontSize: 12.5, opacity: .85 }}>{c.name}</div>
            </div>
          </div>
        </div>

        {/* scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', marginTop: -14 }}>
          {tab === 'pay' ? <ParentPay child={child} c={c} paid={paid} setPaid={setPaid} /> : <ParentSchedule c={c} />}
        </div>

        {/* bottom tab bar */}
        <div style={{ flex: 'none', display: 'flex', borderTop: '1px solid var(--line)', background: 'var(--surface)', padding: '8px 0 26px' }}>          {tabs.map(t => {
            const on = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, border: 'none', background: 'transparent', color: on ? 'var(--accent)' : 'var(--ink-3)', fontWeight: on ? 700 : 600, fontSize: 11 }}>
                <t.icon size={21} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>
    </IOSDevice>
  );
}

/* ---- Parent: Pay tab ---- */
function ParentPay({ child, c, paid, setPaid }) {
  const histStatic = [{ t: 'IELTS 6.5 · installment 1', d: 'Apr 22', a: 3400000 }, { t: 'Registration fee', d: 'Apr 10', a: 500000 }];
  const hist = [...(child.history || []).map(h => ({ t: h.method, d: h.date, a: h.amount })), ...histStatic];
  return (
    <>
      {!paid ? (
        <div className="card" style={{ padding: 18, borderRadius: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontSize: 13.5, fontWeight: 700 }}>Tuition due</span>
            <StatusBadge status={child.status} late={child.daysLate} />
          </div>
          <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
            <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Amount to pay</div>
            <div className="tnum" style={{ fontSize: 34, fontWeight: 800, color: child.balance ? 'var(--overdue)' : 'var(--paid)', marginTop: 4 }}>{fmtVnd(child.balance)}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 4 }}>Due {child.due} · {child.invoice}</div>
          </div>
          <div style={{ background: 'var(--surface-2)', borderRadius: 14, padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, border: '1px solid var(--line)' }}>
            <QRCode size={148} />
            <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Scan with your banking app</div>
            <div style={{ width: '100%', borderTop: '1px dashed var(--line)', paddingTop: 11, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <PayRow k="Bank" v={STORE.settings.bankName} />
              <PayRow k="Account" v={STORE.settings.bankAcct} />
              <PayRow k="Name" v={STORE.settings.bankHolder} />
              <PayRow k="Note" v={child.invoice} accent />
            </div>
          </div>
          <button className="btn primary" style={{ width: '100%', marginTop: 14, padding: 14 }} onClick={() => setPaid(true)}>
            <Icons.Check size={17} /> I've completed the transfer
          </button>
        </div>
      ) : (
        <div className="card" style={{ padding: 26, borderRadius: 18, textAlign: 'center', animation: 'viewIn .3s' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--paid-bg)', color: 'var(--paid)', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}><Icons.Check size={34} stroke={2.5} /></div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Payment received!</div>
          <p style={{ fontSize: 13, color: 'var(--ink-2)', margin: '8px 0 0', lineHeight: 1.5 }}>Thank you. We've confirmed {fmtVnd(child.balance)} for {child.name}. A receipt was sent to your Zalo.</p>
          <button className="btn ghost" style={{ width: '100%', marginTop: 18 }} onClick={() => window.toast('Đã tải biên lai')}><Icons.Download size={15} /> Tải biên lai</button>
        </div>
      )}

      {/* history */}
      <div style={{ marginTop: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 10, paddingLeft: 4 }}>Lịch sử thanh toán</div>
        <div className="card" style={{ padding: 0, borderRadius: 16, overflow: 'hidden' }}>
          {hist.map((h, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '13px 15px', borderBottom: i < hist.length - 1 ? '1px solid var(--line-2)' : 'none' }}>
              <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--paid-bg)', color: 'var(--paid)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Check size={16} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.t}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{h.d}</div>
              </div>
              <span className="tnum" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--paid)' }}>{fmtVnd(h.a)}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---- Parent: Schedule tab ---- */
const PDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PDAY_VI = { Mon: 'Thứ 2', Tue: 'Thứ 3', Wed: 'Thứ 4', Thu: 'Thứ 5', Fri: 'Thứ 6', Sat: 'Thứ 7', Sun: 'Chủ nhật' };
function ParentSchedule({ c }) {
  const todayIdx = 1; // Tuesday
  const sorted = [...c.days].sort((a, b) => PDAYS.indexOf(a) - PDAYS.indexOf(b));
  const next = sorted.find(d => PDAYS.indexOf(d) >= todayIdx) || sorted[0];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* next session */}
      <div className="card" style={{ padding: 18, borderRadius: 18, background: 'linear-gradient(135deg, var(--accent-soft), var(--surface))' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '.4px' }}>Buổi học tiếp theo</div>
        <div style={{ fontSize: 20, fontWeight: 800, marginTop: 6 }}>{PDAY_VI[next]}</div>
        <div className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}>{c.start}–{c.end}</div>
        <div style={{ display: 'flex', gap: 14, marginTop: 12, fontSize: 12.5, color: 'var(--ink-2)', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Building size={14} style={{ color: 'var(--ink-3)' }} /> {c.room}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.User size={14} style={{ color: 'var(--ink-3)' }} /> {c.teacher}</span>
        </div>
      </div>

      {/* weekly sessions */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 10, paddingLeft: 4 }}>Lịch học hằng tuần</div>
        <div className="card" style={{ padding: 0, borderRadius: 16, overflow: 'hidden' }}>
          {sorted.map((d, i) => (
            <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '14px 15px', borderBottom: i < sorted.length - 1 ? '1px solid var(--line-2)' : 'none', background: d === next ? 'var(--accent-soft)' : 'transparent' }}>
              <span style={{ width: 38, height: 38, borderRadius: 11, background: c.color + '1A', color: c.color, display: 'grid', placeItems: 'center', flex: 'none', fontWeight: 800, fontSize: 12 }}>{d}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{PDAY_VI[d]}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{c.name}</div>
              </div>
              <div className="tnum" style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)' }}>{c.start}</div>
            </div>
          ))}
        </div>
      </div>

      {/* zalo note */}
      <div style={{ display: 'flex', gap: 10, padding: '13px 15px', borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--line)', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
        <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--zalo)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Zalo size={16} /></span>
        Nhắc lịch tự động được gửi vào nhóm Zalo <b style={{ margin: '0 3px' }}>{c.zalo}</b> mỗi tối hôm trước.
      </div>
    </div>
  );
}
function PayRow({ k, v, accent }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
      <span style={{ color: 'var(--ink-3)' }}>{k}</span>
      <span className="tnum" style={{ fontWeight: 700, color: accent ? 'var(--accent)' : 'var(--ink)' }}>{v}</span>
    </div>
  );
}

/* ============ TEACHER ROSTER (no money, no attendance) ============ */
function TeacherRoster({ onOpenStudent }) {
  useStore();
  const [classId, setClassId] = useState(CLASSES[0].id);
  const c = classById(classId);
  const roster = STUDENTS.filter(s => s.classId === classId);
  const meta = [
    { label: 'Class', value: c.name },
    { label: 'Target band', value: c.program },
    { label: 'Students', value: roster.length },
    { label: 'Schedule', value: c.schedule },
    { label: 'Room', value: c.room },
  ];
  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
        {CLASSES.map(cl => (
          <button key={cl.id} onClick={() => setClassId(cl.id)} className="focusable" style={{ padding: '9px 15px', borderRadius: 10, border: `1.5px solid ${classId === cl.id ? 'var(--accent)' : 'var(--line)'}`, background: classId === cl.id ? 'var(--accent-soft)' : 'var(--surface)', color: classId === cl.id ? 'var(--accent)' : 'var(--ink-2)', fontSize: 13, fontWeight: 600 }}>{cl.name}</button>
        ))}
      </div>
      <div className="card" style={{ padding: 18, display: 'flex', gap: 18, alignItems: 'center', background: 'linear-gradient(120deg, var(--accent-soft), var(--surface))' }}>
        <div style={{ display: 'flex', gap: 26, alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
          {meta.map(m => (
            <div key={m.label}><div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>{m.label}</div><div className="tnum" style={{ fontSize: 16, fontWeight: 700 }}>{m.value}</div></div>
          ))}
        </div>
        <button className="btn zalo" style={{ flex: 'none' }} onClick={() => window.UI.open('postZalo', { classId })}><Icons.Zalo size={16} /> Đăng nhóm lớp</button>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 18px', background: 'var(--surface-2)', borderBottom: '1px solid var(--line)', fontSize: 12, fontWeight: 700, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.4px' }}>
          <span style={{ flex: 1 }}>Student</span>
          <span style={{ width: 200 }}>Parent</span>
          <span style={{ width: 150, textAlign: 'right' }}>Contact</span>
        </div>
        {roster.map((s, i) => (
          <div key={s.id} onClick={() => onOpenStudent(s.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '12px 18px', borderBottom: i < roster.length - 1 ? '1px solid var(--line-2)' : 'none', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <Avatar name={s.name} color={s.color} initials={s.initials} size={36} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{s.phone}</div>
            </div>
            <div style={{ width: 200, fontSize: 13, color: 'var(--ink-2)', fontWeight: 500 }}>{s.guardian}</div>
            <div style={{ width: 150, display: 'flex', justifyContent: 'flex-end', gap: 7 }} onClick={e => e.stopPropagation()}>
              <button className="btn sm ghost"><Icons.Phone size={14} /></button>
              <button className="btn sm" style={{ background: 'var(--zalo)', color: '#fff' }}><Icons.Zalo size={15} /> Zalo</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============ TEACHER STUDENT DETAIL (contact only — no fees) ============ */
function TeacherStudentDetail({ studentId, onBack }) {
  const s = STUDENTS.find(x => x.id === studentId);
  const c = classById(s.classId);
  const rows = [
    { icon: Icons.Classes, label: 'Lớp', value: c.name },
    { icon: Icons.Calendar, label: 'Lịch học', value: c.schedule },
    { icon: Icons.Clock, label: 'Giờ', value: `${c.start}–${c.end}` },
    { icon: Icons.Building, label: 'Phòng · cơ sở', value: `${c.room} · ${c.campus}` },
    { icon: Icons.User, label: 'Phụ huynh', value: s.guardian },
    { icon: Icons.Phone, label: 'Số điện thoại / Zalo', value: s.phone },
  ];
  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 720 }}>
      <button onClick={onBack} className="btn ghost sm" style={{ alignSelf: 'flex-start', border: 'none', padding: '6px 10px 6px 6px', color: 'var(--ink-2)' }}><Icons.ChevL size={17} /> Quay lại lớp</button>
      <div className="card" style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <Avatar name={s.name} color={s.color} initials={s.initials} size={62} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{s.name}</h2>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 6 }}>{c.name} · {c.program}</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn ghost"><Icons.Phone size={16} /> Gọi</button>
          <button className="btn zalo"><Icons.Zalo size={16} /> Nhắn Zalo phụ huynh</button>
        </div>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)' }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Thông tin liên hệ & lớp học</h3></div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '14px 20px', borderBottom: i < rows.length - 1 ? '1px solid var(--line-2)' : 'none' }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--surface-2)', color: 'var(--ink-3)', display: 'grid', placeItems: 'center', flex: 'none', border: '1px solid var(--line)' }}><r.icon size={16} /></span>
            <span style={{ flex: 1, fontSize: 13, color: 'var(--ink-3)', fontWeight: 600 }}>{r.label}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{r.value}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 9, padding: '13px 16px', borderRadius: 12, background: 'var(--accent-soft)', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
        <Icons.Warn size={17} style={{ color: 'var(--accent)', flex: 'none', marginTop: 1 }} />
        Thông tin học phí & hóa đơn chỉ hiển thị cho kế toán/quản lý — giáo viên không xem khoản tiền.
      </div>
    </div>
  );
}

/* ============ TEACHER CLASSES (no fees) ============ */
function TeacherClasses() {
  useStore();
  return (
    <div className="view-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
      {CLASSES.map(c => {
        const roster = STUDENTS.filter(s => s.classId === c.id);
        const col = c.color;
        return (
          <div key={c.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', gap: 13 }}>
                <span style={{ width: 46, height: 46, borderRadius: 13, background: col + '1A', color: col, display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Classes size={22} /></span>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 2 }}>{c.code} · Target {c.program}</div>
                </div>
              </div>
              <span className="badge" style={{ background: col + '14', color: col }}>{roster.length} students</span>
            </div>
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--ink-2)', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Calendar size={15} style={{ color: 'var(--ink-3)' }} /> {c.schedule}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Clock size={15} style={{ color: 'var(--ink-3)' }} /> {c.start}–{c.end}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Building size={15} style={{ color: 'var(--ink-3)' }} /> {c.room}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
                <span style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--zalo)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Zalo size={16} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.zalo}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>You + {roster.length} parents</div>
                </div>
                <button className="btn sm ghost" onClick={() => window.UI.open('postZalo', { classId: c.id })}><Icons.Send size={14} /> Post</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

Object.assign(window, { ParentApp, TeacherRoster, TeacherClasses, TeacherStudentDetail, QRCode });
