/* EngoNow — Teacher 1-on-1 (private) hours logbook. Flexible schedule, make-up balance. */
const { useState: useOOState } = React;

const OO_STATUS = {
  done:      { label: 'Hoàn thành', color: 'var(--paid)',    bg: 'var(--paid-bg)' },
  partial:   { label: 'Học thiếu',  color: 'var(--brand-amber)', bg: 'var(--due-bg)' },
  makeup:    { label: 'Buổi bù',    color: 'var(--accent)',   bg: 'var(--accent-soft)' },
  cancelled: { label: 'Nghỉ',       color: 'var(--ink-3)',    bg: 'var(--surface-2)' },
};

/* Small pill showing the running make-up balance */
function MakeupPill({ makeup, big }) {
  const owe = makeup > 0.001, credit = makeup < -0.001;
  const color = owe ? 'var(--overdue)' : credit ? 'var(--paid)' : 'var(--ink-3)';
  const bg = owe ? 'var(--overdue-bg)' : credit ? 'var(--paid-bg)' : 'var(--surface-2)';
  const txt = owe ? `Cần bù +${fmtH(makeup)}` : credit ? `Dư ${fmtH(-makeup)}` : 'Đủ giờ';
  return <span className="tnum" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: big ? 13 : 12, fontWeight: 700, color, background: bg, borderRadius: 999, padding: big ? '5px 12px' : '3px 9px' }}>{owe && <Icons.Warn size={big ? 14 : 12} />}{txt}</span>;
}

/* ============ LIST OF 1-1 STUDENTS ============ */
function OneOneList({ onOpen }) {
  useStore();
  const list = STORE.oneOnes;
  const weekS = list.reduce((a, o) => a + ooStats(o).weekSessions, 0);
  const weekH = list.reduce((a, o) => a + ooStats(o).weekHours, 0);
  const needMakeup = list.filter(o => ooStats(o).makeup > 0.001).length;

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* week summary + add */}
      <div className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap', background: 'linear-gradient(120deg, var(--accent-soft), var(--surface))' }}>
        <div style={{ display: 'flex', gap: 30, flexWrap: 'wrap', flex: 1 }}>
          <div><div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Tuần này</div><div className="tnum" style={{ fontSize: 22, fontWeight: 800 }}>{weekS} <span style={{ fontSize: 14, color: 'var(--ink-3)', fontWeight: 600 }}>buổi</span></div></div>
          <div><div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Tổng giờ tuần</div><div className="tnum" style={{ fontSize: 22, fontWeight: 800 }}>{fmtH(weekH)}</div></div>
          <div><div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Học sinh 1-1</div><div className="tnum" style={{ fontSize: 22, fontWeight: 800 }}>{list.length}</div></div>
          {needMakeup > 0 && <div><div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Đang nợ giờ</div><div className="tnum" style={{ fontSize: 22, fontWeight: 800, color: 'var(--overdue)' }}>{needMakeup}</div></div>}
        </div>
        <button className="btn primary" onClick={() => window.UI.open('addOneOne')} style={{ flex: 'none' }}><Icons.Plus size={17} /> Thêm học sinh 1-1</button>
      </div>

      {/* student cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {list.map(o => {
          const st = ooStats(o);
          return (
            <div key={o.id} className="card" onClick={() => onOpen(o.id)} style={{ padding: 18, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 14 }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = ''; }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                <Avatar name={o.name} color={o.color} initials={o.initials} size={46} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15.5, fontWeight: 700 }}>{o.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>{o.goal}</div>
                </div>
                <Icons.ChevR size={18} style={{ color: 'var(--ink-3)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 13, borderTop: '1px solid var(--line-2)' }}>
                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>Đã học · {st.sessions} buổi</div>
                  <div className="tnum" style={{ fontSize: 18, fontWeight: 800, marginTop: 1 }}>{fmtH(st.totalActual)}</div>
                </div>
                <MakeupPill makeup={st.makeup} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============ 1-1 STUDENT LOGBOOK ============ */
function OneOneDetail({ studentId, onBack }) {
  useStore();
  const o = STORE.oneOnes.find(x => x.id === studentId);
  if (!o) return null;
  const st = ooStats(o);

  const stats = [
    { label: 'Buổi đã học', value: st.sessions, sub: '' },
    { label: 'Tổng giờ thực', value: fmtH(st.totalActual), sub: '' },
    { label: 'Giờ gợi ý buổi sau', value: fmtH(st.suggested), sub: `mặc định ${fmtH(o.base)}` },
  ];

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 820 }}>
      <button onClick={onBack} className="btn ghost sm" style={{ alignSelf: 'flex-start', border: 'none', padding: '6px 10px 6px 6px', color: 'var(--ink-2)' }}><Icons.ChevL size={17} /> Tất cả lớp 1-1</button>

      {/* header */}
      <div className="card" style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <Avatar name={o.name} color={o.color} initials={o.initials} size={60} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{o.name}</h2>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 5, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span>{o.goal}</span><span style={{ color: 'var(--ink-3)' }}>·</span><span>{o.phone}</span>
          </div>
        </div>
        <MakeupPill makeup={st.makeup} big />
      </div>

      {/* stat bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {stats.map(s => (
          <div key={s.label} className="card" style={{ padding: 16 }}>
            <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>{s.label}</div>
            <div className="tnum" style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{s.value}</div>
            {s.sub && <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* makeup explainer when owing */}
      {st.makeup > 0.001 && (
        <div style={{ display: 'flex', gap: 10, padding: '13px 16px', borderRadius: 12, background: 'var(--overdue-bg)', fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5 }}>
          <Icons.Warn size={18} style={{ color: 'var(--overdue)', flex: 'none', marginTop: 1 }} />
          <span>Còn nợ <b>{fmtH(st.makeup)}</b>. Buổi học tới nên kéo dài <b>{fmtH(st.suggested)}</b> ({fmtH(o.base)} + bù {fmtH(st.makeup)}) để học đủ giờ.</span>
        </div>
      )}

      {/* log button */}
      <button className="btn primary" onClick={() => window.UI.open('logSession', { studentId: o.id })} style={{ alignSelf: 'flex-start' }}><Icons.Plus size={17} /> Ghi nhận buổi học</button>

      {/* timeline */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)' }}><h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Sổ buổi học</h3></div>
        {o.sessions.length === 0 && <div style={{ padding: 44, textAlign: 'center', color: 'var(--ink-3)', fontSize: 14 }}>Chưa có buổi nào — bấm “Ghi nhận buổi học” để bắt đầu.</div>}
        {o.sessions.map((s, i) => {
          const meta = OO_STATUS[s.status] || OO_STATUS.done;
          const diff = Math.round((s.plannedH - s.actualH) * 100) / 100;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '15px 20px', borderBottom: i < o.sessions.length - 1 ? '1px solid var(--line-2)' : 'none' }}>
              <div style={{ width: 52, flex: 'none', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 700, textTransform: 'uppercase' }}>{s.date.split(' ')[0]}</div>
                <div className="tnum" style={{ fontSize: 19, fontWeight: 800 }}>{s.date.split(' ')[1]}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
                  <span className="tnum" style={{ fontSize: 14, fontWeight: 700 }}>{s.start}–{s.end}</span>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: meta.color, background: meta.bg, borderRadius: 999, padding: '2px 9px' }}>{meta.label}</span>
                </div>
                {s.note && <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 4 }}>{s.note}</div>}
              </div>
              <div style={{ textAlign: 'right', flex: 'none' }}>
                <div className="tnum" style={{ fontSize: 15, fontWeight: 800 }}>{s.status === 'cancelled' ? '—' : fmtH(s.actualH)}</div>
                <div className="tnum" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 1 }}>dự kiến {fmtH(s.plannedH)}{diff > 0.001 && s.status !== 'cancelled' ? ` · thiếu ${fmtH(diff)}` : ''}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { OneOneList, OneOneDetail });
