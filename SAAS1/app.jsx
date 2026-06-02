/* EngoNow — App shell, sidebar, topbar, role switch, Tweaks */
const { useState, useEffect } = React;

const NAV = [
  { id: 'dashboard',   label: 'Dashboard',   icon: Icons.Dashboard },
  { id: 'students',    label: 'Students',     icon: Icons.Students },
  { id: 'collections', label: 'Collections',  icon: Icons.Bell, badge: () => derive.overdue().length + derive.due().length },
  { id: 'payments',    label: 'Payments',     icon: Icons.Wallet, badge: () => STORE.pending.length },
  { id: 'schedule',    label: 'Schedule',     icon: Icons.Calendar },
  { id: 'classes',     label: 'Classes',      icon: Icons.Classes },
  { id: 'reports',     label: 'Reports',      icon: Icons.Chart },
  { id: 'settings',    label: 'Settings',     icon: Icons.Settings },
];

const PAGE_META = {
  dashboard:   { title: 'Dashboard',  sub: 'Tuesday, June 1 · An overview of tuition & collections' },
  students:    { title: 'Students',    sub: 'Track who has paid, who owes, and who is overdue' },
  collections: { title: 'Collections', sub: 'Find unpaid students and send reminders in seconds' },
  payments:    { title: 'Payments & reconciliation', sub: 'Match incoming bank transfers to invoices' },
  schedule:    { title: 'Schedule',    sub: 'Weekly timetable & automatic Zalo class reminders' },
  classes:     { title: 'Classes',     sub: 'Fee collection progress across all active classes' },
  reports:     { title: 'Reports',     sub: 'Revenue, collection rate and outstanding analysis' },
  settings:    { title: 'Settings',    sub: 'Center info, bank account, teachers & campuses' },
  detail:      { title: 'Student',     sub: 'Payment history & invoice details' },
  teacherSchedule: { title: 'My timetable', sub: 'Your weekly teaching schedule' },
  teacherStudents: { title: 'Students', sub: 'Class roster, attendance & parent contacts' },
  teacherClasses: { title: 'My Classes', sub: 'Your classes, schedules & class Zalo groups' },
  teacherOneOne: { title: 'Lớp 1-1', sub: 'Lịch tự do · ghi nhận giờ thực học & giờ cần bù' },
};

const THEMES = {
  blue:   { accent: '#2F6BFF', deep: '#16235A', soft: '#EAF1FF' },
  coral:  { accent: '#FF5B52', deep: '#5E1A16', soft: '#FFEDEB' },
  teal:   { accent: '#0FA697', deep: '#0E4B45', soft: '#E1F6F3' },
  violet: { accent: '#6C5CE7', deep: '#2A2160', soft: '#EEEAFD' },
};

function Sidebar({ route, goto, dark, role }) {
  const navItems = role === 'teacher'
    ? [{ id: 'schedule', label: 'Timetable', icon: Icons.Calendar }, { id: 'classes', label: 'My Classes', icon: Icons.Classes }, { id: 'students', label: 'Students', icon: Icons.Students }, { id: 'oneone', label: 'Lớp 1-1', icon: Icons.Clock }]
    : NAV;
  return (
    <aside style={{
      width: 244, flex: 'none', padding: '20px 14px', display: 'flex', flexDirection: 'column', gap: 6,
      background: dark ? 'linear-gradient(180deg,#1B2C66,#16235A)' : 'var(--surface)',
      borderRight: dark ? 'none' : '1px solid var(--line)', color: dark ? '#fff' : 'var(--ink)',
    }}>
      {/* logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '4px 8px 18px' }}>
        <span style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, var(--brand-coral), #FF8A4C)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 20, boxShadow: '0 6px 14px -4px rgba(255,91,82,.6)' }}>E</span>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-.3px', lineHeight: 1 }}>EngoNow</div>
          <div style={{ fontSize: 10.5, color: dark ? 'rgba(255,255,255,.55)' : 'var(--ink-3)', fontWeight: 600, marginTop: 2 }}>Tuition Manager</div>
        </div>
      </div>

      {navItems.map(n => {
        const on = route === n.id || (route === 'detail' && n.id === 'students') || (route === 'oneDetail' && n.id === 'oneone');
        const badge = n.badge ? n.badge() : null;
        return (
          <button key={n.id} onClick={() => goto(n.id)} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 11, border: 'none',
            background: on ? (dark ? 'rgba(255,255,255,.14)' : 'var(--accent-soft)') : 'transparent',
            color: on ? (dark ? '#fff' : 'var(--accent)') : (dark ? 'rgba(255,255,255,.72)' : 'var(--ink-2)'),
            fontSize: 14, fontWeight: on ? 700 : 600, textAlign: 'left', transition: 'all .14s', position: 'relative',
          }}
            onMouseEnter={e => { if (!on) e.currentTarget.style.background = dark ? 'rgba(255,255,255,.07)' : 'var(--surface-2)'; }}
            onMouseLeave={e => { if (!on) e.currentTarget.style.background = 'transparent'; }}>
            <n.icon size={19} />
            <span style={{ flex: 1 }}>{n.label}</span>
            {badge ? <span className="tnum" style={{ fontSize: 11.5, fontWeight: 700, background: 'var(--overdue)', color: '#fff', borderRadius: 999, padding: '2px 8px', minWidth: 22, textAlign: 'center' }}>{badge}</span> : null}
          </button>
        );
      })}

      <div style={{ flex: 1 }}></div>

      {/* campus selector */}
      <div style={{ padding: '12px', borderRadius: 13, background: dark ? 'rgba(255,255,255,.08)' : 'var(--surface-2)', border: dark ? 'none' : '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ width: 32, height: 32, borderRadius: 9, background: dark ? 'rgba(255,255,255,.14)' : 'var(--accent-soft)', color: dark ? '#fff' : 'var(--accent)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Building size={17} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 9.5, color: dark ? 'rgba(255,255,255,.5)' : 'var(--ink-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.4px' }}>Campus</div>
          <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Phùng Tá Chu</div>
        </div>
        <Icons.ChevD size={15} style={{ opacity: .5 }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 6px' }}>
        <Avatar name="Admin" color="var(--brand-navy)" initials="HT" size={34} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>Hồng Thắm</div>
          <div style={{ fontSize: 11, color: dark ? 'rgba(255,255,255,.55)' : 'var(--ink-3)' }}>Accountant</div>
        </div>
        <Icons.Logout size={17} style={{ opacity: .5 }} />
      </div>
    </aside>
  );
}

function Topbar({ title, sub, role, setRole, route }) {
  const action = role === 'admin' && route === 'dashboard';
  return (
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', gap: 16, flexWrap: 'wrap' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, letterSpacing: '-.5px' }}>{title}</h1>
        <p style={{ margin: '3px 0 0', fontSize: 13.5, color: 'var(--ink-3)' }}>{sub}</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, padding: '4px 5px 4px 11px' }}>
          <span style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>View as</span>
          <Segmented value={role} onChange={setRole} options={[
            { value: 'admin', label: 'Admin' }, { value: 'teacher', label: 'Teacher' }, { value: 'parent', label: 'Parent' },
          ]} />
        </div>
        {action && <button className="btn primary" onClick={() => window.UI.open('addStudent')}><Icons.Plus size={17} /> Thêm học sinh</button>}
      </div>
    </header>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  useStore();
  const [route, setRoute] = useState('dashboard');
  const [studentId, setStudentId] = useState(null);
  const [role, setRole] = useState('admin');
  const [modal, setModal] = useState(null);
  window.UI = { open: (type, props) => setModal({ type, props }), close: () => setModal(null) };

  const theme = THEMES[t.theme] || THEMES.blue;
  const dark = t.sidebar === 'deep';
  const pad = t.density === 'comfy' ? 32 : 24;

  // apply theme vars
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--accent', theme.accent);
    r.setProperty('--accent-deep', theme.deep);
    r.setProperty('--accent-soft', theme.soft);
    r.setProperty('--display', t.headingFont === 'serif' ? "'Fraunces', Georgia, serif" : "'Plus Jakarta Sans', system-ui, sans-serif");
  }, [t.theme, t.headingFont]);

  const goto = (r) => { setRoute(r); setStudentId(null); };
  const openStudent = (id) => { setStudentId(id); setRoute('detail'); };
  const openOne = (id) => { setStudentId(id); setRoute('oneDetail'); };
  const handleRole = (r) => { setRole(r); setStudentId(null); setRoute(r === 'teacher' ? 'schedule' : 'dashboard'); };

  // Parent role = full-screen mobile
  if (role === 'parent') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', padding: '22px 20px 40px', gap: 18 }}>
        <div style={{ width: '100%', maxWidth: 900, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>Parent app</h1>
            <p style={{ margin: '3px 0 0', fontSize: 13.5, color: 'var(--ink-3)' }}>How parents view invoices & pay online</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, padding: '4px 5px 4px 11px' }}>
            <span style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>View as</span>
            <Segmented value={role} onChange={handleRole} options={[{ value: 'admin', label: 'Admin' }, { value: 'teacher', label: 'Teacher' }, { value: 'parent', label: 'Parent' }]} />
          </div>
        </div>
        <ParentApp />
        <TweaksUI t={t} setTweak={setTweak} />
        <ToastHost />
        <ModalHost modal={modal} onClose={() => setModal(null)} />
      </div>
    );
  }

  let content;
  if (role === 'teacher') {
    if (route === 'detail') content = <TeacherStudentDetail studentId={studentId} onBack={() => goto('students')} />;
    else if (route === 'students') content = <TeacherRoster onOpenStudent={openStudent} />;
    else if (route === 'classes') content = <TeacherClasses />;
    else if (route === 'oneone') content = <OneOneList onOpen={openOne} />;
    else if (route === 'oneDetail') content = <OneOneDetail studentId={studentId} onBack={() => goto('oneone')} />;
    else content = <TeacherSchedule />;
  } else {
    if (route === 'dashboard') content = <Dashboard onOpenStudent={openStudent} goto={goto} />;
    else if (route === 'students') content = <Students onOpenStudent={openStudent} goto={goto} />;
    else if (route === 'detail') content = <StudentDetail studentId={studentId} onBack={() => goto('students')} goto={goto} />;
    else if (route === 'collections') content = <Collections />;
    else if (route === 'payments') content = <Reconciliation />;
    else if (route === 'schedule') content = <ScheduleView />;
    else if (route === 'classes') content = <Classes goto={goto} />;
    else if (route === 'reports') content = <Reports />;
    else if (route === 'settings') content = <SettingsView />;
  }

  let pageRoute = route;
  if (role === 'teacher') {
    if (route === 'schedule' || route === 'dashboard') pageRoute = 'teacherSchedule';
    else if (route === 'students') pageRoute = 'teacherStudents';
    else if (route === 'classes') pageRoute = 'teacherClasses';
    else if (route === 'oneone' || route === 'oneDetail') pageRoute = 'teacherOneOne';
  }
  const meta = PAGE_META[pageRoute] || PAGE_META.dashboard;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar route={route} goto={goto} dark={dark} role={role} />
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar title={meta.title} sub={meta.sub} role={role} setRole={handleRole} route={route} />
        <div style={{ padding: `0 ${pad}px ${pad}px`, flex: 1 }}>{content}</div>
      </main>
      <TweaksUI t={t} setTweak={setTweak} />
      <ToastHost />
      <ModalHost modal={modal} onClose={() => setModal(null)} />
    </div>
  );
}

function TweaksUI({ t, setTweak }) {
  return (
    <TweaksPanel>
      <TweakSection label="Theme color" />
      <div style={{ display: 'flex', gap: 9, padding: '2px 0 4px' }}>
        {[['blue', '#2F6BFF'], ['coral', '#FF5B52'], ['teal', '#0FA697'], ['violet', '#6C5CE7']].map(([k, col]) => (
          <button key={k} onClick={() => setTweak('theme', k)} title={k} style={{
            width: 38, height: 38, borderRadius: 11, background: col, border: 'none', cursor: 'pointer',
            boxShadow: t.theme === k ? `0 0 0 3px #fff, 0 0 0 5px ${col}` : 'none', transition: 'box-shadow .15s',
          }}></button>
        ))}
      </div>
      <TweakSection label="Sidebar" />
      <TweakRadio label="Style" value={t.sidebar} options={['light', 'deep']} onChange={(v) => setTweak('sidebar', v)} />
      <TweakSection label="Layout" />
      <TweakRadio label="Density" value={t.density} options={['regular', 'comfy']} onChange={(v) => setTweak('density', v)} />
      <TweakRadio label="Headings" value={t.headingFont} options={['sans', 'serif']} onChange={(v) => setTweak('headingFont', v)} />
    </TweaksPanel>
  );
}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "blue",
  "sidebar": "light",
  "density": "regular",
  "headingFont": "sans"
}/*EDITMODE-END*/;

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
