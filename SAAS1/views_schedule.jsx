/* EngoNow — Weekly timetable + simplified Zalo schedule reminders */
const { useState: useStateSched } = React;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL = { Mon: 'Thứ 2', Tue: 'Thứ 3', Wed: 'Thứ 4', Thu: 'Thứ 5', Fri: 'Thứ 6', Sat: 'Thứ 7', Sun: 'Chủ nhật' };
const TODAY = 'Tue';
const TOMORROW = 'Wed';

/* ---------- Reusable weekly timetable grid (classes + extra slots) ---------- */
function buildBlocks(classes, slots) {
  const blocks = [];
  classes.forEach(c => c.days.forEach(day => blocks.push({ id: c.id + day, day, start: c.start, end: c.end, name: c.name, room: c.room, color: c.color })));
  (slots || []).forEach(s => { const c = classes.find(x => x.id === s.classId); blocks.push({ id: s.id, day: s.day, start: s.start, end: s.end, name: s.name || (c ? c.name : 'Buổi học'), room: s.room, color: c ? c.color : '#6C5CE7', custom: true }); });
  return blocks;
}
function WeeklyTimetable({ classes, slots, highlightDay }) {
  useStore();
  const blocks = buildBlocks(classes, slots);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10 }}>
      {DAYS.map(day => {
        const todays = blocks.filter(b => b.day === day).sort((a, b) => a.start.localeCompare(b.start));
        const isToday = day === (highlightDay || TODAY);
        const weekend = day === 'Sat' || day === 'Sun';
        return (
          <div key={day} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ textAlign: 'center', padding: '7px 0', borderRadius: 9, background: isToday ? 'var(--accent)' : (weekend ? 'var(--surface-2)' : 'transparent'), color: isToday ? '#fff' : 'var(--ink-2)', fontWeight: 700, fontSize: 12.5 }}>
              {day}{isToday && <span style={{ display: 'block', fontSize: 9.5, fontWeight: 600, opacity: .85 }}>TODAY</span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 90 }}>
              {todays.length === 0 && <div style={{ flex: 1, border: '1.5px dashed var(--line)', borderRadius: 11, minHeight: 70 }}></div>}
              {todays.map(c => (
                <div key={c.id} style={{ position: 'relative', background: c.color + '14', borderLeft: `3px solid ${c.color}`, borderRadius: '0 11px 11px 0', padding: '9px 10px' }}>
                  <div className="tnum" style={{ fontSize: 11.5, fontWeight: 800, color: c.color }}>{c.start}–{c.end}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)', marginTop: 3, lineHeight: 1.25 }}>{c.name}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 3 }}>{c.room}</div>
                  {c.custom && <button onClick={() => STORE.removeSlot(c.id)} title="Xóa buổi" style={{ position: 'absolute', top: 6, right: 6, width: 18, height: 18, borderRadius: 6, border: 'none', background: 'var(--surface)', color: 'var(--ink-3)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><Icons.X size={12} /></button>}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Zalo reminder message (Vietnamese, single clear format) ---------- */
function scheduleMessage(c) {
  if (!c.days.includes(TOMORROW)) {
    const next = c.days[0];
    return `📅 ${c.name}\nNgày mai không có buổi học. Buổi tới: ${DAY_FULL[next]}, ${c.start}–${c.end} tại ${c.room}.\n— EngoNow`;
  }
  return `📅 Nhắc lịch — ${DAY_FULL[TOMORROW]}\n${c.name}\n🕕 ${c.start}–${c.end} · phòng ${c.room}\nGiáo viên: ${c.teacher}\nCác em nhớ mang đủ tài liệu nhé! 🌟\n— EngoNow`;
}

/* ============ ADMIN SCHEDULE VIEW ============ */
function ScheduleView() {
  useStore();
  const [autoOn, setAutoOn] = useStateSched(true);
  const [sendAt, setSendAt] = useStateSched('20:00');
  const [groupId, setGroupId] = useStateSched(CLASSES[0].id);

  const group = CLASSES.find(c => c.id === groupId) || CLASSES[0];
  const msg = scheduleMessage(group);
  const tomorrowClasses = CLASSES.filter(c => c.days.includes(TOMORROW)).length;
  const postNow = () => window.toast(`Đã đăng lịch vào ${group.zalo}`);

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Timetable */}
      <div className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Thời khóa biểu tuần</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-3)' }}>Tất cả lớp · ngày & giờ theo từng trình độ</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {CLASSES.map(c => (
                <span key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--ink-2)', fontWeight: 600 }}>
                  <i style={{ width: 9, height: 9, borderRadius: 3, background: c.color }}></i>{c.program}
                </span>
              ))}
            </div>
            <button className="btn primary" onClick={() => window.UI.open('addSlot')}><Icons.Plus size={16} /> Thêm lịch học</button>
          </div>
        </div>
        <WeeklyTimetable classes={CLASSES} slots={STORE.scheduleSlots} />
      </div>

      {/* Zalo auto reminder — simplified */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16, alignItems: 'start' }}>
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--zalo)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Zalo size={20} /></span>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Tự động nhắc lịch qua Zalo</h3>
                <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--ink-3)' }}>Bot đăng lịch buổi học vào nhóm Zalo của từng lớp</p>
              </div>
            </div>
            <Toggle on={autoOn} onClick={() => setAutoOn(v => !v)} />
          </div>

          {/* one plain sentence */}
          <div style={{ display: 'flex', gap: 11, padding: '14px 15px', marginTop: 18, borderRadius: 12, background: autoOn ? 'var(--accent-soft)' : 'var(--surface-2)', border: '1px solid var(--line)', transition: 'background .2s' }}>
            <span style={{ width: 26, height: 26, borderRadius: 8, background: autoOn ? 'var(--accent)' : 'var(--ink-3)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Clock size={15} /></span>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--ink-2)' }}>
              {autoOn
                ? <>Mỗi tối <b>lúc {sendAt}</b>, bot tự đăng lịch buổi học <b>ngày mai</b> vào nhóm Zalo của mỗi lớp. Thầy và phụ huynh đều thấy — <b>không cần cài app</b>.</>
                : <>Đang tắt — bạn sẽ tự đăng lịch thủ công vào nhóm Zalo.</>}
            </p>
          </div>

          {/* single setting + group list */}
          <div style={{ opacity: autoOn ? 1 : .4, pointerEvents: autoOn ? 'auto' : 'none', transition: 'opacity .2s', marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--line)' }}>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-2)' }}>Giờ gửi mỗi tối</span>
              <select className="focusable" value={sendAt} onChange={e => setSendAt(e.target.value)} style={{ height: 38, border: '1px solid var(--line)', borderRadius: 9, padding: '0 12px', fontSize: 13.5, fontWeight: 700, color: 'var(--ink)', background: 'var(--surface)', cursor: 'pointer' }}>
                {['18:00', '19:00', '20:00', '21:00'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', margin: '18px 0 9px', textTransform: 'uppercase', letterSpacing: '.4px' }}>Nhóm Zalo · mỗi lớp 1 nhóm</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {CLASSES.map(c => {
                const members = STUDENTS.filter(s => s.classId === c.id).length;
                return (
                <div key={c.id} onClick={() => setGroupId(c.id)} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 12px', borderRadius: 11, cursor: 'pointer', border: `1.5px solid ${groupId === c.id ? c.color : 'var(--line)'}`, background: groupId === c.id ? c.color + '10' : 'var(--surface)' }}>
                  <span style={{ width: 30, height: 30, borderRadius: 8, background: c.color, color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icons.Zalo size={15} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.zalo}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>1 giáo viên + {members} phụ huynh</div>
                  </div>
                  <span className="badge" style={{ background: c.color + '18', color: c.color }}><span className="dot" style={{ background: c.color }}></span>Bật</span>
                </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.4px' }}>Xem trước tin nhắn</div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: group.color, flex: 'none' }}></span>{group.zalo}</div>
          <div style={{ background: '#EAF2FF', border: '1px solid #D6E4FF', borderRadius: '4px 16px 16px 16px', padding: '14px 15px', fontSize: 13, lineHeight: 1.6, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>
            {msg}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 10, fontSize: 11.5, color: 'var(--ink-3)' }}>
            <Icons.Zalo size={14} /> Tự gửi bởi EngoNow Bot
          </div>
          <button className="btn zalo" style={{ width: '100%', marginTop: 14 }} onClick={postNow}><Icons.Send size={16} /> Đăng thử ngay</button>

          {autoOn && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, padding: '12px 14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--paid)', flex: 'none' }}></span>
              <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>Lần đăng kế tiếp: <b>Tối nay {sendAt}</b> · {tomorrowClasses} lớp có buổi ngày mai</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============ TEACHER SCHEDULE ============ */
function TeacherSchedule() {
  useStore();
  const myName = 'Mr. David Nguyen';
  const mine = CLASSES.filter(c => c.teacher === myName);
  const teaching = mine.length ? mine : CLASSES;
  const teachIds = teaching.map(c => c.id);
  const mySlots = (STORE.scheduleSlots || []).filter(s => teachIds.includes(s.classId));
  const todayClasses = CLASSES.filter(c => c.days.includes(TODAY)).sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="view-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* today */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 20, background: 'linear-gradient(120deg, var(--accent-soft), var(--surface))', gridColumn: 'span 1' }}>
          <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Hôm nay · {DAY_FULL[TODAY]}, 1 Jun</div>
          <div className="tnum" style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>{todayClasses.length}</div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 600 }}>buổi học hôm nay</div>
        </div>
        <div className="card" style={{ padding: 20, gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)' }}>Buổi học hôm nay</div>
          {todayClasses.length === 0 && <div style={{ fontSize: 13, color: 'var(--ink-3)' }}>Hôm nay không có lớp — nghỉ ngơi nhé! 🌿</div>}
          {todayClasses.map(c => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 11, background: 'var(--surface-2)', borderLeft: `3px solid ${c.color}` }}>
              <div className="tnum" style={{ fontSize: 13.5, fontWeight: 800, color: c.color, minWidth: 92 }}>{c.start}–{c.end}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{c.room} · {c.campus}</div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--ink-2)', fontWeight: 600 }}>{c.teacher === myName ? 'Bạn' : c.teacher}</span>
            </div>
          ))}
        </div>
      </div>

      {/* full week */}
      <div className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Lịch dạy của tôi</h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-3)' }}>Thời khóa biểu dạy trong tuần</p>
          </div>
        </div>
        <WeeklyTimetable classes={teaching} slots={mySlots} />
      </div>
    </div>
  );
}

/* ---------- Toggle switch ---------- */
function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} style={{ width: 46, height: 27, borderRadius: 999, border: 'none', background: on ? 'var(--zalo)' : 'var(--line)', position: 'relative', transition: 'background .18s', flex: 'none', cursor: 'pointer' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 22 : 3, width: 21, height: 21, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.25)', transition: 'left .18s' }}></span>
    </button>
  );
}

Object.assign(window, { WeeklyTimetable, ScheduleView, TeacherSchedule });
