import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, Slider, RegisterBox, InfoBadge, TabBar, Btn } from '../../components/UI'

const INSTRUCTION_GROUPS = [
  {
    name: 'Data Transfer', color: '#00d4ff', instructions: [
      { mnem: 'MOV r1,r2', bytes: 1, cycles: 4, desc: 'Copy contents of r2 to r1', mode: 'Register' },
      { mnem: 'MVI r,data', bytes: 2, cycles: 7, desc: 'Move immediate 8-bit data to register', mode: 'Immediate' },
      { mnem: 'LDA addr', bytes: 3, cycles: 13, desc: 'Load Accumulator from 16-bit address', mode: 'Direct' },
      { mnem: 'STA addr', bytes: 3, cycles: 13, desc: 'Store Accumulator to 16-bit address', mode: 'Direct' },
      { mnem: 'LDAX B/D', bytes: 1, cycles: 7, desc: 'Load A from address in BC/DE pair', mode: 'Reg Indirect' },
      { mnem: 'LHLD addr', bytes: 3, cycles: 16, desc: 'Load HL pair from memory (2 bytes)', mode: 'Direct' },
    ]
  },
  {
    name: 'Arithmetic', color: '#10b981', instructions: [
      { mnem: 'ADD r', bytes: 1, cycles: 4, desc: 'Add register to Accumulator', mode: 'Register' },
      { mnem: 'ADI data', bytes: 2, cycles: 7, desc: 'Add immediate to Accumulator', mode: 'Immediate' },
      { mnem: 'ADC r', bytes: 1, cycles: 4, desc: 'Add register + carry to Accumulator', mode: 'Register' },
      { mnem: 'SUB r', bytes: 1, cycles: 4, desc: 'Subtract register from Accumulator', mode: 'Register' },
      { mnem: 'INR r', bytes: 1, cycles: 4, desc: 'Increment register by 1', mode: 'Register' },
      { mnem: 'DCR r', bytes: 1, cycles: 4, desc: 'Decrement register by 1', mode: 'Register' },
      { mnem: 'INX rp', bytes: 1, cycles: 6, desc: 'Increment register pair by 1', mode: 'Register' },
      { mnem: 'DAD rp', bytes: 1, cycles: 10, desc: 'Add register pair to HL', mode: 'Register' },
    ]
  },
  {
    name: 'Logical', color: '#7c3aed', instructions: [
      { mnem: 'ANA r', bytes: 1, cycles: 4, desc: 'AND register with Accumulator', mode: 'Register' },
      { mnem: 'ORA r', bytes: 1, cycles: 4, desc: 'OR register with Accumulator', mode: 'Register' },
      { mnem: 'XRA r', bytes: 1, cycles: 4, desc: 'XOR register with Accumulator', mode: 'Register' },
      { mnem: 'CMA', bytes: 1, cycles: 4, desc: 'Complement Accumulator (1\'s complement)', mode: 'Implied' },
      { mnem: 'CMP r', bytes: 1, cycles: 4, desc: 'Compare register with Accumulator (sets flags)', mode: 'Register' },
      { mnem: 'RLC', bytes: 1, cycles: 4, desc: 'Rotate A left through carry', mode: 'Implied' },
      { mnem: 'RRC', bytes: 1, cycles: 4, desc: 'Rotate A right through carry', mode: 'Implied' },
    ]
  },
  {
    name: 'Branching', color: '#f59e0b', instructions: [
      { mnem: 'JMP addr', bytes: 3, cycles: 10, desc: 'Unconditional jump to 16-bit address', mode: 'Direct' },
      { mnem: 'JZ addr', bytes: 3, cycles: '10/7', desc: 'Jump if Zero flag is set', mode: 'Direct' },
      { mnem: 'JNZ addr', bytes: 3, cycles: '10/7', desc: 'Jump if Zero flag is NOT set', mode: 'Direct' },
      { mnem: 'JC addr', bytes: 3, cycles: '10/7', desc: 'Jump if Carry flag is set', mode: 'Direct' },
      { mnem: 'CALL addr', bytes: 3, cycles: 18, desc: 'Call subroutine (push PC to stack)', mode: 'Direct' },
      { mnem: 'RET', bytes: 1, cycles: 10, desc: 'Return from subroutine (pop PC from stack)', mode: 'Implied' },
    ]
  },
  {
    name: 'Machine Control', color: '#ec4899', instructions: [
      { mnem: 'NOP', bytes: 1, cycles: 4, desc: 'No Operation — wastes 4 T-states', mode: 'Implied' },
      { mnem: 'HLT', bytes: 1, cycles: 5, desc: 'Halt — stops CPU until interrupt', mode: 'Implied' },
      { mnem: 'EI', bytes: 1, cycles: 4, desc: 'Enable Interrupts', mode: 'Implied' },
      { mnem: 'DI', bytes: 1, cycles: 4, desc: 'Disable Interrupts', mode: 'Implied' },
      { mnem: 'SIM', bytes: 1, cycles: 4, desc: 'Set Interrupt Mask', mode: 'Implied' },
      { mnem: 'RIM', bytes: 1, cycles: 4, desc: 'Read Interrupt Mask', mode: 'Implied' },
    ]
  },
]

const ADDRESSING_MODES = [
  { name: 'Immediate', color: '#00d4ff', desc: 'Operand is part of instruction itself. Data follows opcode in memory.', example: 'MVI A, 25H  → A ← 25H' },
  { name: 'Register', color: '#10b981', desc: 'Operand is in a register. Source and destination are registers.', example: 'MOV A, B  → A ← B' },
  { name: 'Direct', color: '#7c3aed', desc: '16-bit memory address directly embedded in instruction (3 bytes total).', example: 'LDA 2050H  → A ← [2050H]' },
  { name: 'Register Indirect', color: '#f59e0b', desc: 'Register pair (HL/BC/DE) holds the effective address of operand in memory.', example: 'MOV A, M  → A ← [HL]' },
  { name: 'Implied', color: '#ec4899', desc: 'Operand is implicitly specified by the instruction. No explicit operand needed.', example: 'CMA  → A ← Ā (complement)' },
]

// Simple 8085 ALU Simulator
function ALUSimulator() {
  const [a, setA] = useState(0x0A)
  const [b, setB] = useState(0x05)
  const [op, setOp] = useState('ADD')

  const ops = {
    ADD: { fn: (a, b) => a + b, label: 'A + B', color: '#10b981' },
    SUB: { fn: (a, b) => a - b, label: 'A - B', color: '#ef4444' },
    AND: { fn: (a, b) => a & b, label: 'A AND B', color: '#00d4ff' },
    OR: { fn: (a, b) => a | b, label: 'A OR B', color: '#7c3aed' },
    XOR: { fn: (a, b) => a ^ b, label: 'A XOR B', color: '#f59e0b' },
    CMA: { fn: (a) => (~a) & 0xFF, label: 'NOT A', color: '#ec4899' },
  }

  const raw = ops[op].fn(a, b)
  const result = raw & 0xFF
  const carry = raw > 0xFF || raw < 0
  const zero = result === 0
  const sign = result >= 128
  const bits = result.toString(2).padStart(8, '0')
  const parity = bits.split('').filter(x => x === '1').length % 2 === 0

  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Panel style={{ flex: 1 }} title="OPERANDS">
        <Slider label="Register A (Accumulator)" min={0} max={255} value={a} onChange={setA} />
        <Slider label="Register B" min={0} max={255} value={b} onChange={setB} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          {Object.keys(ops).map(k => (
            <button key={k} onClick={() => setOp(k)} style={{
              padding: '5px 10px', borderRadius: 4,
              background: op === k ? `${ops[k].color}22` : 'transparent',
              border: `1px solid ${op === k ? ops[k].color : 'var(--border)'}`,
              color: op === k ? ops[k].color : 'var(--text3)',
              fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer'
            }}>{k}</button>
          ))}
        </div>
      </Panel>
      <Panel style={{ flex: 1 }} title="ALU RESULT">
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <div style={{ color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 12 }}>
            {`0x${a.toString(16).toUpperCase().padStart(2,'0')} ${ops[op].label.split(' ').slice(1).join(' ')} 0x${b.toString(16).toUpperCase().padStart(2,'0')}`}
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 32, color: ops[op].color, marginTop: 8 }}>
            {`0x${result.toString(16).toUpperCase().padStart(2,'0')}`}
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{result} decimal</div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { name: 'CY', val: carry ? 1 : 0 },
            { name: 'Z', val: zero ? 1 : 0 },
            { name: 'S', val: sign ? 1 : 0 },
            { name: 'P', val: parity ? 1 : 0 },
          ].map(f => (
            <div key={f.name} style={{
              flex: 1, textAlign: 'center', padding: '6px 4px', borderRadius: 4,
              background: f.val ? 'rgba(0,212,255,0.08)' : 'rgba(0,0,0,0.2)',
              border: `1px solid ${f.val ? 'rgba(0,212,255,0.3)' : 'var(--border)'}`
            }}>
              <div className="label">{f.name}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 18, color: f.val ? 'var(--accent)' : 'var(--text3)' }}>{f.val}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}

const TABS = [
  { id: 'groups', label: 'Instruction Groups' },
  { id: 'modes', label: 'Addressing Modes' },
  { id: 'alu', label: 'ALU Simulator' },
  { id: 'alp', label: 'ALP Programs' },
]

const ALP_PROGRAMS = [
  {
    title: '8-bit Addition',
    code: `; 8-bit Addition of two numbers
; Numbers stored at 2050H and 2051H
; Result stored at 2052H

LDA 2050H   ; Load first number to A
MOV B, A    ; Save in B

LDA 2051H   ; Load second number to A
ADD B       ; A = A + B

STA 2052H   ; Store result
HLT         ; Stop`,
    desc: 'Adds two 8-bit numbers stored in memory locations 2050H and 2051H. Result in 2052H.'
  },
  {
    title: '8-bit Subtraction',
    code: `; 8-bit Subtraction
; Minuend at 2050H, Subtrahend at 2051H

LDA 2050H   ; A = minuend
MOV B, A    ; B = minuend

LDA 2051H   ; A = subtrahend
SUB B       ; Wait, we need A - B

; Correct version:
LDA 2050H   ; A = first number
MOV B, A    ; B = first number
LDA 2051H   ; A = second number
MOV C, A    ; C = second number
MOV A, B    ; A = first number
SUB C       ; A = A - C

STA 2052H
HLT`,
    desc: 'Subtracts one 8-bit number from another. If CY=1, result is negative (2\'s complement form).'
  },
  {
    title: '1\'s Complement',
    code: `; Find 1's Complement of a number
; Number at 2050H, Result at 2051H

LDA 2050H   ; Load number
CMA         ; Complement each bit (flip all)
STA 2051H   ; Store result
HLT         ; Stop

; Example: A = 10110010 = B2H
; CMA → A = 01001101 = 4DH`,
    desc: 'Uses CMA instruction to flip all 8 bits of the accumulator.'
  },
  {
    title: '2\'s Complement',
    code: `; Find 2's Complement of a number
; Number at 2050H, Result at 2051H

LDA 2050H   ; Load number
CMA         ; Step 1: 1's complement
INR A       ; Step 2: Add 1

STA 2051H   ; Store result
HLT         ; Stop

; Example: A = 00110101 = 35H
; CMA → A = 11001010 = CAH
; INR → A = 11001011 = CBH
; 2's complement of 35H = CBH ✓`,
    desc: 'Two steps: CMA (1\'s complement) then INR A (add 1). Standard negation in 8085.'
  },
  {
    title: 'Find Largest Number',
    code: `; Find Largest in array of N numbers
; N = count at 2050H
; Array starts at 2051H

LDA 2050H   ; Load count N
MOV C, A    ; C = counter

LXI H, 2051H ; HL points to array start
MOV A, M    ; A = first element (max so far)
DCR C       ; Decrement counter

NEXT: INX H      ; HL++ (next element)
      MOV B, M   ; B = next element
      CMP B      ; Compare A with B
      JNC SKIP   ; Jump if A >= B (no change)
      MOV A, B   ; A = B (new maximum)

SKIP: DCR C      ; Decrement counter
      JNZ NEXT   ; Loop if not done

STA 2060H   ; Store largest number
HLT`,
    desc: 'Iterates through memory array comparing each element with current max. Uses CMP + JNC for conditional update.'
  },
]

export default function Ch2() {
  const [tab, setTab] = useState('groups')
  const [selGroup, setSelGroup] = useState(0)
  const [selInstr, setSelInstr] = useState(null)
  const [selMode, setSelMode] = useState(0)
  const [selAlp, setSelAlp] = useState(0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader code="CH-02" title="Instruction Set & Programming" sub="Instruction groups · Addressing modes · ALU · Assembly programs" />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', gap: 16 }}>
        {tab === 'groups' && (
          <>
            <Panel style={{ flex: 0.6 }} title="INSTRUCTION GROUPS">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {INSTRUCTION_GROUPS.map((g, i) => (
                  <motion.button key={g.name} whileHover={{ x: 3 }} onClick={() => { setSelGroup(i); setSelInstr(null) }}
                    style={{
                      padding: '10px 12px', borderRadius: 6,
                      background: selGroup === i ? `${g.color}15` : 'transparent',
                      border: `1px solid ${selGroup === i ? `${g.color}50` : 'var(--border)'}`,
                      color: selGroup === i ? g.color : 'var(--text2)',
                      cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--display)', fontWeight: 600, fontSize: 13
                    }}
                  >
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      {g.name}
                      <span className="chip" style={{ color: g.color }}>{g.instructions.length}</span>
                    </span>
                  </motion.button>
                ))}
              </div>
            </Panel>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Panel title={`${INSTRUCTION_GROUPS[selGroup].name.toUpperCase()} INSTRUCTIONS`}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {INSTRUCTION_GROUPS[selGroup].instructions.map(ins => (
                    <motion.div key={ins.mnem} whileHover={{ x: 2 }} onClick={() => setSelInstr(ins)}
                      style={{
                        padding: '8px 12px', borderRadius: 6, cursor: 'pointer',
                        background: selInstr?.mnem === ins.mnem ? 'rgba(0,212,255,0.06)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${selInstr?.mnem === ins.mnem ? 'rgba(0,212,255,0.25)' : 'var(--border)'}`,
                        display: 'flex', alignItems: 'center', gap: 12
                      }}>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: INSTRUCTION_GROUPS[selGroup].color, minWidth: 120 }}>{ins.mnem}</span>
                      <span style={{ color: 'var(--text2)', fontSize: 12, flex: 1 }}>{ins.desc}</span>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <span className="chip">{ins.bytes}B</span>
                        <span className="chip">{ins.cycles}T</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </Panel>
              <AnimatePresence mode="wait">
                {selInstr && (
                  <motion.div key={selInstr.mnem} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Panel title="INSTRUCTION DETAIL">
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                        <InfoBadge label="Mnemonic" value={selInstr.mnem} accent />
                        <InfoBadge label="Bytes" value={selInstr.bytes} />
                        <InfoBadge label="T-States" value={selInstr.cycles} />
                        <InfoBadge label="Mode" value={selInstr.mode} />
                      </div>
                      <div style={{ color: 'var(--text2)', fontSize: 13 }}>{selInstr.desc}</div>
                    </Panel>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}

        {tab === 'modes' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            <Panel style={{ flex: 0.5 }} title="ADDRESSING MODES">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {ADDRESSING_MODES.map((m, i) => (
                  <motion.button key={m.name} whileHover={{ x: 3 }} onClick={() => setSelMode(i)}
                    style={{
                      padding: '12px', borderRadius: 6, cursor: 'pointer', textAlign: 'left',
                      background: selMode === i ? `${m.color}15` : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${selMode === i ? `${m.color}50` : 'var(--border)'}`,
                    }}>
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 700, color: m.color, fontSize: 13 }}>{m.name}</div>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>{m.example}</div>
                  </motion.button>
                ))}
              </div>
            </Panel>
            <AnimatePresence mode="wait">
              <motion.div key={selMode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flex: 1 }}>
                <Panel title="MODE DETAIL">
                  <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 18, color: ADDRESSING_MODES[selMode].color, marginBottom: 12 }}>
                    {ADDRESSING_MODES[selMode].name} Addressing
                  </div>
                  <div style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.8, marginBottom: 16 }}>
                    {ADDRESSING_MODES[selMode].desc}
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 8, padding: '12px 16px', fontFamily: 'var(--mono)', fontSize: 13, color: ADDRESSING_MODES[selMode].color }}>
                    {ADDRESSING_MODES[selMode].example}
                  </div>
                </Panel>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {tab === 'alu' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <ALUSimulator />
          </div>
        )}

        {tab === 'alp' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            <Panel style={{ flex: 0.45 }} title="ALP PROGRAMS">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {ALP_PROGRAMS.map((p, i) => (
                  <motion.button key={p.title} whileHover={{ x: 3 }} onClick={() => setSelAlp(i)}
                    style={{
                      padding: '10px 12px', borderRadius: 6, textAlign: 'left', cursor: 'pointer',
                      background: selAlp === i ? 'rgba(0,212,255,0.06)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${selAlp === i ? 'rgba(0,212,255,0.25)' : 'var(--border)'}`,
                    }}>
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 600, fontSize: 13, color: selAlp === i ? 'var(--text)' : 'var(--text2)' }}>{p.title}</div>
                  </motion.button>
                ))}
              </div>
            </Panel>
            <AnimatePresence mode="wait">
              <motion.div key={selAlp} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Panel title="PROGRAM CODE">
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.9, color: 'var(--text2)', whiteSpace: 'pre', overflowX: 'auto' }}>
                    {ALP_PROGRAMS[selAlp].code.split('\n').map((line, i) => (
                      <div key={i} style={{ display: 'flex', gap: 12 }}>
                        <span style={{ color: 'var(--text3)', minWidth: 20, userSelect: 'none' }}>{i + 1}</span>
                        <span style={{ color: line.trim().startsWith(';') ? '#3d5a7a' : line.trim().match(/^[A-Z]+:/) ? 'var(--accent3)' : line.trim().match(/^[A-Z]/) ? 'var(--accent)' : 'var(--text2)' }}>{line}</span>
                      </div>
                    ))}
                  </div>
                </Panel>
                <Panel title="EXPLANATION">
                  <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.7 }}>{ALP_PROGRAMS[selAlp].desc}</div>
                </Panel>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
