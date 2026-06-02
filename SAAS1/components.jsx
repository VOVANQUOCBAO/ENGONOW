/* EngoNow — shared UI primitives & charts. Exports to window. */
const { useState, useEffect, useRef, useMemo } = React;
const { fmt, fmtVnd, fmtShort } = window.DATA;

/* ---------- Avatar ---------- */
function Avatar({ name, color, initials, size = 38, ring }) {
  return (
    <span className="avatar" style={{
      width: size, height: size, background: color || '#2F6BFF',
      fontSize: size * 0.36, boxShadow: ring ? `0 0 0 3px ${ring}` : 'none',
    }}>{initials}</span>
  );
}

/* ---------- Status badge ---------- */
const STATUS_LABEL = { paid: 'Paid', due: 'Due soon', overdue: 'Overdue' };
function StatusBadge({ status, late }) {
  return (
    <span className={`badge ${status}`}>
      <span className="dot"></span>
      {STATUS_LABEL[status]}{status === 'overdue' && late ? ` · ${late}d` : ''}
    </span>
  );
}

/* ---------- Stat / KPI card ---------- */
function StatCard({ icon: Icon, label, value, sub, accent, trend }) {
  return (
    <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-2)' }}>{label}</span>
        <span style={{
          width: 34, height: 34, borderRadius: 10, display: 'grid', placeItems: 'center',
          background: (accent || 'var(--accent)') + '1A', color: accent || 'var(--accent)',
        }}><Icon size={18} /></span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span className="tnum" style={{ fontSize: 27, fontWeight: 800, letterSpacing: '-.5px' }}>{value}</span>
        {trend && <span style={{ fontSize: 12.5, fontWeight: 700, color: trend.up ? 'var(--paid)' : 'var(--overdue)' }}>{trend.up ? '▲' : '▼'} {trend.v}</span>}
      </div>
      {sub && <span style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: -4 }}>{sub}</span>}
    </div>
  );
}

/* ---------- Grouped bar chart (revenue: collected vs expected) ---------- */
function RevenueChart({ data, height = 200 }) {
  const max = Math.max(...data.map(d => d.expected)) * 1.1;
  const [hover, setHover] = useState(null);
  const barW = 16, gap = 7;
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height, gap: 4 }}>
        {data.map((d, i) => {
          const ch = (d.collected / max) * height;
          const eh = (d.expected / max) * height;
          const on = hover === i;
          return (
            <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'default' }}>
              <div style={{ position: 'relative', height, width: barW * 2 + gap, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap }}>
                {on && (
                  <div style={{ position: 'absolute', bottom: eh + 8, left: '50%', transform: 'translateX(-50%)', background: 'var(--brand-navy)', color: '#fff', padding: '7px 10px', borderRadius: 9, fontSize: 11.5, whiteSpace: 'nowrap', boxShadow: 'var(--shadow)', zIndex: 5, fontWeight: 600 }}>
                    {fmt(d.collected)}M / {fmt(d.expected)}M
                  </div>
                )}
                <div style={{ width: barW, height: Math.max(eh, 3), background: 'var(--line)', borderRadius: '6px 6px 0 0', transition: 'all .2s' }}></div>
                <div style={{ width: barW, height: Math.max(ch, 3), background: on ? 'var(--accent-deep)' : 'var(--accent)', borderRadius: '6px 6px 0 0', position: 'absolute', left: barW + gap, bottom: 0, transition: 'all .2s' }}></div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: on ? 'var(--ink)' : 'var(--ink-3)' }}>{d.m}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 14, fontSize: 12, color: 'var(--ink-2)', fontWeight: 600 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><i style={{ width: 11, height: 11, borderRadius: 3, background: 'var(--accent)' }}></i>Collected</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><i style={{ width: 11, height: 11, borderRadius: 3, background: 'var(--line)' }}></i>Expected</span>
      </div>
    </div>
  );
}

/* ---------- Donut (program mix) ---------- */
function Donut({ data, size = 160, thickness = 26 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {data.map((d, i) => {
          const frac = d.value / total;
          const dash = frac * C;
          const seg = (
            <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none"
              stroke={d.color} strokeWidth={thickness}
              strokeDasharray={`${dash} ${C - dash}`} strokeDashoffset={-acc * C}
              strokeLinecap="butt" />
          );
          acc += frac;
          return seg;
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', flexDirection: 'column' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="tnum" style={{ fontSize: 26, fontWeight: 800 }}>{total}</div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>students</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Progress ring (small) ---------- */
function Ring({ value, size = 52, thickness = 6, color = 'var(--accent)', track = 'var(--line)' }) {
  const r = (size - thickness) / 2, C = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flex: 'none' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={track} strokeWidth={thickness} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={thickness}
        strokeDasharray={`${value/100*C} ${C}`} strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Segmented control ---------- */
function Segmented({ options, value, onChange }) {
  return (
    <div style={{ display: 'inline-flex', background: 'var(--line-2)', padding: 3, borderRadius: 10, gap: 2 }}>
      {options.map(o => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? o : o.label;
        const on = v === value;
        return (
          <button key={v} onClick={() => onChange(v)} style={{
            border: 'none', borderRadius: 8, padding: '7px 13px', fontSize: 13, fontWeight: 600,
            background: on ? 'var(--surface)' : 'transparent', color: on ? 'var(--ink)' : 'var(--ink-2)',
            boxShadow: on ? 'var(--shadow-sm)' : 'none', transition: 'all .15s',
          }}>{l}{o.count != null && <span style={{ marginLeft: 6, opacity: .6 }}>{o.count}</span>}</button>
        );
      })}
    </div>
  );
}

/* ---------- Search input ---------- */
function SearchInput({ value, onChange, placeholder }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, padding: '0 12px', height: 40, minWidth: 240 }}>
      <Icons.Search size={17} style={{ color: 'var(--ink-3)' }} />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 14, flex: 1, color: 'var(--ink)' }} />
    </div>
  );
}

/* ---------- Modal shell ---------- */
function Modal({ title, sub, icon: Icon, onClose, children, footer, width = 520 }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, []);
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(22,35,90,.34)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '6vh 20px 40px', overflowY: 'auto' }}>
      <div onClick={e => e.stopPropagation()} className="card" style={{ width: '100%', maxWidth: width, padding: 0, borderRadius: 20, boxShadow: 'var(--shadow-lg)', animation: 'modalIn .22s cubic-bezier(.2,.7,.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13, padding: '20px 22px', borderBottom: '1px solid var(--line)' }}>
          {Icon && <span style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon size={20} /></span>}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, letterSpacing: '-.3px' }}>{title}</h3>
            {sub && <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--ink-3)' }}>{sub}</p>}
          </div>
          <button onClick={onClose} className="btn ghost sm" style={{ border: 'none', padding: 7, color: 'var(--ink-3)' }}><Icons.X size={18} /></button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
        {footer && <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '16px 22px', borderTop: '1px solid var(--line)', background: 'var(--surface-2)', borderRadius: '0 0 20px 20px' }}>{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Form field primitives ---------- */
const inputStyle = { width: '100%', height: 42, border: '1px solid var(--line)', borderRadius: 10, padding: '0 13px', fontSize: 14, color: 'var(--ink)', background: 'var(--surface)', outline: 'none', fontFamily: 'inherit' };
function Field({ label, hint, children, required }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-2)' }}>{label}{required && <span style={{ color: 'var(--overdue)', marginLeft: 3 }}>*</span>}{hint && <span style={{ fontWeight: 500, color: 'var(--ink-3)', marginLeft: 6 }}>{hint}</span>}</span>
      {children}
    </label>
  );
}
function TextField({ value, onChange, placeholder, type = 'text' }) {
  return <input className="focusable" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} type={type}
    style={inputStyle} onFocus={e => e.target.style.borderColor = 'var(--accent)'} onBlur={e => e.target.style.borderColor = 'var(--line)'} />;
}
function SelectField({ value, onChange, options }) {
  return (
    <select className="focusable" value={value} onChange={e => onChange(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
      {options.map(o => { const v = typeof o === 'string' ? o : o.value; const l = typeof o === 'string' ? o : o.label; return <option key={v} value={v}>{l}</option>; })}
    </select>
  );
}
function TextArea({ value, onChange, placeholder, rows = 4 }) {
  return <textarea className="focusable" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
    style={{ ...inputStyle, height: 'auto', padding: '11px 13px', resize: 'vertical', lineHeight: 1.5 }}
    onFocus={e => e.target.style.borderColor = 'var(--accent)'} onBlur={e => e.target.style.borderColor = 'var(--line)'} />;
}
function MoneyField({ value, onChange, placeholder }) {
  return (
    <div style={{ position: 'relative' }}>
      <input className="focusable tnum" value={value} onChange={e => onChange(e.target.value.replace(/[^\d]/g, ''))} placeholder={placeholder} inputMode="numeric"
        style={{ ...inputStyle, paddingRight: 30 }} onFocus={e => e.target.style.borderColor = 'var(--accent)'} onBlur={e => e.target.style.borderColor = 'var(--line)'} />
      <span style={{ position: 'absolute', right: 13, top: 11, fontSize: 14, color: 'var(--ink-3)', fontWeight: 600 }}>₫</span>
    </div>
  );
}

/* ---------- Global toast (window.toast) ---------- */
function ToastHost() {
  const [msg, setMsg] = useState(null);
  useEffect(() => { window.toast = (m) => { setMsg(m); clearTimeout(window.__tt); window.__tt = setTimeout(() => setMsg(null), 3400); }; }, []);
  if (!msg) return null;
  return (
    <div style={{ position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: 'var(--brand-navy)', color: '#fff', padding: '14px 20px', borderRadius: 13, boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: 11, fontSize: 14, fontWeight: 600, zIndex: 300, animation: 'viewIn .3s', maxWidth: '90vw' }}>
      <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--paid)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Check size={16} /></span>
      {msg}
    </div>
  );
}

Object.assign(window, { Avatar, StatusBadge, StatCard, RevenueChart, Donut, Ring, Segmented, SearchInput, STATUS_LABEL, Modal, Field, TextField, SelectField, TextArea, MoneyField, ToastHost, inputStyle });
