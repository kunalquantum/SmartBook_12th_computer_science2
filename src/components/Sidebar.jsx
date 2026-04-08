import { motion } from 'framer-motion'

const icons = ['⬡', '◈', '▣', '⬡', '◎']

export default function Sidebar({ chapters, active, onSelect }) {
  return (
    <aside style={{
      width: 220, minWidth: 220, height: '100vh',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '24px 0', gap: 4,
      overflowY: 'auto',
    }}>
      <div style={{ padding: '0 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div className="label" style={{ color: 'var(--accent)', marginBottom: 4 }}>CS-I Simulator</div>
        <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 16, lineHeight: 1.2 }}>
          HSC Board<br/>
          <span style={{ color: 'var(--text2)', fontWeight: 400, fontSize: 13 }}>Maharashtra · 2025–26</span>
        </div>
      </div>

      <div style={{ padding: '16px 12px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {chapters.map((ch, i) => {
          const isActive = ch.id === active
          return (
            <motion.button
              key={ch.id}
              onClick={() => onSelect(ch.id)}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              style={{
                width: '100%', textAlign: 'left',
                padding: '10px 12px', borderRadius: 'var(--r)',
                background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
                border: isActive ? '1px solid rgba(0,212,255,0.25)' : '1px solid transparent',
                color: isActive ? 'var(--text)' : 'var(--text2)',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: isActive ? 'var(--accent)' : 'var(--text3)', fontSize: 14 }}>{icons[i]}</span>
                <div>
                  <div className="label" style={{ color: isActive ? 'var(--accent)' : 'var(--text3)' }}>{ch.code}</div>
                  <div style={{ fontFamily: 'var(--display)', fontWeight: 600, fontSize: 12, marginTop: 2 }}>{ch.title}</div>
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>

      <div style={{ marginTop: 'auto', padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
        <div className="label">Interactive Lab</div>
        <div style={{ color: 'var(--text3)', fontSize: 11, marginTop: 4 }}>All simulators are parametric and real-time.</div>
      </div>
    </aside>
  )
}
