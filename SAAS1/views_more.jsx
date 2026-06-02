/* EngoNow — Reports + Classes views */
const { useState } = React;

/* ============ REPORTS ============ */
function Reports() {
  useStore();
  const [period, setPeriod] = useState('6M');
  const rate = Math.round(collectedThisMonth / expectedThisMonth * 100);
  const overdueList = derive.overdue(), dueList = derive.due(), totalOutstanding = derive.outstanding();

  // aging buckets
  const aging = [
    { label: '1–7 days', value: dueList.length, amount: dueList.reduce((a, s) => a + s.balance, 0), color: 'var(--due)' },
    { label: '8–14 days', value: overdueList.filter(s => s.daysLate <= 14 && s.daysLate >= 8).length, amount: overdueList.filter(s => s.daysLate <= 14 && s.daysLate >= 8).reduce((a, s) => a + s.balance, 0), color: '#F97316' },
    { label: '15+ days', value: overdueList.filter(s => s.daysLate > 14).length || 1, amount: 6800000, color: 'var(--overdue)' },
  ];
  const campusRev = [
    { label: 'Phùng Tá Chu', value: 112, color: '#2F6BFF' },
    { label: 'Đường số 5', value: 64, color: '#18B8A6' },
    { label: 'Hồ Văn Long', value: 22, color: '#FFB020' },
  ];
  const maxCampus = Math.max(...campusRev.map(c => c.value));

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Segmented value={period} onChange={setPeriod} options={['1M', '6M', '12M', 'YTD']} />
        <button className="btn ghost"><Icons.Download size={16} /> Export report</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700 }}>Revenue trend</h3>
          <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--ink-3)' }}>Collected vs expected (M₫)</p>
          <RevenueChart data={REV} height={220} />
        </div>
        <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, alignSelf: 'flex-start' }}>Collection rate</h3>
          <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
            <Ring value={rate} size={170} thickness={16} />
            <div style={{ position: 'absolute', textAlign: 'center' }}>
              <div className="tnum" style={{ fontSize: 38, fontWeight: 800 }}>{rate}%</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>collected in May</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 22 }}>
            <Mini label="Collected" value={fmtShort(collectedThisMonth)} color="var(--paid)" />
            <Mini label="Outstanding" value={fmtShort(totalOutstanding)} color="var(--overdue)" />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Revenue by campus */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 700 }}>Revenue by campus (M₫)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {campusRev.map(c => (
              <div key={c.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 7 }}>
                  <span style={{ fontWeight: 600, color: 'var(--ink-2)' }}>{c.label}</span>
                  <span className="tnum" style={{ fontWeight: 700 }}>{c.value}M</span>
                </div>
                <div style={{ height: 10, background: 'var(--line-2)', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ width: `${c.value / maxCampus * 100}%`, height: '100%', background: c.color, borderRadius: 6, transition: 'width .5s' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aging */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 700 }}>Outstanding by age</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {aging.map(a => (
              <div key={a.label} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '11px 14px', background: 'var(--surface-2)', borderRadius: 12 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: a.color, flex: 'none' }}></span>
                <span style={{ fontSize: 13.5, fontWeight: 600, flex: 1 }}>{a.label}</span>
                <span style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{a.value} students</span>
                <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: a.color, minWidth: 86, textAlign: 'right' }}>{fmtVnd(a.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
function Mini({ label, value, color }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="tnum" style={{ fontSize: 18, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>{label}</div>
    </div>
  );
}

/* ============ CLASSES ============ */
function Classes({ goto }) {
  useStore();
  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn primary" onClick={() => window.UI.open('addClass')}><Icons.Plus size={17} /> Thêm lớp</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
      {CLASSES.map(c => {
        const roster = STUDENTS.filter(s => s.classId === c.id);
        const collected = roster.reduce((a, s) => a + (s.total - s.balance), 0);
        const expected = roster.reduce((a, s) => a + s.total, 0);
        const owe = roster.filter(s => s.balance > 0).length;
        const pct = expected ? Math.round(collected / expected * 100) : 0;
        const col = c.color;
        return (
          <div key={c.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', gap: 13 }}>
                <span style={{ width: 46, height: 46, borderRadius: 13, background: col + '1A', color: col, display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Classes size={22} /></span>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 2 }}>{c.code} · {c.program}</div>
                </div>
              </div>
              <span className="badge" style={{ background: col + '14', color: col }}>{roster.length} students</span>
            </div>
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 13 }}>
              <div style={{ display: 'flex', gap: 14, fontSize: 12.5, color: 'var(--ink-2)', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Calendar size={15} style={{ color: 'var(--ink-3)' }} /> {c.schedule}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.User size={15} style={{ color: 'var(--ink-3)' }} /> {c.teacher}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600, color: campusColor(c.campus), background: campusColor(c.campus) + '14', borderRadius: 999, padding: '3px 10px' }}><Icons.Building size={13} /> {c.campus}</span>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 7 }}>
                  <span style={{ color: 'var(--ink-3)', fontWeight: 600 }}>{fmtVnd(collected)} collected</span>
                  <span style={{ fontWeight: 700 }}>{pct}%</span>
                </div>
                <div style={{ height: 9, background: 'var(--line-2)', borderRadius: 6, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? 'var(--paid)' : col, borderRadius: 6, transition: 'width .5s' }}></div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                <span style={{ fontSize: 13, color: owe ? 'var(--overdue)' : 'var(--paid)', fontWeight: 600 }}>
                  {owe ? `${owe} student${owe > 1 ? 's' : ''} owing` : 'All paid 🎉'}
                </span>
                <span className="tnum" style={{ fontSize: 13, color: 'var(--ink-3)' }}>Fee {fmtVnd(c.fee)}</span>
              </div>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}

Object.assign(window, { Reports, Classes });
