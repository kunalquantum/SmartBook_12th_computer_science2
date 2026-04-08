import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, InfoBadge, TabBar } from '../../components/UI'

const PROCESSORS = [
  {
    name: '8085', year: 1977, dataBus: 8, addrBus: 16, clock: '3 MHz',
    mem: '64 KB', transistors: '6,500', bits: 8,
    features: ['Multiplexed address/data bus', 'On-chip clock generator', '5 interrupt levels', 'Serial I/O pins SID/SOD', 'DMA support via HOLD/HLDA'],
    color: '#10b981',
  },
  {
    name: '8086', year: 1978, dataBus: 16, addrBus: 20, clock: '10 MHz',
    mem: '1 MB', transistors: '29,000', bits: 16,
    features: ['16-bit processor', '8086 instruction set (x86 origin)', 'Segment registers (CS, DS, SS, ES)', 'Queue prefetch (6-byte)', 'Can be paired with 8087 FPU'],
    color: '#00d4ff',
  },
  {
    name: '80286', year: 1982, dataBus: 16, addrBus: 24, clock: '25 MHz',
    mem: '16 MB', transistors: '134,000', bits: 16,
    features: ['Protected mode introduced', 'Virtual memory support', 'Memory segmentation & protection', 'Real mode backward compatible', 'Faster than 8086 by ~5x'],
    color: '#7c3aed',
  },
  {
    name: '80386', year: 1985, dataBus: 32, addrBus: 32, clock: '40 MHz',
    mem: '4 GB', transistors: '275,000', bits: 32,
    features: ['First 32-bit x86 processor', 'Paging unit for virtual memory', 'Virtual 8086 mode', '4 GB physical address space', 'Pipelining introduced'],
    color: '#f59e0b',
  },
  {
    name: '80486', year: 1989, dataBus: 32, addrBus: 32, clock: '100 MHz',
    mem: '4 GB', transistors: '1.2M', bits: 32,
    features: ['On-chip FPU (floating point)', '8 KB L1 cache on chip', '5-stage pipeline', 'Burst bus cycles', 'Power management features'],
    color: '#ec4899',
  },
  {
    name: 'Pentium', year: 1993, dataBus: 64, addrBus: 32, clock: '200 MHz',
    mem: '4 GB', transistors: '3.1M', bits: 32,
    features: ['Superscalar (2 pipelines: U+V)', '64-bit data bus width', 'MMX multimedia extensions', 'Branch prediction', 'On-chip L1 cache 8KB+8KB'],
    color: '#ef4444',
  },
]

const TABS = [
  { id: 'timeline', label: 'Evolution Timeline' },
  { id: 'compare', label: 'Comparison Table' },
  { id: 'detail', label: 'Processor Detail' },
]

function TimelineBar({ label, value, max, color }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ color: 'var(--text2)', fontSize: 11 }}>{label}</span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color }}>{value}</span>
      </div>
      <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: color, borderRadius: 3 }}
        />
      </div>
    </div>
  )
}

export default function Ch3() {
  const [tab, setTab] = useState('timeline')
  const [sel, setSel] = useState(1)

  const selProc = PROCESSORS[sel]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader code="CH-03" title="Intel x86 Processor Family" sub="Evolution from 8085 → 8086 → 80286 → 80386 → 80486 → Pentium" />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', gap: 16 }}>
        {tab === 'timeline' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
              {PROCESSORS.map((p, i) => (
                <motion.button key={p.name} whileHover={{ y: -3 }} onClick={() => setSel(i)}
                  style={{
                    minWidth: 120, padding: '12px', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
                    background: sel === i ? `${p.color}20` : 'var(--surface)',
                    border: `2px solid ${sel === i ? p.color : 'var(--border)'}`,
                    transition: 'all 0.2s',
                  }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' }}>{p.year}</div>
                  <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 15, color: p.color, margin: '4px 0' }}>{p.name}</div>
                  <span className="chip" style={{ color: p.color, borderColor: `${p.color}40` }}>{p.bits}-bit</span>
                </motion.button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <AnimatePresence mode="wait">
                <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ flex: 1 }}>
                  <Panel title={`${selProc.name} SPECIFICATIONS`}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                      <InfoBadge label="Data Bus" value={`${selProc.dataBus}-bit`} accent />
                      <InfoBadge label="Address Bus" value={`${selProc.addrBus}-bit`} />
                      <InfoBadge label="Max Clock" value={selProc.clock} />
                      <InfoBadge label="Max Memory" value={selProc.mem} />
                      <InfoBadge label="Transistors" value={selProc.transistors} />
                      <InfoBadge label="Released" value={selProc.year} />
                    </div>
                    <div className="label" style={{ marginBottom: 8 }}>Key Features</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {selProc.features.map((f, i) => (
                        <motion.div key={f} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                          style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                          <div style={{ width: 4, height: 4, borderRadius: '50%', background: selProc.color, marginTop: 6, flexShrink: 0 }} />
                          <span style={{ color: 'var(--text2)', fontSize: 13 }}>{f}</span>
                        </motion.div>
                      ))}
                    </div>
                  </Panel>
                </motion.div>
              </AnimatePresence>
              <Panel style={{ flex: 0.6 }} title="EVOLUTION METRICS">
                <TimelineBar label="Data Bus Width (bits)" value={selProc.dataBus} max={64} color={selProc.color} />
                <TimelineBar label="Address Bus Width (bits)" value={selProc.addrBus} max={32} color={selProc.color} />
                <TimelineBar label="Transistor Count (relative)" value={Math.log10(parseInt(selProc.transistors.replace(/[^0-9.]/g, '').replace('M', '000000').replace('K', '000')) || 1) * 20} max={140} color={selProc.color} />
                <TimelineBar label="Clock Speed (relative)" value={parseInt(selProc.clock)} max={200} color={selProc.color} />
              </Panel>
            </div>
          </div>
        )}

        {tab === 'compare' && (
          <Panel style={{ flex: 1 }} title="COMPARISON TABLE">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)' }}>
                    {['Feature', ...PROCESSORS.map(p => p.name)].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--text3)', fontWeight: 400, fontSize: 10, letterSpacing: '0.1em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Year', key: 'year', format: v => v },
                    { label: 'Architecture', key: 'bits', format: v => `${v}-bit` },
                    { label: 'Data Bus', key: 'dataBus', format: v => `${v}-bit` },
                    { label: 'Address Bus', key: 'addrBus', format: v => `${v}-bit` },
                    { label: 'Max Memory', key: 'mem', format: v => v },
                    { label: 'Max Clock', key: 'clock', format: v => v },
                    { label: 'Transistors', key: 'transistors', format: v => v },
                  ].map((row, ri) => (
                    <tr key={row.label} style={{ background: ri % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent', borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '8px 12px', color: 'var(--text3)', fontSize: 11, letterSpacing: '0.05em' }}>{row.label}</td>
                      {PROCESSORS.map(p => (
                        <td key={p.name} style={{ padding: '8px 12px', color: p.color, fontWeight: 700 }}>{row.format(p[row.key])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {tab === 'detail' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {PROCESSORS.map((p, i) => (
                <motion.button key={p.name} whileHover={{ scale: 1.03 }} onClick={() => setSel(i)}
                  style={{
                    padding: '6px 14px', borderRadius: 4, cursor: 'pointer',
                    background: sel === i ? `${p.color}20` : 'transparent',
                    border: `1px solid ${sel === i ? p.color : 'var(--border)'}`,
                    color: sel === i ? p.color : 'var(--text3)',
                    fontFamily: 'var(--mono)', fontSize: 12
                  }}>{p.name}</motion.button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 16 }}>
                <Panel style={{ flex: 1 }} title="DETAILED OVERVIEW">
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 28, color: PROCESSORS[sel].color }}>{PROCESSORS[sel].name}</div>
                    <div style={{ color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 12 }}>Introduced {PROCESSORS[sel].year} · {PROCESSORS[sel].bits}-bit Architecture</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                    <InfoBadge label="Data Bus" value={`${PROCESSORS[sel].dataBus}-bit`} accent />
                    <InfoBadge label="Address Bus" value={`${PROCESSORS[sel].addrBus}-bit`} />
                    <InfoBadge label="Memory" value={PROCESSORS[sel].mem} />
                    <InfoBadge label="Clock" value={PROCESSORS[sel].clock} />
                  </div>
                  <div className="label" style={{ marginBottom: 8 }}>Features & Improvements</div>
                  {PROCESSORS[sel].features.map((f, i) => (
                    <motion.div key={f} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                      style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 13, display: 'flex', gap: 10 }}>
                      <span style={{ color: PROCESSORS[sel].color }}>▸</span> {f}
                    </motion.div>
                  ))}
                </Panel>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
