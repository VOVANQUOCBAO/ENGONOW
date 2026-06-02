/* EngoNow — main views: Dashboard, Students, StudentDetail */
const { useState } = React;
const { students: STUDENTS, classes: CLASSES, revenueTrend: REV, programMix: MIX } = window.DATA;
const classById = (id) => CLASSES.find(c => c.id === id);

const collectedThisMonth = 198000000;
const expectedThisMonth = 251000000;

/* ============ DASHBOARD ============ */
function Dashboard({ onOpenStudent, goto }) {
  useStore();
  const rate = Math.round(collectedThisMonth / expectedThisMonth * 100);
  const overdueList = derive.overdue(), dueList = derive.due(), paidList = derive.paid();
  const totalOutstanding = derive.outstanding();
  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <StatCard icon={Icons.Money}  label="Collected · May" value={fmtShort(collectedThisMonth)} sub="of 251M expected" accent="#14A05A" trend={{ up: true, v: '8%' }} />
        <StatCard icon={Icons.Clock}  label="Outstanding"     value={fmtShort(totalOutstanding)} sub={`${overdueList.length + dueList.length} students owing`} accent="#E08600" />
        <StatCard icon={Icons.Warn}   label="Overdue"         value={overdueList.length} sub="need reminders today" accent="#E23B43" />
        <StatCard icon={Icons.Trend}  label="Collection rate" value={rate + '%'} sub="this month" accent="#2F6BFF" trend={{ up: true, v: '3%' }} />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Revenue trend</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-3)' }}>Collected vs expected · last 6 months (M₫)</p>
            </div>
            <Segmented options={['6M', '12M', 'YTD']} value="6M" onChange={() => {}} />
          </div>
          <RevenueChart data={REV} />
        </div>
        <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Active students</h3>
          <p style={{ margin: '4px 0 16px', fontSize: 13, color: 'var(--ink-3)' }}>By IELTS target band</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Donut data={MIX} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11, flex: 1 }}>
              {MIX.map(m => (
                <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 3, background: m.color, flex: 'none' }}></i>
                  <span style={{ fontSize: 13, color: 'var(--ink-2)', flex: 1, fontWeight: 500 }}>{m.label}</span>
                  <span className="tnum" style={{ fontSize: 13, fontWeight: 700 }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Needs attention + recent payments */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--overdue-bg)', color: 'var(--overdue)', display: 'grid', placeItems: 'center' }}><Icons.Warn size={17} /></span>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Needs attention</h3>
            </div>
            <button className="btn primary sm" onClick={() => goto('collections')} style={{ background: 'var(--zalo)' }}>
              <Icons.Sparkle size={15} /> Remind all
            </button>
          </div>
          <div>
            {overdueList.slice(0, 4).map((s, i) => (
              <div key={s.id} onClick={() => onOpenStudent(s.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 20px', borderBottom: i < 3 ? '1px solid var(--line-2)' : 'none', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <Avatar name={s.name} color={s.color} initials={s.initials} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{classById(s.classId).name}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--overdue)' }}>{fmtVnd(s.balance)}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{s.daysLate} days late</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Recent payments</h3>
          </div>
          <div>
            {paidList.slice(0, 4).map((s, i) => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 20px', borderBottom: i < 3 ? '1px solid var(--line-2)' : 'none' }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--paid-bg)', color: 'var(--paid)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Check size={18} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{s.history[0]?.method || 'Payment'} · {s.paidOn}</div>
                </div>
                <div className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--paid)' }}>+{fmtShort(s.total)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ STUDENTS ============ */
function Students({ onOpenStudent, goto }) {
  useStore();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [klass, setKlass] = useState('all');

  const filtered = STUDENTS.filter(s => {
    if (status !== 'all' && s.status !== status) return false;
    if (klass !== 'all' && s.classId !== klass) return false;
    if (q && !s.name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: STUDENTS.length,
    overdue: derive.overdue().length,
    due: derive.due().length,
    paid: derive.paid().length,
  };

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <Segmented value={status} onChange={setStatus} options={[
          { value: 'all', label: 'All', count: counts.all },
          { value: 'overdue', label: 'Overdue', count: counts.overdue },
          { value: 'due', label: 'Due soon', count: counts.due },
          { value: 'paid', label: 'Paid', count: counts.paid },
        ]} />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select value={klass} onChange={e => setKlass(e.target.value)} className="focusable" style={{ height: 40, border: '1px solid var(--line)', borderRadius: 10, padding: '0 12px', fontSize: 13.5, fontWeight: 500, color: 'var(--ink-2)', background: 'var(--surface)' }}>
            <option value="all">All classes</option>
            {CLASSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <SearchInput value={q} onChange={setQ} placeholder="Search students…" />
          <button className="btn primary" onClick={() => window.UI.open('addStudent')} style={{ flex: 'none' }}><Icons.Plus size={17} /> Thêm học sinh</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--line)' }}>
              {['Student', 'Class · Program', 'Total fee', 'Balance', 'Status', 'Due', ''].map((h, i) => (
                <th key={i} style={{ textAlign: i >= 2 && i <= 3 ? 'right' : 'left', padding: '12px 18px', fontSize: 12, fontWeight: 700, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.4px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => {
              const c = classById(s.classId);
              return (
                <tr key={s.id} onClick={() => onOpenStudent(s.id)} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--line-2)' : 'none', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar name={s.name} color={s.color} initials={s.initials} size={36} />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{s.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '13px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 11px 5px 9px', borderRadius: 999, background: c.color + '14', maxWidth: '100%' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, flex: 'none' }}></span>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: c.color, whiteSpace: 'nowrap' }}>{c.program}</span>
                    </span>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 4, paddingLeft: 2 }}>{c.code}</div>
                  </td>
                  <td className="tnum" style={{ padding: '13px 18px', textAlign: 'right', fontSize: 13.5, color: 'var(--ink-2)' }}>{fmtVnd(s.total)}</td>
                  <td className="tnum" style={{ padding: '13px 18px', textAlign: 'right', fontSize: 14, fontWeight: 700, color: s.balance ? 'var(--ink)' : 'var(--ink-3)' }}>{s.balance ? fmtVnd(s.balance) : '—'}</td>
                  <td style={{ padding: '13px 18px' }}><StatusBadge status={s.status} late={s.daysLate} /></td>
                  <td style={{ padding: '13px 18px', fontSize: 13, color: 'var(--ink-2)' }}>{s.due}</td>
                  <td style={{ padding: '13px 18px', textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                    {s.status !== 'paid'
                      ? <button className="btn sm" onClick={() => goto('collections')} style={{ background: 'var(--zalo)', color: '#fff' }}><Icons.Zalo size={15} /> Remind</button>
                      : <button className="btn ghost sm" onClick={() => onOpenStudent(s.id)}><Icons.ChevR size={15} /></button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 50, textAlign: 'center', color: 'var(--ink-3)', fontSize: 14 }}>No students match these filters.</div>}
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard, Students, classById, STUDENTS, CLASSES, REV, MIX, collectedThisMonth, expectedThisMonth });
