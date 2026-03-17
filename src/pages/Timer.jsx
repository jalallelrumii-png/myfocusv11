import { useStore } from '../store'
import { useTokens, fmt, Card, SectionLabel } from '../components/ui'
import { resumeAudio } from '../lib/sound'

export function TimerPage() {
  const {
    mode, setMode,
    timerRunning, secondsLeft, totalSeconds,
    currentTask, setCurrentTask,
    sessionCount, totalFocusMinutes, streak,
    sessions, startTimer, pauseTimer, stopTimer,
    deepWorkMinutes, setDeepWorkMinutes,
    darkMode, navigate, userName, toggleDarkMode,
  } = useStore()
  const T = useTokens(darkMode)

  const pct    = totalSeconds > 0 ? (1 - secondsLeft / totalSeconds) : 0
  const r      = 72
  const circ   = 2 * Math.PI * r
  const offset = circ * (1 - pct)

  const ringColor  = mode === 'break' ? T.amber : T.teal
  const ringColor2 = mode === 'break' ? T.amber2 : T.teal2

  const hour = new Date().getHours()
  const greeting = hour < 11 ? 'Selamat Pagi ☀️' : hour < 15 ? 'Selamat Siang 🌤' : hour < 18 ? 'Selamat Sore 🌅' : 'Selamat Malam 🌙'
  const modeLabel = { pomodoro:'Pomodoro · 25m', deepwork:`Deep Work · ${deepWorkMinutes}m`, break:'Istirahat · 5m' }

  return (
    <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", background:T.bg, maxWidth:430, margin:'0 auto', paddingBottom:80, transition:'background 0.3s' }}>

      {/* Header */}
      <div style={{ background:`linear-gradient(160deg,${T.cream} 0%,${T.bg} 100%)`, padding:'48px 20px 14px', borderBottom:`1px solid ${T.line}` }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontSize:10, color:T.muted, letterSpacing:1 }}>{greeting}{userName?`, ${userName}`:''}</div>
            <div style={{ fontFamily:"'Crimson Pro',serif", fontSize:22, color:T.ink, lineHeight:1.2, marginTop:1 }}>
              Waktunya <em style={{ fontStyle:'italic', color:T.teal }}>Fokus</em>
            </div>
          </div>
          <div style={{ display:'flex', gap:6, alignItems:'center' }}>
            <button onClick={toggleDarkMode} style={{ width:32, height:32, borderRadius:10, background:T.tealBg, border:`1px solid ${T.tealLine}`, cursor:'pointer', fontSize:15, display:'flex', alignItems:'center', justifyContent:'center' }}>
              {darkMode ? '☀️' : '🌙'}
            </button>
            <div style={{ background:T.amberBg, border:`1px solid ${T.amberLine}`, borderRadius:20, padding:'4px 10px', display:'flex', alignItems:'center', gap:4 }}>
              <span style={{ fontSize:13 }}>🔥</span>
              <span style={{ fontSize:12, fontWeight:800, color:T.amber }}>{streak}</span>
              <span style={{ fontSize:9, color:T.muted }}>hari</span>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ display:'flex', gap:6, marginTop:10 }}>
          {[
            { val:sessionCount, lbl:'Sesi', color:T.teal },
            { val:fmt.mins(totalFocusMinutes), lbl:'Fokus', color:T.amber },
            { val:sessions.length > 0 ? sessions[sessions.length-1].time : '—', lbl:'Terakhir', color:T.slate },
          ].map(s => (
            <div key={s.lbl} style={{ flex:1, background:T.white, borderRadius:12, padding:'8px 6px', textAlign:'center', border:`1px solid ${T.line}` }}>
              <div style={{ fontFamily:"'Crimson Pro',serif", fontSize:16, color:s.color, fontWeight:600, lineHeight:1 }}>{s.val}</div>
              <div style={{ fontSize:8, color:T.muted, letterSpacing:1, textTransform:'uppercase', marginTop:2 }}>{s.lbl}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:'14px 20px 0' }}>

        {/* Mode chips */}
        <div style={{ display:'flex', gap:6, marginBottom:12 }}>
          {[{key:'pomodoro',label:'🍅 Pomodoro'},{key:'deepwork',label:'🎯 Deep Work'},{key:'break',label:'☕ Istirahat'}].map(m => (
            <button key={m.key} onClick={()=>setMode(m.key)}
              style={{ flex:1, padding:'7px 4px', borderRadius:12, border:`1.5px solid ${mode===m.key?T.teal:T.line}`, background:mode===m.key?T.teal:T.white, color:mode===m.key?'#fff':T.slate, fontSize:10, fontWeight:700, cursor:'pointer', transition:'all 0.2s' }}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Deep work duration */}
        {mode === 'deepwork' && !timerRunning && (
          <div style={{ background:T.amberBg, border:`1px solid ${T.amberLine}`, borderRadius:12, padding:'8px 14px', marginBottom:12, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ fontSize:11, color:T.slate }}>Durasi:</div>
            <div style={{ display:'flex', gap:6 }}>
              {[25,45,50,90].map(m => (
                <button key={m} onClick={()=>setDeepWorkMinutes(m)}
                  style={{ width:34, height:26, borderRadius:8, border:`1.5px solid ${deepWorkMinutes===m?T.amber:T.amberLine}`, background:deepWorkMinutes===m?T.amber:'transparent', color:deepWorkMinutes===m?'#fff':T.amber, fontSize:10, fontWeight:700, cursor:'pointer' }}>
                  {m}m
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Timer card — ring kiri, kontrol kanan */}
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:12, background:T.white, borderRadius:20, padding:'14px', border:`1px solid ${T.line}`, boxShadow:`0 2px 12px rgba(44,36,22,0.05)` }}>
          {/* Ring */}
          <div style={{ position:'relative', width:160, height:160, flexShrink:0 }}>
            <svg width="160" height="160" viewBox="0 0 172 172" style={{ transform:'rotate(-90deg)', position:'absolute', top:0, left:0, width:'100%', height:'100%' }}>
              <circle cx="86" cy="86" r={r} fill="none" stroke={T.line} strokeWidth="7"/>
              <circle cx="86" cy="86" r={r} fill="none"
                stroke="url(#timerGrad)" strokeWidth="7"
                strokeDasharray={circ} strokeDashoffset={offset}
                strokeLinecap="round"
                style={{ transition:timerRunning?'stroke-dashoffset 1s linear':'stroke-dashoffset 0.4s ease' }}
              />
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={ringColor}/>
                  <stop offset="100%" stopColor={ringColor2}/>
                </linearGradient>
              </defs>
            </svg>
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <div style={{ fontFamily:"'Crimson Pro',serif", fontSize:36, color:T.ink, fontWeight:600, lineHeight:1, letterSpacing:-1 }}>
                {fmt.time(secondsLeft)}
              </div>
              <div style={{ fontSize:8, color:T.muted, letterSpacing:1.5, textTransform:'uppercase', marginTop:3 }}>{modeLabel[mode]}</div>
              {timerRunning && <div style={{ fontSize:8, color:T.teal, fontWeight:600, marginTop:3, animation:'pulse 2s ease-in-out infinite' }}>● fokus</div>}
            </div>
          </div>

          {/* Kanan: kontrol + task */}
          <div style={{ flex:1, display:'flex', flexDirection:'column', gap:10 }}>
            <div style={{ display:'flex', gap:8, justifyContent:'center', alignItems:'center' }}>
              <button onClick={stopTimer} style={{ width:36, height:36, borderRadius:11, background:T.bg2, border:`1.5px solid ${T.line}`, cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center' }}>⏹</button>
              <button onClick={()=>{ resumeAudio(); timerRunning ? pauseTimer() : startTimer() }}
                style={{ width:54, height:54, borderRadius:16, background:`linear-gradient(135deg,${T.teal},${T.teal2})`, border:'none', cursor:'pointer', fontSize:22, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 6px 18px ${T.teal}44` }}>
                {timerRunning ? '⏸' : '▶️'}
              </button>
              <button onClick={()=>{ stopTimer(); setMode('break') }} style={{ width:36, height:36, borderRadius:11, background:T.amberBg, border:`1.5px solid ${T.amberLine}`, cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center' }}>☕</button>
            </div>
            <div>
              <div style={{ fontSize:9, fontWeight:700, letterSpacing:1.5, color:T.muted, textTransform:'uppercase', marginBottom:4 }}>Mengerjakan</div>
              <input value={currentTask} onChange={e=>setCurrentTask(e.target.value)}
                placeholder="Apa yang dikerjakan?"
                style={{ width:'100%', background:T.bg, border:`1.5px solid ${T.line}`, borderRadius:10, padding:'8px 10px', fontSize:11, color:T.ink, outline:'none', fontFamily:"'Plus Jakarta Sans',sans-serif" }}/>
            </div>
          </div>
        </div>

        {/* Sessions / empty state */}
        {sessions.length > 0 ? (
          <>
            <SectionLabel action={sessions.length>3?'Semua →':''} onAction={()=>navigate('stats')}>
              Sesi Hari Ini
            </SectionLabel>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {sessions.slice(-3).reverse().map((s,i) => (
                <Card key={i} style={{ padding:'10px 12px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:32, height:32, background:s.mode==='pomodoro'?T.tealBg:T.amberBg, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, flexShrink:0 }}>
                      {s.mode==='pomodoro'?'🍅':'🎯'}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12, fontWeight:700, color:T.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.task}</div>
                      <div style={{ fontSize:10, color:T.muted, marginTop:1 }}>{s.time} · {s.duration} menit</div>
                    </div>
                    <div style={{ fontSize:10, fontWeight:600, color:T.teal, background:T.tealBg, padding:'2px 7px', borderRadius:7, flexShrink:0 }}>+{s.duration}m</div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <div style={{ display:'flex', alignItems:'center', gap:12, background:T.white, borderRadius:14, padding:'12px 14px', border:`1px solid ${T.line}` }}>
            <div style={{ fontSize:26, flexShrink:0 }}>🌱</div>
            <div>
              <div style={{ fontFamily:"'Crimson Pro',serif", fontSize:14, color:T.ink, marginBottom:2 }}>Mulai Sesi Pertamamu</div>
              <div style={{ fontSize:11, color:T.muted }}>Tekan ▶️ untuk mulai. Sesi tercatat otomatis.</div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
