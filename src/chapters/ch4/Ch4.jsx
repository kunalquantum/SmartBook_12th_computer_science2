import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, InfoBadge, TabBar, Slider } from '../../components/UI'

const TABS = [
  { id: 'arch', label: 'Architecture' },
  { id: 'features', label: 'Features' },
  { id: 'compare', label: 'µP vs µC' },
  { id: 'ports', label: 'I/O Ports Sim' },
]

const BLOCKS_8051 = [
  { id: 'cpu', label: 'CPU Core', desc: '8-bit CPU with Boolean processor', x: 160, y: 20, w: 120, h: 44, color: '#7c3aed' },
  { id: 'rom', label: 'ROM 4KB', desc: 'On-chip program memory (0000H–0FFFH)', x: 20, y: 20, w: 90, h: 44, color: '#10b981' },
  { id: 'ram', label: 'RAM 128B', desc: 'On-chip data memory (00H–7FH)', x: 330, y: 20, w: 90, h: 44, color: '#f59e0b' },
  { id: 'p0', label: 'Port 0', desc: 'Bidirectional I/O, also multiplexed AD0–AD7', x: 20, y: 100, w: 75, h: 36, color: '#00d4ff' },
  { id: 'p1', label: 'Port 1', desc: 'Dedicated 8-bit bidirectional I/O port', x: 103, y: 100, w: 75, h: 36, color: '#00d4ff' },
  { id: 'p2', label: 'Port 2', desc: 'High byte of address bus A8–A15', x: 186, y: 100, w: 75, h: 36, color: '#00d4ff' },
  { id: 'p3', label: 'Port 3', desc: 'Alternate functions: RXD, TXD, INT0, INT1, T0, T1, WR, RD', x: 269, y: 100, w: 75, h: 36, color: '#00d4ff' },
  { id: 'timer', label: 'Timer 0/1', desc: '2 × 16-bit Timer/Counter (modes 0,1,2,3)', x: 20, y: 160, w: 110, h: 36, color: '#ec4899' },
  { id: 'serial', label: 'UART', desc: 'Full duplex serial port, 4 modes', x: 143, y: 160, w: 110, h: 36, color: '#ec4899' },
  { id: 'int', label: 'Int Control', desc: '5 interrupt sources: INT0, INT1, T0, T1, Serial', x: 266, y: 160, w: 110, h: 36, color: '#f59e0b' },
  { id: 'bus', label: 'Internal Bus', x: 20, y: 210, w: 400, h: 20, color: '#3d5a7a' },
]

function Arch8051({ sel, onSel }) {
  return (
    <svg viewBox="0 0 440 250" width="100%" height="100%">
      {BLOCKS_8051.map(b => {
        const s = sel === b.id
        return (
          <g key={b.id} onClick={() => onSel(b.id)} style={{ cursor: 'pointer' }}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={4}
              fill={s ? `${b.color}20` : `${b.color}0d`}
              stroke={s ? b.color : `${b.color}40`}
              strokeWidth={s ? 1.5 : 1}
            />
            <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 4} textAnchor="middle"
              fill={s ? b.color : '#7a9bbf'} fontSize={9} fontWeight={s ? '700' : '400'}
              fontFamily="Space Mono, monospace"
            >{b.label}</text>
          </g>
        )
      })}
      {/* Lines from CPU to blocks */}
      {[[220, 64, 220, 100], [58, 64, 58, 100], [370, 64, 370, 100]].map(([x1,y1,x2,y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e3050" strokeWidth={1} />
      ))}
    </svg>
  )
}

export default function Ch4() {
  const [tab, setTab] = useState('arch')
  const [sel, setSel] = useState('cpu')
  const [portVal, setPortVal] = useState([0b10110100, 0b11111111, 0b00001111, 0b00000000])
  const [portSel, setPortSel] = useState(0)

  const selBlock = BLOCKS_8051.find(b => b.id === sel)

  const COMPARE = [
    { feature: 'Full Form', mp: 'Microprocessor', mc: 'Microcontroller' },
    { feature: 'CPU', mp: 'Only CPU', mc: 'CPU + RAM + ROM + I/O on chip' },
    { feature: 'Memory', mp: 'External RAM/ROM needed', mc: 'On-chip RAM & ROM' },
    { feature: 'I/O Ports', mp: 'Need external port chips', mc: 'Built-in I/O ports' },
    { feature: 'Timers', mp: 'External timer chips', mc: 'Built-in Timer/Counter' },
    { feature: 'Cost', mp: 'Higher (extra ICs)', mc: 'Lower (single chip)' },
    { feature: 'Speed', mp: 'Higher', mc: 'Lower' },
    { feature: 'Application', mp: 'Computers, high performance', mc: 'Embedded systems, appliances' },
    { feature: 'Example', mp: '8085, 8086, Pentium', mc: '8051, PIC, AVR, Arduino' },
    { feature: 'Power', mp: 'Higher consumption', mc: 'Very low power' },
    { feature: 'Bus Width', mp: '8/16/32/64-bit', mc: 'Mostly 8-bit' },
    { feature: 'PCB Size', mp: 'Large (multiple chips)', mc: 'Small (single IC)' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader code="CH-04" title="8051 Microcontroller" sub="Architecture · Features · Ports · Comparison with Microprocessors" />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', gap: 16 }}>
        {tab === 'arch' && (
          <>
            <Panel style={{ flex: 1.4 }} title="8051 BLOCK DIAGRAM">
              <Arch8051 sel={sel} onSel={setSel} />
            </Panel>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <AnimatePresence mode="wait">
                <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Panel title="SELECTED BLOCK">
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: selBlock?.color }} />
                      <span style={{ fontFamily: 'var(--display)', fontWeight: 700, color: selBlock?.color }}>{selBlock?.label}</span>
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.6 }}>{selBlock?.desc}</div>
                  </Panel>
                </motion.div>
              </AnimatePresence>
              <Panel title="QUICK SPECS">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <InfoBadge label="ROM" value="4 KB" accent />
                  <InfoBadge label="RAM" value="128 B" />
                  <InfoBadge label="I/O Ports" value="4 × 8-bit" />
                  <InfoBadge label="Timers" value="2 × 16-bit" />
                  <InfoBadge label="Interrupts" value="5 sources" />
                  <InfoBadge label="Serial" value="UART" />
                  <InfoBadge label="Oscillator" value="12 MHz" />
                  <InfoBadge label="Bus" value="8/16-bit" />
                </div>
              </Panel>
            </div>
          </>
        )}

        {tab === 'features' && (
          <div style={{ flex: 1, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              { title: 'On-chip Memory', icon: '◈', items: ['4 KB ROM for program storage', '128 bytes of internal RAM', 'Special Function Registers (SFRs)', 'Bit-addressable memory area (20H–2FH)'], color: '#10b981' },
              { title: 'I/O Ports', icon: '⬡', items: ['4 × 8-bit bidirectional ports (P0–P3)', 'Port 0: multiplexed address/data', 'Port 2: high address byte A8–A15', 'Port 3: alternate special functions'], color: '#00d4ff' },
              { title: 'Timers/Counters', icon: '◎', items: ['Timer 0 and Timer 1 (16-bit each)', 'Mode 0: 13-bit timer', 'Mode 1: 16-bit timer', 'Mode 2: 8-bit auto-reload', 'Mode 3: split timer (T0 only)'], color: '#ec4899' },
              { title: 'Interrupts', icon: '▣', items: ['INT0 — External interrupt 0', 'INT1 — External interrupt 1', 'TF0 — Timer 0 overflow', 'TF1 — Timer 1 overflow', 'RI/TI — Serial port interrupt'], color: '#f59e0b' },
              { title: 'Serial Communication', icon: '⬡', items: ['Full duplex UART', 'Mode 0: Shift register', 'Mode 1: 8-bit UART variable baud', 'Mode 2: 9-bit UART fixed baud', 'Mode 3: 9-bit UART variable baud'], color: '#7c3aed' },
              { title: 'Boolean Processor', icon: '◈', items: ['Bit-level operations on I/O pins', 'SETB, CLR bit instructions', 'ANL, ORL C, bit — carry with bit', 'Direct bit addressing', 'Powerful for control applications'], color: '#ef4444' },
            ].map(f => (
              <Panel key={f.title} style={{ flex: '1 1 300px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ color: f.color, fontSize: 18 }}>{f.icon}</span>
                  <span style={{ fontFamily: 'var(--display)', fontWeight: 700, color: f.color }}>{f.title}</span>
                </div>
                {f.items.map(item => (
                  <div key={item} style={{ display: 'flex', gap: 8, padding: '4px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 12 }}>
                    <span style={{ color: f.color }}>▸</span> {item}
                  </div>
                ))}
              </Panel>
            ))}
          </div>
        )}

        {tab === 'compare' && (
          <Panel style={{ flex: 1 }} title="MICROPROCESSOR vs MICROCONTROLLER">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)' }}>
                    {['Feature', 'Microprocessor (µP)', 'Microcontroller (µC)'].map((h, i) => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: i === 1 ? '#7c3aed' : i === 2 ? '#00d4ff' : 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map((row, i) => (
                    <motion.tr key={row.feature} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                      style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent', borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '8px 14px', color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 11 }}>{row.feature}</td>
                      <td style={{ padding: '8px 14px', color: '#c084fc' }}>{row.mp}</td>
                      <td style={{ padding: '8px 14px', color: '#38bdf8' }}>{row.mc}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {tab === 'ports' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            <Panel style={{ flex: 0.5 }} title="PORT SELECTOR">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {['Port 0 (P0)', 'Port 1 (P1)', 'Port 2 (P2)', 'Port 3 (P3)'].map((p, i) => (
                  <motion.button key={p} whileHover={{ x: 3 }} onClick={() => setPortSel(i)}
                    style={{
                      padding: '10px 12px', borderRadius: 6, textAlign: 'left', cursor: 'pointer',
                      background: portSel === i ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${portSel === i ? 'rgba(0,212,255,0.3)' : 'var(--border)'}`,
                      color: portSel === i ? 'var(--accent)' : 'var(--text2)',
                      fontFamily: 'var(--mono)', fontSize: 12
                    }}>{p}</motion.button>
                ))}
              </div>
              <Slider label={`Port ${portSel} Value`} min={0} max={255} value={portVal[portSel]} onChange={v => setPortVal(prev => { const n = [...prev]; n[portSel] = v; return n })} />
            </Panel>
            <Panel style={{ flex: 1 }} title={`PORT ${portSel} — PIN VISUALIZER`}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <InfoBadge label="Hex" value={`0x${portVal[portSel].toString(16).toUpperCase().padStart(2,'0')}`} accent />
                <InfoBadge label="Decimal" value={portVal[portSel]} />
                <InfoBadge label="Binary" value={portVal[portSel].toString(2).padStart(8,'0')} />
              </div>
              <div className="label" style={{ marginBottom: 12 }}>Pin States (P{portSel}.7 → P{portSel}.0)</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {Array.from({ length: 8 }).map((_, i) => {
                  const bit = 7 - i
                  const isHigh = !!(portVal[portSel] & (1 << bit))
                  return (
                    <motion.div key={bit} whileHover={{ scale: 1.05 }}
                      onClick={() => setPortVal(prev => { const n = [...prev]; n[portSel] ^= (1 << bit); return n })}
                      style={{ cursor: 'pointer', textAlign: 'center', width: 64 }}>
                      <div style={{
                        width: 64, height: 64, borderRadius: 8,
                        background: isHigh ? 'rgba(0,212,255,0.15)' : 'rgba(0,0,0,0.3)',
                        border: `2px solid ${isHigh ? 'var(--accent)' : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 24, fontFamily: 'var(--mono)', color: isHigh ? 'var(--accent)' : 'var(--text3)',
                        boxShadow: isHigh ? 'var(--glow)' : 'none',
                        transition: 'all 0.2s',
                      }}>{isHigh ? '1' : '0'}</div>
                      <div className="label" style={{ marginTop: 4 }}>P{portSel}.{bit}</div>
                      <div style={{ fontSize: 9, color: isHigh ? 'var(--green)' : 'var(--text3)' }}>{isHigh ? 'HIGH' : 'LOW'}</div>
                    </motion.div>
                  )
                })}
              </div>
              <div style={{ marginTop: 16, color: 'var(--text3)', fontSize: 12 }}>Click any pin to toggle HIGH/LOW</div>
            </Panel>
          </div>
        )}
      </div>
    </div>
  )
}
