/* EngoNow — admin extra views: Payments & reconciliation, Settings */
const { useState: useAxState } = React;

/* ============ PAYMENTS & RECONCILIATION ============ */
function Reconciliation() {
  useStore();
  const pending = STORE.pending;
  const [picks, setPicks] = useAxState({});
  const totalPending = pending.reduce((a, t) => a + t.amount, 0);

  const confirm = (tx) => {
    if (tx.match) { STORE.reconcile(tx.id); window.toast(`Đã khớp ${fmtVnd(tx.amount)} với ${_studentName(tx.match)}`); }
    else if (picks[tx.id]) { STORE.reconcileTo(tx.id, picks[tx.id]); window.toast(`Đã ghi nhận ${fmtVnd(tx.amount)} cho ${_studentName(picks[tx.id])}`); }
  };

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        <StatCard icon={Icons.Wallet} label="Chờ đối soát" value={pending.length} sub="giao dịch chuyển khoản" accent="#E08600" />
        <StatCard icon={Icons.Money} label="Tổng tiền chờ" value={fmtShort(totalPending)} sub="khớp để ghi nhận" accent="#14A05A" />
        <StatCard icon={Icons.Check} label="Tự khớp được" value={pending.filter(t => t.match).length} sub="theo nội dung CK" accent="#2F6BFF" />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}><Icons.Wallet size={17} /></span>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Chuyển khoản đến · chờ ghi nhận</h3>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--ink-3)' }}>Hệ thống tự khớp theo nội dung CK · bạn xác nhận hoặc chọn học sinh thủ công</p>
          </div>
        </div>
        {pending.length === 0 && <div style={{ padding: 50, textAlign: 'center', color: 'var(--ink-3)', fontSize: 14 }}>🎉 Đã đối soát hết — không còn giao dịch chờ.</div>}
        {pending.map((tx, i) => {
          const matched = tx.match ? _D2.students.find(s => s.id === tx.match) : null;
          return (
            <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '15px 20px', borderBottom: i < pending.length - 1 ? '1px solid var(--line-2)' : 'none' }}>
              <span style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--paid-bg)', color: 'var(--paid)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Download size={19} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{tx.from}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{tx.date} · ND: <span className="tnum" style={{ fontWeight: 600 }}>{tx.note}</span></div>
              </div>
              <div className="tnum" style={{ fontSize: 15, fontWeight: 800, color: 'var(--paid)', minWidth: 110, textAlign: 'right' }}>+{fmtVnd(tx.amount)}</div>
              <div style={{ width: 230, display: 'flex', justifyContent: 'flex-end' }}>
                {matched ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 11px', borderRadius: 10, background: 'var(--accent-soft)', maxWidth: '100%' }}>
                    <Avatar name={matched.name} color={matched.color} initials={matched.initials} size={26} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{matched.name}</div>
                      <div style={{ fontSize: 10.5, color: 'var(--paid)', fontWeight: 700 }}>✓ Khớp tự động</div>
                    </div>
                  </div>
                ) : (
                  <select className="focusable" value={picks[tx.id] || ''} onChange={e => setPicks(p => ({ ...p, [tx.id]: e.target.value }))} style={{ height: 38, border: '1.5px solid var(--due)', borderRadius: 10, padding: '0 10px', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-2)', background: 'var(--due-bg)', maxWidth: 220 }}>
                    <option value="">⚠ Chọn học sinh…</option>
                    {_D2.students.filter(s => s.balance > 0).map(s => <option key={s.id} value={s.id}>{s.name} · {fmtShort(s.balance)}</option>)}
                  </select>
                )}
              </div>
              <button className="btn sm" onClick={() => confirm(tx)} disabled={!tx.match && !picks[tx.id]} style={{ background: (tx.match || picks[tx.id]) ? 'var(--paid)' : 'var(--line)', color: '#fff', opacity: (tx.match || picks[tx.id]) ? 1 : .6, flex: 'none' }}><Icons.Check size={15} /> Ghi nhận</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
const _D2 = window.DATA;
const _studentName = (id) => { const s = _D2.students.find(x => x.id === id); return s ? s.name : ''; };

/* ============ SETTINGS ============ */
function SettingsView() {
  useStore();
  const s = STORE.settings;
  const [f, setF] = useAxState({ ...s });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(f) !== JSON.stringify(s);
  const save = () => { STORE.updateSettings(f); window.toast('Đã lưu cài đặt trung tâm'); };

  const Block = ({ title, sub, icon: Icon, children }) => (
    <div className="card" style={{ padding: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 18 }}>
        <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon size={18} /></span>
        <div><h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h3><p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--ink-3)' }}>{sub}</p></div>
      </div>
      {children}
    </div>
  );

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 920 }}>
      <Block title="Thông tin trung tâm" sub="Hiển thị trên hóa đơn & tin nhắn" icon={Icons.Building}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Tên trung tâm"><TextField value={f.centerName} onChange={v => set('centerName', v)} /></Field>
          <Field label="Slogan"><TextField value={f.tagline} onChange={v => set('tagline', v)} /></Field>
        </div>
      </Block>

      <Block title="Tài khoản nhận học phí" sub="Dùng để tạo QR & nội dung chuyển khoản" icon={Icons.Wallet}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          <Field label="Ngân hàng"><TextField value={f.bankName} onChange={v => set('bankName', v)} /></Field>
          <Field label="Số tài khoản"><TextField value={f.bankAcct} onChange={v => set('bankAcct', v)} /></Field>
          <Field label="Chủ tài khoản"><TextField value={f.bankHolder} onChange={v => set('bankHolder', v)} /></Field>
        </div>
        <div style={{ display: 'flex', gap: 9, marginTop: 14, padding: '11px 13px', borderRadius: 11, background: 'var(--surface-2)', border: '1px solid var(--line)', fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
          <Icons.Zalo size={17} style={{ color: 'var(--zalo)', flex: 'none', marginTop: 1 }} />
          <span><b>Zalo OA:</b> {f.zaloOA} — tài khoản chính thức dùng để đăng nhắc lịch & gửi hóa đơn vào nhóm lớp. (Kết nối thật ở phần backend của bạn.)</span>
        </div>
      </Block>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Block title="Giáo viên" sub={`${f.teachers.length} người`} icon={Icons.User}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {f.teachers.map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 12px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
                <Avatar name={t} color={_D2.avatarColor(t)} initials={_D2.initials(t)} size={30} />
                <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{t}</span>
                <Icons.ChevR size={15} style={{ color: 'var(--ink-3)' }} />
              </div>
            ))}
            <button className="btn ghost sm" style={{ marginTop: 4 }}><Icons.Plus size={15} /> Thêm giáo viên</button>
          </div>
        </Block>
        <Block title="Cơ sở" sub={`${f.campuses.length} địa điểm`} icon={Icons.Building}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {f.campuses.map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 12px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: _D2.campusColor(c) + '1A', color: _D2.campusColor(c), display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Building size={15} /></span>
                <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{c}</span>
                <Icons.ChevR size={15} style={{ color: 'var(--ink-3)' }} />
              </div>
            ))}
            <button className="btn ghost sm" style={{ marginTop: 4 }}><Icons.Plus size={15} /> Thêm cơ sở</button>
          </div>
        </Block>
      </div>

      <div style={{ position: 'sticky', bottom: 12, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="btn primary" onClick={save} disabled={!dirty} style={{ background: dirty ? 'var(--accent)' : 'var(--line)', opacity: dirty ? 1 : .7, boxShadow: dirty ? undefined : 'none' }}><Icons.Check size={16} /> Lưu thay đổi</button>
      </div>
    </div>
  );
}

Object.assign(window, { Reconciliation, SettingsView });
