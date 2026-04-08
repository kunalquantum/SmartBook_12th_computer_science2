import { useState } from 'react'
import './styles/globals.css'
import Sidebar from './components/Sidebar'
import ChapterView from './components/ChapterView'

const CHAPTERS = [
  { id: 1, code: 'CH-01', title: '8085 Architecture', sub: 'Microprocessor Organization' },
  { id: 2, code: 'CH-02', title: 'Instruction Set', sub: 'Programming of 8085' },
  { id: 3, code: 'CH-03', title: 'Intel x86 Family', sub: 'Processor Evolution' },
  { id: 4, code: 'CH-04', title: 'Microcontrollers', sub: '8051 Architecture' },
  { id: 5, code: 'CH-05', title: 'Networking', sub: 'Topologies & OSI Model' },
]

export default function App() {
  const [active, setActive] = useState(1)
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar chapters={CHAPTERS} active={active} onSelect={setActive} />
      <ChapterView chapter={CHAPTERS.find(c => c.id === active)} />
    </div>
  )
}
