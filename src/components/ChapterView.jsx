import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense } from 'react'

const chapters = {
  1: lazy(() => import('../chapters/ch1/Ch1')),
  2: lazy(() => import('../chapters/ch2/Ch2')),
  3: lazy(() => import('../chapters/ch3/Ch3')),
  4: lazy(() => import('../chapters/ch4/Ch4')),
  5: lazy(() => import('../chapters/ch5/Ch5')),
}

function Loader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 16 }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        style={{ width: 32, height: 32, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%' }}
      />
      <span className="label">Loading Simulator...</span>
    </div>
  )
}

export default function ChapterView({ chapter }) {
  const Component = chapters[chapter.id]
  return (
    <main style={{ flex: 1, height: '100vh', overflow: 'hidden', position: 'relative', background: 'var(--bg)' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={chapter.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
          style={{ height: '100%' }}
        >
          <Suspense fallback={<Loader />}>
            <Component />
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </main>
  )
}
