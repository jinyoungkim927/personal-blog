/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"
import { Link } from "gatsby"

// Zhuangzi's tree: gnarled enough that no carpenter would want it, which is
// why it gets to grow old. Hover it and its shade settles over the page (at
// night, moonlight comes through instead). On a phone, a tap on the home page
// does what a hover does. The mark itself holds still.

const TRUNK: [string, number] = [`M 104 320 C 70 270 140 240 96 190 C 60 150 132 120 98 84 C 72 58 112 40 100 14`, 13]
const BRANCHES: [string, number][] = [
  [`M 96 190 C 70 176 40 186 22 172`, 9],
  [`M 110 176 C 140 166 150 138 182 132`, 9],
  [`M 98 84 C 74 78 60 56 38 52`, 8],
  [`M 106 96 C 136 92 152 70 176 74`, 8],
  [`M 101 40 C 118 30 128 14 148 10`, 7],
  [`M 22 172 C 16 160 8 158 4 148`, 6],
]

type Blob = { x: number; y: number; r: number; p: number; s: number }
type Fleck = { x: number; y: number; r: number; p: number }

// deterministic, so the shade falls the same way every time
const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const UselessMark: React.FC = () => {
  const linkRef = React.useRef<HTMLAnchorElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const shade = React.useRef({ alpha: 0, target: 0, raf: 0, blobs: [] as Blob[], flecks: [] as Fleck[], reduce: false, night: false, pinned: false })
  const [isHome, setIsHome] = React.useState(false)
  const [touch, setTouch] = React.useState(false)

  React.useEffect(() => {
    setIsHome(window.location.pathname === `/`)
    setTouch(window.matchMedia(`(hover: none)`).matches)
    shade.current.reduce = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches
  }, [])

  // ---- the shade ----
  // a canopy's worth of soft dark patches sized to the window, laid out from
  // wherever the mark is, and the sun-flecks that get through it
  const makeCanopy = React.useCallback(() => {
    const link = linkRef.current
    if (!link) return
    const rect = link.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const rand = mulberry32(3)
    const cx = rect.left + Math.max(300, vw * 0.3)
    const cy = rect.top + Math.max(220, vh * 0.34)
    const rx = Math.max(560, vw * 0.5)
    const ry = Math.max(360, vh * 0.55)
    const count = Math.round(70 * Math.min(2.2, (rx * ry) / (620 * 380)))
    const blobs: Blob[] = []
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2
      const rr = Math.sqrt(rand())
      blobs.push({ x: cx + Math.cos(a) * rr * rx, y: cy + Math.sin(a) * rr * ry, r: 60 + rand() * 120, p: rand() * 6.28, s: 0.7 + rand() * 0.6 })
    }
    const flecks: Fleck[] = []
    for (let i = 0; i < Math.round(count * 0.7); i++) {
      const a = rand() * Math.PI * 2
      const rr = Math.sqrt(rand())
      flecks.push({ x: cx + Math.cos(a) * rr * rx * 0.92, y: cy + Math.sin(a) * rr * ry * 0.92, r: 18 + rand() * 48, p: rand() * 6.28 })
    }
    shade.current.blobs = blobs
    shade.current.flecks = flecks
  }, [])

  const resize = React.useCallback(() => {
    const c = canvasRef.current
    if (!c) return
    const d = window.devicePixelRatio || 1
    c.width = (c.clientWidth || window.innerWidth) * d
    c.height = (c.clientHeight || window.innerHeight) * d
    shade.current.blobs = []
  }, [])

  const run = React.useCallback(() => {
    const st = shade.current
    if (st.raf) return
    const loop = (ts: number) => {
      const c = canvasRef.current
      const ctx = c?.getContext(`2d`)
      if (!c || !ctx) {
        st.raf = 0
        return
      }
      const d = window.devicePixelRatio || 1
      const t = ts / 1000
      // slow to settle, quick to lift
      st.alpha += (st.target - st.alpha) * (st.target ? (st.reduce ? 1 : 0.012) : 0.09)
      ctx.setTransform(d, 0, 0, d, 0, 0)
      ctx.clearRect(0, 0, c.width / d, c.height / d)
      if (st.alpha > 0.002) {
        ctx.globalCompositeOperation = `source-over`
        if (st.night) {
          // at night the same canopy lets moonlight through instead of casting shade
          for (const f of st.flecks) {
            const x = f.x + 9 * Math.sin(t * 0.22 + f.p)
            const y = f.y + 5 * Math.sin(t * 0.29 + f.p * 1.7)
            const r = f.r * 1.5
            const g = ctx.createRadialGradient(x, y, 0, x, y, r)
            g.addColorStop(0, `rgba(230,224,210,${(0.16 * st.alpha).toFixed(3)})`)
            g.addColorStop(1, `rgba(230,224,210,0)`)
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(x, y, r, 0, 6.2832)
            ctx.fill()
          }
        } else {
          for (const b of st.blobs) {
            const x = b.x + 7 * Math.sin(t * 0.25 * b.s + b.p)
            const y = b.y + 4 * Math.sin(t * 0.31 * b.s + b.p * 1.3)
            const g = ctx.createRadialGradient(x, y, 0, x, y, b.r)
            g.addColorStop(0, `rgba(28,27,24,${(0.13 * st.alpha).toFixed(3)})`)
            g.addColorStop(0.7, `rgba(28,27,24,${(0.07 * st.alpha).toFixed(3)})`)
            g.addColorStop(1, `rgba(28,27,24,0)`)
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(x, y, b.r, 0, 6.2832)
            ctx.fill()
          }
          // light through the leaves: erase soft spots that drift a little
          ctx.globalCompositeOperation = `destination-out`
          for (const f of st.flecks) {
            const x = f.x + 9 * Math.sin(t * 0.22 + f.p)
            const y = f.y + 5 * Math.sin(t * 0.29 + f.p * 1.7)
            const g = ctx.createRadialGradient(x, y, 0, x, y, f.r)
            g.addColorStop(0, `rgba(0,0,0,0.85)`)
            g.addColorStop(1, `rgba(0,0,0,0)`)
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(x, y, f.r, 0, 6.2832)
            ctx.fill()
          }
        }
        ctx.globalCompositeOperation = `source-over`
      }
      if (st.target === 0 && st.alpha < 0.01) {
        st.alpha = 0
        ctx.clearRect(0, 0, c.width / d, c.height / d)
        st.raf = 0
        return
      }
      st.raf = requestAnimationFrame(loop)
    }
    st.raf = requestAnimationFrame(loop)
  }, [])

  // if the shade is out when the sun sets, it becomes moonlight in place
  React.useEffect(() => {
    const onFlip = (e: Event) => {
      const night = (e as CustomEvent).detail?.night === true
      shade.current.night = night
      if (canvasRef.current) canvasRef.current.style.mixBlendMode = night ? `screen` : `multiply`
      if (shade.current.target > 0) run()
    }
    window.addEventListener(`mode-flip`, onFlip)
    return () => window.removeEventListener(`mode-flip`, onFlip)
  }, [run])

  React.useEffect(() => {
    resize()
    window.addEventListener(`resize`, resize)
    return () => {
      window.removeEventListener(`resize`, resize)
      cancelAnimationFrame(shade.current.raf)
    }
  }, [resize])

  const grow = () => {
    if (!shade.current.blobs.length) makeCanopy()
    const night = document.documentElement.classList.contains(`night`)
    shade.current.night = night
    if (canvasRef.current) canvasRef.current.style.mixBlendMode = night ? `screen` : `multiply`
    shade.current.target = 1
    run()
  }
  const lift = () => {
    if (shade.current.pinned) return
    shade.current.target = 0
    run()
  }
  // on the home page the mark has nowhere to go, so on a phone a tap toggles
  // the shade instead; a second tap lifts it
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isHome || !touch) return
    e.preventDefault()
    if (shade.current.pinned) {
      shade.current.pinned = false
      shade.current.target = 0
      run()
    } else {
      shade.current.pinned = true
      grow()
    }
  }

  return (
    <React.Fragment>
      <Link
        ref={linkRef}
        to="/"
        aria-label={isHome && touch ? `the useless tree` : `more useless - home`}
        onMouseEnter={grow}
        onMouseLeave={lift}
        onClick={onClick}
        sx={{
          display: `inline-flex`,
          color: `text`,
          transition: `color 0.15s ease`,
          "&:hover": { color: `secondary` },
        }}
      >
        <svg
          viewBox="0 0 200 320"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
          sx={{ width: `18px`, height: `29px`, display: `block`, overflow: `visible` }}
        >
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d={TRUNK[0]} strokeWidth={TRUNK[1]} />
            {BRANCHES.map(([d, w]) => (
              <path key={d} d={d} strokeWidth={w} />
            ))}
          </g>
        </svg>
      </Link>
      <canvas
        ref={canvasRef}
        aria-hidden
        sx={{
          // 100% of the viewport, not 100vw: on Windows the scrollbar takes
          // width and 100vw would spill past it and scroll the page sideways.
          // (A canvas is a replaced element, so left+right alone won't stretch it.)
          position: `fixed`,
          top: 0,
          left: 0,
          width: `100%`,
          height: `100%`,
          pointerEvents: `none`,
          mixBlendMode: `multiply`,
          zIndex: 20,
        }}
      />
    </React.Fragment>
  )
}

export default UselessMark
