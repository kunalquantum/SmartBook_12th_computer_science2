import { motion } from 'framer-motion'

export function PageHeader({ code, title, sub }) {
  return (
    <div style={{ padding: '20px 28px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 16 }}>
      <div>
        <div className="label" style={{ color: 'var(--accent)' }}>{code}</div>
        <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 20, lineHeight: 1.2 }}>{title}</div>
        <div style={{ color: 'var(--text2)', fontSize: 12, marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  )
}

export function Panel({ title, children, style = {} }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--r2)', overflow: 'hidden', ...style
    }}>
      {title && (
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
          <span className="label">{title}</span>
        </div>
      )}
      <div style={{ padding: 16 }}>{children}</div>
    </div>
  )
}

export function Slider({ label, min, max, step = 1, value, onChange, unit = '' }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span className="label">{label}</span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--accent)' }}>{value}{unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer', height: 3 }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ color: 'var(--text3)', fontSize: 10 }}>{min}</span>
        <span style={{ color: 'var(--text3)', fontSize: 10 }}>{max}</span>
      </div>
    </div>
  )
}

export function InfoBadge({ label, value, accent = false }) {
  return (
    <div style={{
      padding: '8px 12px', borderRadius: 'var(--r)',
      background: accent ? 'rgba(0,212,255,0.06)' : 'rgba(255,255,255,0.03)',
      border: `1px solid ${accent ? 'rgba(0,212,255,0.2)' : 'var(--border)'}`,
      display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 80
    }}>
      <span className="label">{label}</span>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: accent ? 'var(--accent)' : 'var(--text)' }}>{value}</span>
    </div>
  )
}

export function TabBar({ tabs, active, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4, padding: '0 28px', borderBottom: '1px solid var(--border)' }}>
      {tabs.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          style={{
            padding: '10px 16px', fontSize: 12, fontFamily: 'var(--display)', fontWeight: 600,
            color: active === t.id ? 'var(--accent)' : 'var(--text3)',
            borderBottom: active === t.id ? '2px solid var(--accent)' : '2px solid transparent',
            background: 'none', cursor: 'pointer', transition: 'all 0.2s',
            marginBottom: -1,
          }}
        >{t.label}</button>
      ))}
    </div>
  )
}

export function RegisterBox({ name, value, bits = 8, highlight = false }) {
  const hex = value.toString(16).toUpperCase().padStart(bits / 4, '0')
  const bin = value.toString(2).padStart(bits, '0')
  return (
    <motion.div whileHover={{ scale: 1.03 }} style={{
      background: highlight ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.02)',
      border: `1px solid ${highlight ? 'rgba(0,212,255,0.3)' : 'var(--border)'}`,
      borderRadius: 'var(--r)', padding: '8px 12px', minWidth: 80,
    }}>
      <div className="label" style={{ color: highlight ? 'var(--accent)' : 'var(--text3)' }}>{name}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 14, color: highlight ? 'var(--accent)' : 'var(--text)', marginTop: 4 }}>
        {`0x${hex}`}
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text3)', marginTop: 2, wordBreak: 'break-all' }}>{bin}</div>
    </motion.div>
  )
}

export function Btn({ onClick, children, variant = 'default', style = {} }) {
  const styles = {
    default: { bg: 'rgba(0,212,255,0.1)', border: 'rgba(0,212,255,0.3)', color: 'var(--accent)' },
    danger: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', color: 'var(--red)' },
    success: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', color: 'var(--green)' },
    ghost: { bg: 'transparent', border: 'var(--border)', color: 'var(--text2)' },
  }
  const s = styles[variant]
  return (
    <motion.button
      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
      onClick={onClick}
      style={{
        padding: '7px 14px', borderRadius: 'var(--r)',
        background: s.bg, border: `1px solid ${s.border}`,
        color: s.color, fontFamily: 'var(--mono)', fontSize: 11,
        letterSpacing: '0.05em', cursor: 'pointer', ...style
      }}
    >{children}</motion.button>
  )
}
