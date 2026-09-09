/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"

// the wheel: sun and moon ride opposite ends of an unseen wheel whose hub
// sits on the horizon line. Clicking turns it half a revolution — the sun
// swings down and under while the moon swings up and over, both visible
// mid-swing, clipped where they pass below the line. The mode itself is a
// class on <html>, set before paint by the script in gatsby-ssr.js; while
// the wheel turns, a short-lived `dusk` class on <html> lets the page's
// colors drift with it instead of snapping (see custom.css). The tree in
// the header feels the change too — a `mode-flip` event gives it a push of
// evening wind.
const ModeToggle: React.FC = () => {
  const [night, setNight] = React.useState(false)
  // transitions stay off until after the first paint, so a visitor arriving
  // at night doesn't watch the wheel turn itself on page load
  const [ready, setReady] = React.useState(false)
  const dusk = React.useRef<number>(0)

  React.useEffect(() => {
    setNight(document.documentElement.classList.contains(`night`))
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(dusk.current)
    }
  }, [])

  const flip = () => {
    const next = !night
    const root = document.documentElement
    const reduce = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches
    setNight(next) // the wheel starts turning now; the light turns with it
    if (!reduce) {
      root.classList.add(`dusk`)
      window.clearTimeout(dusk.current)
      dusk.current = window.setTimeout(() => root.classList.remove(`dusk`), 2800)
    }
    window.setTimeout(
      () => {
        root.classList.toggle(`night`, next)
        window.dispatchEvent(new CustomEvent(`mode-flip`, { detail: { night: next } }))
      },
      reduce ? 0 : 200
    )
    try {
      localStorage.setItem(`mode`, next ? `night` : `day`)
    } catch {
      // private mode; the choice just won't be remembered
    }
  }

  const turn = (deg: number) => ({
    transformBox: `view-box` as const,
    transform: `rotate(${deg}deg)`,
    transition: ready ? `transform 1.3s cubic-bezier(0.56, 0.03, 0.28, 1)` : `none`,
    "@media (prefers-reduced-motion: reduce)": { transition: `none` },
  })

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={night ? `Let the sun rise` : `Let the sun set`}
      title={night ? `Day` : `Night`}
      sx={{
        all: `unset`,
        cursor: `pointer`,
        color: `secondary`,
        display: `inline-flex`,
        minHeight: `32px`,
        alignItems: `center`,
        transition: `color 0.15s ease`,
        "&:hover": { color: `text` },
        "&:focus-visible": { outline: `1px solid`, outlineColor: `text`, outlineOffset: `3px` },
      }}
    >
      <svg
        viewBox="0 0 64 30"
        aria-hidden
        sx={{ width: `52px`, height: `24px`, display: `block` }}
      >
        <defs>
          <clipPath id="mt-sky">
            <rect x="-2" y="-4" width="68" height="27" />
          </clipPath>
          <mask id="mt-crescent">
            <circle cx="32" cy="39" r="5" fill="#fff" />
            <circle cx="34.4" cy="39" r="4.7" fill="#000" />
          </mask>
        </defs>
        <g clipPath="url(#mt-sky)">
          {/* the wheel's hub sits on the horizon; sun above, moon below */}
          <g sx={{ ...turn(night ? -180 : 0), transformOrigin: `32px 23px` }}>
            {/* each body counter-rotates so the crescent stays upright */}
            <g sx={{ ...turn(night ? 180 : 0), transformOrigin: `32px 7px` }}>
              <circle cx="32" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.25" />
            </g>
            <g sx={{ ...turn(night ? 180 : 0), transformOrigin: `32px 39px` }}>
              <circle cx="32" cy="39" r="5" fill="currentColor" mask="url(#mt-crescent)" />
            </g>
          </g>
        </g>
        <line x1="16" y1="23" x2="48" y2="23" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.45" />
      </svg>
    </button>
  )
}

export default ModeToggle
