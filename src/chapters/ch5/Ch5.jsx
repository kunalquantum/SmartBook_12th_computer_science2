import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, InfoBadge, TabBar } from '../../components/UI'

const TABS = [
  { id: 'topology', label: 'Topologies' },
  { id: 'hardware', label: 'Network Hardware' },
  { id: 'media', label: 'Transmission Media' },
  { id: 'osi', label: 'OSI Model' },
  { id: 'types', label: 'LAN / MAN / WAN' },
]

// Topology node positions
const TOPOLOGIES = {
  star: {
    name: 'Star Topology',
    color: '#00d4ff',
    pros: ['Easy to add/remove nodes', 'Single failure doesn\'t crash network', 'Easy to troubleshoot'],
    cons: ['Hub/switch failure = total failure', 'Needs more cable', 'Dependent on central device'],
    nodes: [
      { id: 'hub', x: 200, y: 160, label: 'Switch', isHub: true },
      { id: 'n1', x: 200, y: 50, label: 'PC1' },
      { id: 'n2', x: 320, y: 100, label: 'PC2' },
      { id: 'n3', x: 340, y: 230, label: 'PC3' },
      { id: 'n4', x: 200, y: 280, label: 'PC4' },
      { id: 'n5', x: 60, y: 230, label: 'PC5' },
      { id: 'n6', x: 80, y: 100, label: 'PC6' },
    ],
    edges: [['hub','n1'],['hub','n2'],['hub','n3'],['hub','n4'],['hub','n5'],['hub','n6']]
  },
  bus: {
    name: 'Bus Topology',
    color: '#10b981',
    pros: ['Simple and cheap', 'Easy to install', 'Less cable needed'],
    cons: ['Single break = total failure', 'Limited cable length', 'Performance drops with more nodes'],
    nodes: [
      { id: 'n1', x: 40, y: 160, label: 'PC1' },
      { id: 'n2', x: 120, y: 160, label: 'PC2' },
      { id: 'n3', x: 200, y: 160, label: 'PC3' },
      { id: 'n4', x: 280, y: 160, label: 'PC4' },
      { id: 'n5', x: 360, y: 160, label: 'PC5' },
    ],
    edges: [['n1','n2'],['n2','n3'],['n3','n4'],['n4','n5']]
  },
  ring: {
    name: 'Ring Topology',
    color: '#7c3aed',
    pros: ['Equal access to all nodes', 'No collisions (token passing)', 'Performs well under heavy load'],
    cons: ['Single failure breaks ring', 'Difficult to add/remove nodes', 'Slower than star'],
    nodes: Array.from({length: 6}).map((_, i) => {
      const angle = (i * 60 - 90) * (Math.PI / 180)
      return { id: `n${i+1}`, x: 200 + 120 * Math.cos(angle), y: 160 + 110 * Math.sin(angle), label: `PC${i+1}` }
    }),
    edges: [['n1','n2'],['n2','n3'],['n3','n4'],['n4','n5'],['n5','n6'],['n6','n1']]
  },
  mesh: {
    name: 'Mesh Topology',
    color: '#f59e0b',
    pros: ['Highly reliable', 'Multiple paths available', 'No single point of failure'],
    cons: ['Very expensive (many cables)', 'Complex installation', 'Difficult to manage'],
    nodes: [
      { id: 'n1', x: 120, y: 80, label: 'R1' },
      { id: 'n2', x: 280, y: 80, label: 'R2' },
      { id: 'n3', x: 60, y: 200, label: 'R3' },
      { id: 'n4', x: 200, y: 200, label: 'R4' },
      { id: 'n5', x: 340, y: 200, label: 'R5' },
    ],
    edges: [['n1','n2'],['n1','n3'],['n1','n4'],['n2','n4'],['n2','n5'],['n3','n4'],['n4','n5'],['n3','n5']]
  },
  tree: {
    name: 'Tree (Hierarchical)',
    color: '#ec4899',
    pros: ['Hierarchical management', 'Easy to expand', 'Point-to-point wiring'],
    cons: ['Root failure = total failure', 'Complex cabling', 'Maintenance difficult'],
    nodes: [
      { id: 'root', x: 200, y: 40, label: 'Root Hub' },
      { id: 'h1', x: 100, y: 120, label: 'Hub 1' },
      { id: 'h2', x: 300, y: 120, label: 'Hub 2' },
      { id: 'n1', x: 40, y: 210, label: 'PC1' },
      { id: 'n2', x: 120, y: 210, label: 'PC2' },
      { id: 'n3', x: 250, y: 210, label: 'PC3' },
      { id: 'n4', x: 350, y: 210, label: 'PC4' },
    ],
    edges: [['root','h1'],['root','h2'],['h1','n1'],['h1','n2'],['h2','n3'],['h2','n4']]
  },
}

function TopologyCanvas({ topo, animNode }) {
  const t = TOPOLOGIES[topo]
  const findNode = id => t.nodes.find(n => n.id === id)
  return (
    <svg viewBox="0 0 400 310" width="100%" height="100%">
      <defs>
        <filter id="glow-n">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {t.edges.map(([a, b], i) => {
        const na = findNode(a), nb = findNode(b)
        return <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke={`${t.color}50`} strokeWidth={2} />
      })}
      {t.nodes.map(n => (
        <g key={n.id} filter={n.isHub ? 'url(#glow-n)' : undefined}>
          <circle cx={n.x} cy={n.y} r={n.isHub ? 22 : 16} fill={`${t.color}20`} stroke={n.isHub ? t.color : `${t.color}80`} strokeWidth={n.isHub ? 2 : 1} />
          <text x={n.x} y={n.y + 4} textAnchor="middle" fill={n.isHub ? t.color : '#7a9bbf'} fontSize={8} fontFamily="Space Mono,monospace">{n.label}</text>
        </g>
      ))}
      {/* Data packet animation */}
      {animNode && t.edges.length > 0 && (() => {
        const edge = t.edges[animNode % t.edges.length]
        const na = findNode(edge[0]), nb = findNode(edge[1])
        return (
          <motion.circle r={5} fill={t.color} opacity={0.9}
            animate={{ cx: [na.x, nb.x], cy: [na.y, nb.y] }}
            transition={{ duration: 0.8, ease: 'linear' }}
          />
        )
      })()}
    </svg>
  )
}

const OSI_LAYERS = [
  { num: 7, name: 'Application', color: '#ef4444', fn: 'User interface to network. HTTP, FTP, SMTP, DNS, Telnet.', unit: 'Data', device: 'Gateway/PC', protocols: 'HTTP, FTP, SMTP, DNS, DHCP' },
  { num: 6, name: 'Presentation', color: '#f97316', fn: 'Data translation, encryption, compression. JPEG, MPEG, SSL.', unit: 'Data', device: 'Gateway', protocols: 'SSL/TLS, JPEG, MPEG, ASCII' },
  { num: 5, name: 'Session', color: '#f59e0b', fn: 'Establishes, manages, terminates sessions. NetBIOS, RPC.', unit: 'Data', device: 'Gateway', protocols: 'NetBIOS, RPC, NFS' },
  { num: 4, name: 'Transport', color: '#10b981', fn: 'End-to-end delivery, error recovery, flow control. TCP/UDP.', unit: 'Segment', device: 'Gateway', protocols: 'TCP, UDP, SCTP' },
  { num: 3, name: 'Network', color: '#00d4ff', fn: 'Routing, logical addressing (IP). Router operates here.', unit: 'Packet', device: 'Router', protocols: 'IP, ICMP, OSPF, BGP' },
  { num: 2, name: 'Data Link', color: '#7c3aed', fn: 'MAC addressing, framing, error detection. Switch/Bridge here.', unit: 'Frame', device: 'Switch/Bridge', protocols: 'Ethernet, Wi-Fi, PPP' },
  { num: 1, name: 'Physical', color: '#ec4899', fn: 'Bits over medium. Cables, hubs, connectors, signals.', unit: 'Bits', device: 'Hub/Repeater', protocols: 'Ethernet cable, Fiber, Wi-Fi radio' },
]

const HARDWARE = [
  { name: 'Hub', layer: 1, color: '#ec4899', desc: 'Physical layer device. Broadcasts all incoming data to all ports. Causes collisions. Being replaced by switches.', icon: '●' },
  { name: 'Repeater', layer: 1, color: '#ec4899', desc: 'Regenerates and amplifies weak signals for longer cable runs. Works at bit level.', icon: '↔' },
  { name: 'Switch', layer: 2, color: '#7c3aed', desc: 'Data Link layer. Learns MAC addresses and sends frames only to destination port. Reduces collisions. Most common in LANs.', icon: '⊞' },
  { name: 'Bridge', layer: 2, color: '#7c3aed', desc: 'Connects two similar LAN segments. Filters traffic using MAC addresses. Reduces collision domain.', icon: '⊓' },
  { name: 'Router', layer: 3, color: '#00d4ff', desc: 'Network layer. Routes IP packets between different networks. Uses routing tables. Connects LAN to Internet.', icon: '◉' },
  { name: 'Gateway', layer: 4, color: '#10b981', desc: 'Translates between incompatible protocols. Operates at all 7 layers. Used to connect networks with different architectures.', icon: '⬡' },
]

export default function Ch5() {
  const [tab, setTab] = useState('topology')
  const [topoSel, setTopoSel] = useState('star')
  const [animFrame, setAnimFrame] = useState(0)
  const [selOSI, setSelOSI] = useState(null)
  const [selHW, setSelHW] = useState(null)

  useEffect(() => {
    const t = setInterval(() => setAnimFrame(f => f + 1), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader code="CH-05" title="Networking Technology" sub="Topologies · Hardware · Transmission media · OSI model · LAN/MAN/WAN" />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', gap: 16 }}>
        {tab === 'topology' && (
          <>
            <div style={{ flex: 0.5, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Panel title="SELECT TOPOLOGY">
                {Object.keys(TOPOLOGIES).map(k => (
                  <motion.button key={k} whileHover={{ x: 3 }} onClick={() => setTopoSel(k)}
                    style={{
                      display: 'block', width: '100%', padding: '10px 12px', marginBottom: 4, borderRadius: 6,
                      textAlign: 'left', cursor: 'pointer',
                      background: topoSel === k ? `${TOPOLOGIES[k].color}15` : 'transparent',
                      border: `1px solid ${topoSel === k ? `${TOPOLOGIES[k].color}50` : 'var(--border)'}`,
                      color: topoSel === k ? TOPOLOGIES[k].color : 'var(--text2)',
                      fontFamily: 'var(--display)', fontWeight: 600, fontSize: 13
                    }}>{TOPOLOGIES[k].name}</motion.button>
                ))}
              </Panel>
            </div>
            <div style={{ flex: 1.2 }}>
              <Panel title={`${TOPOLOGIES[topoSel].name.toUpperCase()} — LIVE SIMULATION`} style={{ height: '100%' }}>
                <TopologyCanvas topo={topoSel} animNode={animFrame} />
              </Panel>
            </div>
            <div style={{ flex: 0.7, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Panel title="ADVANTAGES">
                {TOPOLOGIES[topoSel].pros.map(p => (
                  <div key={p} style={{ display: 'flex', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 12 }}>
                    <span style={{ color: 'var(--green)' }}>✓</span> {p}
                  </div>
                ))}
              </Panel>
              <Panel title="DISADVANTAGES">
                {TOPOLOGIES[topoSel].cons.map(c => (
                  <div key={c} style={{ display: 'flex', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 12 }}>
                    <span style={{ color: 'var(--red)' }}>✗</span> {c}
                  </div>
                ))}
              </Panel>
            </div>
          </>
        )}

        {tab === 'osi' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            <Panel style={{ flex: 0.6 }} title="OSI MODEL — 7 LAYERS">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {OSI_LAYERS.map(l => (
                  <motion.div key={l.num} whileHover={{ x: 4 }} onClick={() => setSelOSI(l)}
                    style={{
                      padding: '10px 12px', borderRadius: 6, cursor: 'pointer',
                      background: selOSI?.num === l.num ? `${l.color}15` : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${selOSI?.num === l.num ? `${l.color}50` : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', gap: 12
                    }}>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 18, color: l.color, minWidth: 24, textAlign: 'center' }}>{l.num}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: 'var(--display)', fontWeight: 700, color: l.color, fontSize: 13 }}>{l.name} Layer</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>PDU: {l.unit} · {l.device}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Panel>
            <AnimatePresence mode="wait">
              {selOSI ? (
                <motion.div key={selOSI.num} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <Panel title="LAYER DETAIL">
                    <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 22, color: selOSI.color }}>
                      Layer {selOSI.num}: {selOSI.name}
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>{selOSI.fn}</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <InfoBadge label="PDU" value={selOSI.unit} accent />
                      <InfoBadge label="Device" value={selOSI.device} />
                    </div>
                  </Panel>
                  <Panel title="PROTOCOLS AT THIS LAYER">
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: selOSI.color, lineHeight: 2 }}>
                      {selOSI.protocols.split(', ').map(p => (
                        <span key={p} style={{ display: 'inline-block', margin: '2px 4px', padding: '2px 8px', borderRadius: 4, background: `${selOSI.color}15`, border: `1px solid ${selOSI.color}30` }}>{p}</span>
                      ))}
                    </div>
                  </Panel>
                </motion.div>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>
                  ← Select a layer to view details
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {tab === 'hardware' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            <Panel style={{ flex: 0.6 }} title="NETWORK DEVICES">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {HARDWARE.map(h => (
                  <motion.div key={h.name} whileHover={{ x: 4 }} onClick={() => setSelHW(h)}
                    style={{
                      padding: '10px 14px', borderRadius: 6, cursor: 'pointer',
                      background: selHW?.name === h.name ? `${h.color}10` : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${selHW?.name === h.name ? `${h.color}40` : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', gap: 12
                    }}>
                    <span style={{ fontSize: 20, color: h.color }}>{h.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: 'var(--display)', fontWeight: 700, color: h.color }}>{h.name}</div>
                    </div>
                    <span className="chip" style={{ color: h.color, borderColor: `${h.color}30` }}>Layer {h.layer}</span>
                  </motion.div>
                ))}
              </div>
            </Panel>
            <AnimatePresence mode="wait">
              {selHW ? (
                <motion.div key={selHW.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flex: 1 }}>
                  <Panel title="DEVICE DETAIL">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                      <span style={{ fontSize: 40, color: selHW.color }}>{selHW.icon}</span>
                      <div>
                        <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 24, color: selHW.color }}>{selHW.name}</div>
                        <span className="chip" style={{ color: selHW.color, borderColor: `${selHW.color}30` }}>OSI Layer {selHW.layer}</span>
                      </div>
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.8 }}>{selHW.desc}</div>
                  </Panel>
                </motion.div>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>
                  ← Select a device to view details
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {tab === 'media' && (
          <div style={{ flex: 1, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              {
                name: 'Twisted Pair Cable', type: 'Guided', color: '#10b981',
                variants: ['UTP (Unshielded Twisted Pair) — Common in LANs, cheapest, Cat5/Cat6', 'STP (Shielded Twisted Pair) — Has metallic shield, reduces EMI'],
                speed: 'Up to 10 Gbps (Cat6A)', range: 'Up to 100m', cost: 'Low',
                use: 'LAN, telephone lines, Ethernet'
              },
              {
                name: 'Coaxial Cable', type: 'Guided', color: '#f59e0b',
                variants: ['Thicknet (10Base5) — Backbone networks', 'Thinnet (10Base2) — Cheaper, easier to work with', 'Used in cable TV, older Ethernet'],
                speed: 'Up to 10 Mbps (old networks)', range: '500m (thicknet)', cost: 'Medium',
                use: 'Cable TV, legacy Ethernet'
              },
              {
                name: 'Fiber Optic', type: 'Guided', color: '#00d4ff',
                variants: ['Single-mode — Long distance (km range), laser light source', 'Multi-mode — Short distance, LED light source, cheaper'],
                speed: 'Up to 100 Gbps+', range: 'Up to 100 km', cost: 'High',
                use: 'Backbone, WAN, internet backbone'
              },
              {
                name: 'Radio Waves', type: 'Unguided', color: '#7c3aed',
                variants: ['Wi-Fi (802.11) — Indoor wireless LAN', 'Bluetooth — Short range personal area network', 'Cellular (3G/4G/5G) — Wide area wireless'],
                speed: 'Varies (Wi-Fi ~1 Gbps)', range: 'Varies', cost: 'Medium',
                use: 'Wireless LANs, mobile networks'
              },
              {
                name: 'Microwave', type: 'Unguided', color: '#ec4899',
                variants: ['Terrestrial Microwave — Line-of-sight dishes', 'Satellite Microwave — via geostationary satellite'],
                speed: 'Up to 155 Mbps', range: 'Hundreds of km', cost: 'High',
                use: 'WAN backbone, satellite internet'
              },
              {
                name: 'Infrared', type: 'Unguided', color: '#ef4444',
                variants: ['Short range, line-of-sight', 'TV remote, IrDA standard', 'Used in old laptops and phones'],
                speed: 'Up to 4 Mbps (IrDA)', range: '1–2 meters', cost: 'Very Low',
                use: 'Remote controls, short-range data transfer'
              },
            ].map(m => (
              <Panel key={m.name} style={{ flex: '1 1 280px' }}>
                <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 }}>
                  <span style={{ fontFamily: 'var(--display)', fontWeight: 700, color: m.color, flex: 1 }}>{m.name}</span>
                  <span className="chip" style={{ color: m.type === 'Guided' ? 'var(--green)' : 'var(--accent3)' }}>{m.type}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  <InfoBadge label="Speed" value={m.speed} />
                  <InfoBadge label="Range" value={m.range} />
                </div>
                {m.variants.map(v => (
                  <div key={v} style={{ display: 'flex', gap: 6, padding: '4px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 11 }}>
                    <span style={{ color: m.color, flexShrink: 0 }}>▸</span> {v}
                  </div>
                ))}
              </Panel>
            ))}
          </div>
        )}

        {tab === 'types' && (
          <div style={{ flex: 1, display: 'flex', gap: 16 }}>
            {[
              {
                name: 'LAN', full: 'Local Area Network', color: '#10b981', range: 'Up to 1 km',
                speed: '10 Mbps – 10 Gbps', ownership: 'Private',
                desc: 'Connects computers within a building, office, or campus. Uses Ethernet or Wi-Fi. High speed, low cost, low error rate.',
                examples: ['School computer lab', 'Office network', 'Home network (Wi-Fi router)', 'University campus network'],
                protocols: 'Ethernet, Wi-Fi (802.11), Token Ring'
              },
              {
                name: 'MAN', full: 'Metropolitan Area Network', color: '#00d4ff', range: '1 – 100 km',
                speed: '1 Mbps – 1 Gbps', ownership: 'Public/Private',
                desc: 'Covers a city or metropolitan area. Often interconnects LANs. Can be owned by ISPs or government bodies.',
                examples: ['City-wide broadband', 'Cable TV network', 'City surveillance CCTV', 'University spanning multiple buildings in a city'],
                protocols: 'DQDB, ATM, SONET, Metro Ethernet'
              },
              {
                name: 'WAN', full: 'Wide Area Network', color: '#7c3aed', range: '100 km+',
                speed: 'Lower than LAN', ownership: 'Public/Leased',
                desc: 'Spans countries or the entire globe. The Internet is the largest WAN. Uses public/leased lines, satellites, optical fiber.',
                examples: ['The Internet', 'Bank ATM network', 'International corporate VPN', 'Satellite TV network'],
                protocols: 'TCP/IP, MPLS, Frame Relay, ATM'
              },
            ].map(n => (
              <Panel key={n.name} style={{ flex: 1 }}>
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                  <div style={{ fontFamily: 'var(--display)', fontWeight: 900, fontSize: 40, color: n.color }}>{n.name}</div>
                  <div style={{ color: 'var(--text2)', fontSize: 13 }}>{n.full}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12, justifyContent: 'center' }}>
                  <InfoBadge label="Range" value={n.range} />
                  <InfoBadge label="Speed" value={n.speed} />
                  <InfoBadge label="Ownership" value={n.ownership} />
                </div>
                <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.7, marginBottom: 12 }}>{n.desc}</div>
                <div className="label" style={{ marginBottom: 6 }}>Examples</div>
                {n.examples.map(e => (
                  <div key={e} style={{ display: 'flex', gap: 8, padding: '4px 0', borderBottom: '1px solid var(--border)', color: 'var(--text2)', fontSize: 12 }}>
                    <span style={{ color: n.color }}>▸</span> {e}
                  </div>
                ))}
              </Panel>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
