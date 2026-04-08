import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, Slider, RegisterBox, InfoBadge, TabBar, Btn } from '../../components/UI'

const PINS = [
  { name: 'ALE', desc: 'Address Latch Enable — demultiplexes AD0–AD7 from address to data', type: 'ctrl' },
  { name: 'READY', desc: 'Tells CPU the memory/IO is ready for data transfer', type: 'ctrl' },
  { name: 'HOLD', desc: 'Another device requests DMA — halts CPU', type: 'ctrl' },
  { name: 'RESET IN', desc: 'Active low — resets PC to 0000H and clears registers', type: 'ctrl' },
  { name: 'TRAP', desc: 'Highest priority, non-maskable interrupt', type: 'int' },
  { name: 'INTR', desc: 'Maskable interrupt input', type: 'int' },
  { name: 'RST 7.5', desc: 'Maskable restart interrupt, edge-triggered', type: 'int' },
  { name: 'RST 6.5', desc: 'Maskable restart interrupt, level-triggered', type: 'int' },
  { name: 'RST 5.5', desc: 'Maskable restart interrupt, level-triggered', type: 'int' },
  { name: 'HLDA', desc: 'Hold Acknowledge — CPU released bus for DMA', type: 'ctrl' },
  { name: 'RD', desc: 'Read control signal — memory/IO outputs data', type: 'ctrl' },
  { name: 'WR', desc: 'Write control signal — CPU writes data to memory/IO', type: 'ctrl' },
]

const BLOCKS = [
  { id: 'alu', label: 'ALU', desc: 'Arithmetic Logic Unit — performs ADD, SUB, AND, OR, XOR, CMP, increment/decrement operations. Accepts two 8-bit inputs and outputs result + flags.', x: 38, y: 38, w: 120, h: 64, color: '#7c3aed' },
  { id: 'acc', label: 'Accumulator', desc: 'A — 8-bit register. One operand to ALU always comes from here. Result of ALU is stored here.', x: 170, y: 38, w: 110, h: 40, color: '#00d4ff' },
  { id: 'flags', label: 'Flags', desc: 'S (Sign), Z (Zero), AC (Auxiliary Carry), P (Parity), CY (Carry) — 5 flag bits reflecting ALU result.', x: 170, y: 86, w: 110, h: 32, color: '#f59e0b' },
  { id: 'gp', label: 'B C D E H L', desc: 'General Purpose Registers — 6 × 8-bit, used as register pairs: BC, DE, HL for 16-bit ops.', x: 38, y: 118, w: 120, h: 36, color: '#10b981' },
  { id: 'pc', label: 'PC', desc: 'Program Counter — 16-bit register, holds address of next instruction.', x: 290, y: 38, w: 80, h: 32, color: '#00d4ff' },
  { id: 'sp', label: 'SP', desc: 'Stack Pointer — 16-bit register pointing to top of stack in memory.', x: 290, y: 78, w: 80, h: 32, color: '#00d4ff' },
  { id: 'ir', label: 'Instruction Reg', desc: 'Instruction Register — holds opcode of current instruction being executed.', x: 290, y: 118, w: 80, h: 32, color: '#ec4899' },
  { id: 'decoder', label: 'Instruction Decoder & Machine Cycle Encoder', desc: 'Decodes opcode, generates timing and control signals for each machine cycle (Opcode Fetch, Memory Read/Write, I/O Read/Write, Interrupt Ack).', x: 38, y: 170, w: 240, h: 40, color: '#ec4899' },
  { id: 'tg', label: 'Timing & Control', desc: 'Generates ALE, RD, WR, IO/M, S0, S1 control signals based on decoded instruction and clock.', x: 290, y: 170, w: 80, h: 40, color: '#f59e0b' },
  { id: 'ab', label: 'Address Bus (16-bit)', desc: 'A0–A15 — unidirectional, carries memory/IO address. Can address 64KB (2^16).', x: 38, y: 228, w: 332, h: 24, color: '#00d4ff' },
  { id: 'db', label: 'Data Bus (8-bit)', desc: 'AD0–AD7 — bidirectional, multiplexed with lower address byte A0–A7 during T1 state.', x: 38, y: 260, w: 332, h: 24, color: '#10b981' },
  { id: 'cb', label: 'Control Bus (ALE, RD, WR, IO/M)', desc: 'Control Bus — carries control signals to synchronize data transfer between CPU and memory/IO.', x: 38, y: 292, w: 332, h: 24, color: '#f59e0b' },
]

function BlockDiagram({ onSelect, selected }) {
  const svgW = 400, svgH = 340
  return (
    <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" height="100%" style={{ fontFamily: 'var(--mono)' }}>
      <defs>
        <filter id="glow-b">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#3d5a7a" />
        </marker>
      </defs>
      {/* bus connections */}
      <line x1="98" y1="102" x2="98" y2="228" stroke="#00d4ff" strokeWidth="1" strokeDasharray="3,3" opacity="0.3" />
      <line x1="225" y1="78" x2="225" y2="228" stroke="#00d4ff" strokeWidth="1" strokeDasharray="3,3" opacity="0.3" />
      {BLOCKS.map(b => {
        const isSel = selected === b.id
        return (
          <g key={b.id} onClick={() => onSelect(b.id)} style={{ cursor: 'pointer' }} filter={isSel ? 'url(#glow-b)' : undefined}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={4}
              fill={isSel ? `${b.color}22` : `${b.color}11`}
              stroke={isSel ? b.color : `${b.color}44`}
              strokeWidth={isSel ? 1.5 : 1}
            />
            <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 4} textAnchor="middle"
              fill={isSel ? b.color : '#7a9bbf'} fontSize={9} fontWeight={isSel ? '700' : '400'}
            >{b.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

const TABS = [
  { id: 'block', label: 'Block Diagram' },
  { id: 'registers', label: 'Registers' },
  { id: 'pins', label: 'Pin Configuration' },
  { id: 'buses', label: 'Buses' },
]

export default function Ch1() {
  const [tab, setTab] = useState('block')
  const [selected, setSelected] = useState('alu')
  const [regVals, setRegVals] = useState({ A: 0, B: 0, C: 0, D: 0, E: 0, H: 0, L: 0, PC: 0, SP: 0xFFFF })
  const [selPin, setSelPin] = useState(null)
  const [clock, setClock] = useState(3)

  const selBlock = BLOCKS.find(b => b.id === selected)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader code="CH-01" title="8085 Microprocessor Architecture" sub="Block diagram · Register set · Pin configuration · Bus system" />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', gap: 16 }}>
        {tab === 'block' && (
          <>
            <Panel style={{ flex: 1.4 }} title="BLOCK DIAGRAM — CLICK ANY BLOCK">
              <BlockDiagram onSelect={setSelected} selected={selected} />
            </Panel>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <AnimatePresence mode="wait">
                <motion.div key={selected} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                  <Panel title="SELECTED BLOCK">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: selBlock?.color }} />
                      <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 14, color: selBlock?.color }}>{selBlock?.label}</span>
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: 12, lineHeight: 1.6 }}>{selBlock?.desc}</div>
                  </Panel>
                </motion.div>
              </AnimatePresence>
              <Panel title="CLOCK & TIMING">
                <Slider label="Clock Frequency" min={1} max={6} step={0.5} value={clock} onChange={setClock} unit=" MHz" />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <InfoBadge label="Clock Period" value={`${(1000 / clock).toFixed(0)} ns`} accent />
                  <InfoBadge label="T-State" value={`${(1000 / clock / 1).toFixed(0)} ns`} />
                  <InfoBadge label="Min Fetch" value={`${(4 * 1000 / clock).toFixed(0)} ns`} />
                </div>
              </Panel>
              <Panel title="BUS SUMMARY">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {[
                    { name: 'Address Bus', bits: '16-bit', dir: 'Unidirectional', cap: '64 KB', color: '#00d4ff' },
                    { name: 'Data Bus', bits: '8-bit', dir: 'Bidirectional', cap: '256 states', color: '#10b981' },
                    { name: 'Control Bus', bits: 'Various', dir: 'Mixed', cap: 'ALE, RD, WR…', color: '#f59e0b' },
                  ].map(b => (
                    <div key={b.name} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: b.color, flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600 }}>{b.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)' }}>{b.dir} · {b.cap}</div>
                      </div>
                      <span className="chip">{b.bits}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </>
        )}

        {tab === 'registers' && (
          <>
            <div style={{ flex: 1.4, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Panel title="GENERAL PURPOSE REGISTERS">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  {['B', 'C', 'D', 'E', 'H', 'L'].map(r => (
                    <RegisterBox key={r} name={r} value={regVals[r]} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[['BC', 'B', 'C'], ['DE', 'D', 'E'], ['HL', 'H', 'L']].map(([name, hi, lo]) => (
                    <InfoBadge key={name} label={`${name} pair`} value={`0x${((regVals[hi] << 8) | regVals[lo]).toString(16).toUpperCase().padStart(4, '0')}`} />
                  ))}
                </div>
              </Panel>
              <Panel title="SPECIAL PURPOSE REGISTERS">
                <div style={{ display: 'flex', gap: 8 }}>
                  <RegisterBox name="A (Acc)" value={regVals.A} bits={8} highlight />
                  <RegisterBox name="PC" value={regVals.PC} bits={16} highlight />
                  <RegisterBox name="SP" value={regVals.SP} bits={16} />
                </div>
              </Panel>
              <Panel title="FLAGS REGISTER">
                {(() => {
                  const a = regVals.A
                  const bits = a.toString(2).padStart(8, '0')
                  const parity = bits.split('').filter(b => b === '1').length % 2 === 0
                  return (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {[
                        { name: 'S (Sign)', val: a >= 128 ? 1 : 0, desc: 'MSB of result' },
                        { name: 'Z (Zero)', val: a === 0 ? 1 : 0, desc: 'Result = 0' },
                        { name: 'AC', val: 0, desc: 'Half-carry' },
                        { name: 'P (Parity)', val: parity ? 1 : 0, desc: 'Even parity' },
                        { name: 'CY (Carry)', val: 0, desc: 'Carry out' },
                      ].map(f => (
                        <div key={f.name} style={{
                          padding: '8px 10px', borderRadius: 'var(--r)', flex: 1, minWidth: 80,
                          background: f.val ? 'rgba(0,212,255,0.08)' : 'rgba(0,0,0,0.2)',
                          border: `1px solid ${f.val ? 'rgba(0,212,255,0.3)' : 'var(--border)'}`,
                          textAlign: 'center'
                        }}>
                          <div className="label">{f.name}</div>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 20, color: f.val ? 'var(--accent)' : 'var(--text3)', margin: '4px 0' }}>{f.val}</div>
                          <div style={{ fontSize: 9, color: 'var(--text3)' }}>{f.desc}</div>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </Panel>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Panel title="SET REGISTER VALUES">
                {['A', 'B', 'C', 'D', 'E', 'H', 'L'].map(r => (
                  <Slider key={r} label={`Register ${r}`} min={0} max={255} value={regVals[r]} onChange={v => setRegVals(prev => ({ ...prev, [r]: v }))} />
                ))}
                <Slider label="PC (low byte)" min={0} max={255} value={regVals.PC & 0xFF} onChange={v => setRegVals(prev => ({ ...prev, PC: (prev.PC & 0xFF00) | v }))} />
              </Panel>
            </div>
          </>
        )}

        {tab === 'pins' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            <Panel title="PIN FUNCTIONS" style={{ flex: 1 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {PINS.map(p => (
                  <motion.div
                    key={p.name}
                    whileHover={{ x: 4 }}
                    onClick={() => setSelPin(p)}
                    style={{
                      padding: '10px 12px', borderRadius: 'var(--r)',
                      background: selPin?.name === p.name ? 'rgba(0,212,255,0.06)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${selPin?.name === p.name ? 'rgba(0,212,255,0.2)' : 'var(--border)'}`,
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12
                    }}
                  >
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: p.type === 'int' ? 'var(--accent3)' : 'var(--accent)', minWidth: 70 }}>{p.name}</span>
                    <span style={{ color: 'var(--text2)', fontSize: 12 }}>{p.desc.substring(0, 50)}...</span>
                    <span className="chip" style={{ marginLeft: 'auto', flexShrink: 0, color: p.type === 'int' ? 'var(--accent3)' : 'var(--accent)', borderColor: p.type === 'int' ? 'rgba(245,158,11,0.3)' : undefined }}>{p.type.toUpperCase()}</span>
                  </motion.div>
                ))}
              </div>
            </Panel>
            <div style={{ flex: 0.6, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <AnimatePresence mode="wait">
                {selPin && (
                  <motion.div key={selPin.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Panel title="PIN DETAIL">
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 16, color: 'var(--accent)', marginBottom: 8 }}>{selPin.name}</div>
                      <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.7 }}>{selPin.desc}</div>
                    </Panel>
                  </motion.div>
                )}
              </AnimatePresence>
              <Panel title="PIN CATEGORIES">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <InfoBadge label="Control Pins" value="ALE, READY, HOLD, RESET, RD, WR, HLDA" />
                  <InfoBadge label="Interrupt Pins" value="TRAP, INTR, RST 7.5, RST 6.5, RST 5.5" accent />
                  <InfoBadge label="Address Pins" value="A8–A15 (dedicated), AD0–AD7 (multiplexed)" />
                </div>
              </Panel>
            </div>
          </div>
        )}

        {tab === 'buses' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 16 }}>
              {[
                { name: 'Address Bus', bits: 16, dir: 'Unidirectional (CPU → Memory)', cap: '2^16 = 65,536 locations = 64 KB', lines: 'A0–A15', color: '#00d4ff' },
                { name: 'Data Bus', bits: 8, dir: 'Bidirectional (CPU ↔ Memory/IO)', cap: '2^8 = 256 data values per transfer', lines: 'AD0–AD7 (multiplexed)', color: '#10b981' },
                { name: 'Control Bus', bits: 0, dir: 'Mixed direction', cap: 'Synchronizes data transfer', lines: 'ALE, RD, WR, IO/M', color: '#f59e0b' },
              ].map(b => (
                <Panel key={b.name} style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 2, background: b.color }} />
                    <span style={{ fontFamily: 'var(--display)', fontWeight: 700, color: b.color }}>{b.name}</span>
                    {b.bits > 0 && <span className="chip">{b.bits}-bit</span>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div><span className="label">Direction · </span><span style={{ color: 'var(--text2)', fontSize: 12 }}>{b.dir}</span></div>
                    <div><span className="label">Lines · </span><span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: b.color }}>{b.lines}</span></div>
                    <div style={{ padding: '8px', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--r)', marginTop: 4 }}>
                      <span style={{ color: 'var(--text2)', fontSize: 12 }}>{b.cap}</span>
                    </div>
                  </div>
                </Panel>
              ))}
            </div>
            <Panel title="MULTIPLEXING OF AD0–AD7">
              <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.8 }}>
                The 8085 multiplexes its lower 8 address lines (A0–A7) with the 8 data lines (D0–D7) on pins AD0–AD7.
                During <span style={{ color: 'var(--accent)', fontFamily: 'var(--mono)' }}>T1 state</span>, ALE goes HIGH and lower address A0–A7 is output.
                An external 8212/74LS373 latch captures this address on ALE falling edge.
                During <span style={{ color: 'var(--green)', fontFamily: 'var(--mono)' }}>T2/T3</span>, the same pins carry data (D0–D7).
              </div>
            </Panel>
          </div>
        )}
      </div>
    </div>
  )
}
