/* EngoNow — Student detail + Collections (the star feature) */
const { useState } = React;

/* ============ STUDENT DETAIL ============ */
function StudentDetail({ studentId, onBack, goto }) {
  useStore();
  const s = STUDENTS.find(x => x.id === studentId);
  const c = classById(s.classId);
  const paid = s.total - s.balance;
  const pct = Math.round(paid / s.total * 100);

  const tiles = [
    { label: 'Total fee', value: fmtVnd(s.total), color: 'var(--ink)' },
    { label: 'Paid to date', value: fmtVnd(paid), color: 'var(--paid)' },
    { label: 'Balance', value: fmtVnd(s.balance), color: s.balance ? 'var(--overdue)' : 'var(--ink-3)' },
    { label: 'Next due', value: s.due, color: 'var(--ink)' },
  ];

  // build a timeline: payments + the invoice issuance
  const timeline = [
    ...s.history.map(h => ({ type: 'pay', ...h })),
    { type: 'invoice', date: 'Apr 15', invoice: s.invoice, amount: s.total },
  ];

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <button onClick={onBack} className="btn ghost sm" style={{ alignSelf: 'flex-start', border: 'none', padding: '6px 10px 6px 6px', color: 'var(--ink-2)' }}>
        <Icons.ChevL size={17} /> Back to students
      </button>

      {/* Header */}
      <div className="card" style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <Avatar name={s.name} color={s.color} initials={s.initials} size={62} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{s.name}</h2>
            <StatusBadge status={s.status} late={s.daysLate} />
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap', fontSize: 13, color: 'var(--ink-2)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, color: c.color, background: c.color + '14', borderRadius: 999, padding: '3px 11px 3px 9px' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color }}></span>{c.name}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Phone size={15} style={{ color: 'var(--ink-3)' }} /> {s.phone}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.User size={15} style={{ color: 'var(--ink-3)' }} /> {s.guardian}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icons.Building size={15} style={{ color: campusColor(c.campus) }} /> {c.campus}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {s.balance > 0 && <button className="btn zalo" onClick={() => goto('collections')}><Icons.Zalo size={16} /> Send reminder</button>}
          <button className="btn primary" onClick={() => window.UI.open('recordPayment', { studentId: s.id })}><Icons.Plus size={16} /> Record payment</button>
        </div>
      </div>

      {/* Summary tiles + progress */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1.1fr', gap: 16 }}>
        {tiles.map(t => (
          <div key={t.label} className="card" style={{ padding: 18 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-3)' }}>{t.label}</div>
            <div className="tnum" style={{ fontSize: 19, fontWeight: 800, color: t.color, marginTop: 7 }}>{t.value}</div>
          </div>
        ))}
        <div className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Ring value={pct} color={pct === 100 ? 'var(--paid)' : 'var(--accent)'} />
          <div>
            <div className="tnum" style={{ fontSize: 19, fontWeight: 800 }}>{pct}%</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>fee collected</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16 }}>
        {/* Timeline */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 700 }}>Payment history</h3>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 17, top: 6, bottom: 6, width: 2, background: 'var(--line)' }}></div>
            {timeline.map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, paddingBottom: i < timeline.length - 1 ? 20 : 0, position: 'relative' }}>
                <span style={{ width: 36, height: 36, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center', zIndex: 1,
                  background: t.type === 'pay' ? 'var(--paid-bg)' : 'var(--accent-soft)', color: t.type === 'pay' ? 'var(--paid)' : 'var(--accent)', border: '3px solid var(--surface)' }}>
                  {t.type === 'pay' ? <Icons.Check size={16} /> : <Icons.Invoice size={16} />}
                </span>
                <div style={{ flex: 1, paddingTop: 2 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      {t.type === 'pay' ? 'Payment' : 'Invoice issued'}
                      {t.type === 'pay' && (() => { const mm = methodMeta(t.method); return <span style={{ fontSize: 11.5, fontWeight: 700, color: mm.color, background: mm.bg, borderRadius: 999, padding: '2px 9px' }}>{mm.label}</span>; })()}
                    </span>
                    <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: t.type === 'pay' ? 'var(--paid)' : 'var(--ink-2)' }}>{t.type === 'pay' ? '+' : ''}{fmtVnd(t.amount)}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 3 }}>{t.date} · {t.invoice}</div>
                </div>
              </div>
            ))}
            {s.history.length === 0 && (
              <div style={{ paddingLeft: 50, fontSize: 13, color: 'var(--ink-3)' }}>No payments recorded yet — full balance outstanding.</div>
            )}
          </div>
        </div>

        {/* Invoice */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700 }}>Current invoice</h3>
          <div style={{ border: '1px dashed var(--line)', borderRadius: 14, padding: 18, background: 'var(--surface-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{s.invoice}</span>
              <StatusBadge status={s.status} late={s.daysLate} />
            </div>
            <Row k="Course fee" v={fmtVnd(s.total)} />
            <Row k="Paid" v={'− ' + fmtVnd(paid)} />
            <div style={{ height: 1, background: 'var(--line)', margin: '12px 0' }}></div>
            <Row k="Balance due" v={fmtVnd(s.balance)} bold />
            <div style={{ display: 'flex', gap: 9, marginTop: 16 }}>
              <button className="btn ghost sm" style={{ flex: 1 }}><Icons.Download size={15} /> PDF</button>
              <button className="btn ghost sm" style={{ flex: 1 }}><Icons.QR size={15} /> QR pay</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
function Row({ k, v, bold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
      <span style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>{k}</span>
      <span className="tnum" style={{ fontSize: bold ? 16 : 13.5, fontWeight: bold ? 800 : 600, color: bold ? 'var(--overdue)' : 'var(--ink)' }}>{v}</span>
    </div>
  );
}

/* ============ COLLECTIONS — the star feature ============ */
const TEMPLATES = {
  friendly: {
    label: 'Friendly reminder',
    body: (s, c) => `Dear ${s.guardian.split('(')[0].trim()},\n\nThis is a gentle reminder from EngoNow that the tuition for ${s.name} (${c.name}) of ${fmtVnd(s.balance)} is due on ${s.due}.\n\nYou can pay by transfer to:\nEngonow Academy · Vietcombank · 0123 4567 8910\nNote: ${s.invoice}\n\nThank you! 🌟\nEngoNow — Today a LEARNER, tomorrow a LEADER.`,
  },
  overdue: {
    label: 'Overdue notice',
    body: (s, c) => `Dear ${s.guardian.split('(')[0].trim()},\n\nThe tuition for ${s.name} (${c.name}) of ${fmtVnd(s.balance)} was due on ${s.due} and is now ${s.daysLate || ''} day(s) overdue.\n\nPlease settle the balance to keep the class spot reserved:\nEngonow Academy · Vietcombank · 0123 4567 8910\nNote: ${s.invoice}\n\nReply here if you have any questions. Thank you!\nEngoNow`,
  },
  final: {
    label: 'Final notice',
    body: (s, c) => `Dear ${s.guardian.split('(')[0].trim()},\n\nThis is a final reminder regarding the overdue tuition of ${fmtVnd(s.balance)} for ${s.name} (${c.name}).\n\nKindly complete payment within 3 days to avoid suspension of attendance.\nEngonow Academy · Vietcombank · 0123 4567 8910 · Note: ${s.invoice}\n\nWe appreciate your prompt attention.\nEngoNow`,
  },
};

function Collections() {
  useStore();
  const owing = STUDENTS.filter(s => s.status !== 'paid')
    .sort((a, b) => (b.daysLate || 0) - (a.daysLate || 0));
  const [selected, setSelected] = useState(() => new Set(owing.filter(s => s.status === 'overdue').map(s => s.id)));
  const [tpl, setTpl] = useState('overdue');
  const [chans, setChans] = useState(() => new Set(['zalo']));
  const [reminded, setReminded] = useState(new Set());
  const [toast, setToast] = useState(null);
  const [statusF, setStatusF] = useState('all');

  const visible = owing.filter(s => statusF === 'all' || s.status === statusF);
  const toggle = (id) => setSelected(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allVisibleSelected = visible.length > 0 && visible.every(s => selected.has(s.id));
  const toggleAll = () => setSelected(p => {
    const n = new Set(p);
    if (allVisibleSelected) visible.forEach(s => n.delete(s.id));
    else visible.forEach(s => n.add(s.id));
    return n;
  });

  const selList = owing.filter(s => selected.has(s.id));
  const previewStudent = selList[0];
  const previewText = previewStudent ? TEMPLATES[tpl].body(previewStudent, classById(previewStudent.classId)) : '';
  const totalToCollect = selList.reduce((a, s) => a + s.balance, 0);

  const channels = [
    { value: 'zalo', label: 'Zalo', icon: Icons.Zalo, color: 'var(--zalo)' },
    { value: 'sms', label: 'SMS', icon: Icons.Phone, color: '#16A34A' },
    { value: 'email', label: 'Email', icon: Icons.Mail, color: 'var(--brand-coral)' },
  ];
  const toggleChan = (v) => setChans(p => { const n = new Set(p); if (n.has(v)) { if (n.size > 1) n.delete(v); } else n.add(v); return n; });
  const selChans = channels.filter(c => chans.has(c.value));
  const sendColor = selChans.length > 1 ? 'var(--accent)' : (selChans[0] ? selChans[0].color : 'var(--accent)');

  const send = () => {
    setReminded(p => new Set([...p, ...selected]));
    const names = selChans.map(c => c.label).join(' + ');
    setToast(`Sent ${selList.length} reminder${selList.length > 1 ? 's' : ''} via ${names} · ${fmtVnd(totalToCollect)} requested`);
    setSelected(new Set());
    setTimeout(() => setToast(null), 3600);
  };

  return (
    <div className="view-in" style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 16, alignItems: 'start' }}>
      {/* LEFT — who owes */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Students who owe</h3>
              <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--ink-3)' }}>{owing.length} students · {fmtVnd(owing.reduce((a, s) => a + s.balance, 0))} outstanding</p>
            </div>
            <Segmented value={statusF} onChange={setStatusF} options={[
              { value: 'all', label: 'All' },
              { value: 'overdue', label: 'Overdue' },
              { value: 'due', label: 'Due' },
            ]} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13, color: 'var(--ink-2)', fontWeight: 600, cursor: 'pointer' }}>
            <Check on={allVisibleSelected} onClick={toggleAll} />
            Select all visible ({visible.length})
          </label>
        </div>
        <div style={{ maxHeight: 520, overflowY: 'auto' }}>
          {visible.map((s, i) => {
            const c = classById(s.classId);
            const on = selected.has(s.id);
            const done = reminded.has(s.id);
            return (
              <div key={s.id} onClick={() => toggle(s.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: i < visible.length - 1 ? '1px solid var(--line-2)' : 'none', cursor: 'pointer', background: on ? 'var(--accent-soft)' : 'transparent', transition: 'background .12s' }}>
                <Check on={on} onClick={() => toggle(s.id)} />
                <Avatar name={s.name} color={s.color} initials={s.initials} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7 }}>{s.name}
                    {done && <span style={{ fontSize: 11, color: 'var(--paid)', display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700 }}><Icons.Check size={12} /> reminded</span>}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{c.name} · {s.phone}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="tnum" style={{ fontSize: 13.5, fontWeight: 700, color: s.status === 'overdue' ? 'var(--overdue)' : 'var(--due)' }}>{fmtVnd(s.balance)}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{s.status === 'overdue' ? `${s.daysLate}d late` : `due ${s.due}`}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT — composer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 0 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 4 }}>
            <span style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg,#2F6BFF,#7A5AE0)', color: '#fff', display: 'grid', placeItems: 'center' }}><Icons.Sparkle size={17} /></span>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Compose reminder</h3>
          </div>
          <p style={{ margin: '0 0 16px', fontSize: 12.5, color: 'var(--ink-3)' }}>Pick a template — names, amounts & bank details fill in automatically for every student.</p>

          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.4px' }}>Template</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {Object.entries(TEMPLATES).map(([k, t]) => (
              <button key={k} onClick={() => setTpl(k)} style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 13px', borderRadius: 11, border: `1.5px solid ${tpl === k ? 'var(--accent)' : 'var(--line)'}`, background: tpl === k ? 'var(--accent-soft)' : 'var(--surface)', transition: 'all .12s' }}>
                <span style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${tpl === k ? 'var(--accent)' : 'var(--line)'}`, display: 'grid', placeItems: 'center', flex: 'none' }}>{tpl === k && <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--accent)' }}></span>}</span>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{t.label}</span>
              </button>
            ))}
          </div>

          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.4px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Channel</span>
            <span style={{ color: 'var(--ink-3)', fontWeight: 600, textTransform: 'none', letterSpacing: 0 }}>Pick one or more</span>
          </div>
          <div style={{ display: 'flex', gap: 9, marginBottom: 18 }}>
            {channels.map(ch => {
              const on = chans.has(ch.value);
              return (
                <button key={ch.value} onClick={() => toggleChan(ch.value)} style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '11px', borderRadius: 11, border: `1.5px solid ${on ? ch.color : 'var(--line)'}`, background: on ? ch.color : 'var(--surface)', color: on ? '#fff' : 'var(--ink-2)', fontWeight: 700, fontSize: 13, transition: 'all .12s' }}>
                  <ch.icon size={16} /> {ch.label}
                  {on && <span style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: '#fff', border: `2px solid ${ch.color}`, display: 'grid', placeItems: 'center' }}><Icons.Check size={10} stroke={3} style={{ color: ch.color }} /></span>}
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.4px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Preview</span>
            {previewStudent && <span style={{ color: 'var(--ink-3)', fontWeight: 600, textTransform: 'none', letterSpacing: 0 }}>for {previewStudent.name}{selList.length > 1 ? ` +${selList.length - 1} more` : ''}</span>}
          </div>
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 13, padding: 15, fontSize: 13, lineHeight: 1.6, color: 'var(--ink)', whiteSpace: 'pre-wrap', minHeight: 120, fontFamily: 'inherit' }}>
            {previewText || <span style={{ color: 'var(--ink-3)' }}>Select at least one student to preview the message.</span>}
          </div>
        </div>

        <div className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, position: 'sticky', bottom: 12 }}>
          <div>
            <div className="tnum" style={{ fontSize: 15, fontWeight: 800 }}>{selList.length} selected · {fmtVnd(totalToCollect)}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>via {selChans.map(c => c.label).join(' + ')}</div>
          </div>
          <button className="btn" disabled={!selList.length} onClick={send} style={{ background: selList.length ? sendColor : 'var(--line)', color: '#fff', opacity: selList.length ? 1 : .7, padding: '13px 20px', fontSize: 14.5 }}>
            <Icons.Send size={17} /> Send {selList.length || ''} reminder{selList.length === 1 ? '' : 's'}
          </button>
        </div>
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: 'var(--brand-navy)', color: '#fff', padding: '14px 20px', borderRadius: 13, boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: 11, fontSize: 14, fontWeight: 600, zIndex: 100, animation: 'viewIn .3s' }}>
          <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--paid)', display: 'grid', placeItems: 'center' }}><Icons.Check size={16} /></span>
          {toast}
        </div>
      )}
    </div>
  );
}

function Check({ on, onClick }) {
  return (
    <span onClick={e => { e.stopPropagation(); onClick && onClick(); }} style={{ width: 20, height: 20, borderRadius: 6, flex: 'none', border: `2px solid ${on ? 'var(--accent)' : 'var(--line)'}`, background: on ? 'var(--accent)' : 'var(--surface)', display: 'grid', placeItems: 'center', cursor: 'pointer', transition: 'all .12s' }}>
      {on && <Icons.Check size={13} stroke={3} style={{ color: '#fff' }} />}
    </span>
  );
}

Object.assign(window, { StudentDetail, Collections });
