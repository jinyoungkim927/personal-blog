/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"

// A line that opens to show more beneath it. With a mouse it opens on hover —
// after a moment's intent, so sweeping past doesn't shift the page, and with a
// moment's grace, so moving down into the list doesn't close it. A click holds
// it open; a second click closes it. On a phone a tap toggles it. Enter or
// Space toggles, Escape closes.

type DisclosureProps = {
  id: string
  summary: string
  className?: string
  children: React.ReactNode
}

const Disclosure: React.FC<DisclosureProps> = ({ id, summary, className, children }) => {
  const [open, setOpen] = React.useState(false)
  const pinned = React.useRef(false) // opened on purpose, by click or key
  const muted = React.useRef(false) // closed on purpose under the pointer: hover waits until it leaves
  const inside = React.useRef(false)
  const hoverable = React.useRef(false)
  const timer = React.useRef(0)

  React.useEffect(() => {
    hoverable.current = window.matchMedia(`(hover: hover)`).matches
    return () => window.clearTimeout(timer.current)
  }, [])

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }

  const onEnter = () => {
    inside.current = true
    if (!hoverable.current || pinned.current || muted.current) return
    later(() => setOpen(true), 90)
  }
  const onLeave = () => {
    inside.current = false
    muted.current = false
    window.clearTimeout(timer.current)
    if (hoverable.current && !pinned.current) later(() => setOpen(false), 240)
  }
  const toggle = () => {
    window.clearTimeout(timer.current)
    if (open && pinned.current) {
      pinned.current = false
      muted.current = inside.current
      setOpen(false)
    } else if (open) {
      pinned.current = true
    } else {
      pinned.current = true
      setOpen(true)
    }
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === `Escape` && open) {
      pinned.current = false
      muted.current = inside.current
      setOpen(false)
    }
  }

  return (
    <div className={className} onMouseEnter={onEnter} onMouseLeave={onLeave} onKeyDown={onKey}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        sx={{
          all: `unset`,
          display: `inline-flex`,
          alignItems: `center`,
          gap: `9px`,
          cursor: `pointer`,
          font: `inherit`,
          color: `text`,
          // a finger-sized target without changing the line's rhythm
          padding: `10px 12px 10px 0`,
          margin: `-10px 0`,
          "& svg": {
            position: `relative`,
            top: `1px`,
            color: `secondary`,
            transition: `transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), color 0.15s ease`,
          },
          "&:hover svg": { color: `text` },
          "&[aria-expanded='true'] svg": { color: `text`, transform: `rotate(90deg)` },
          "&:focus-visible": { outline: `1px solid`, outlineColor: `text`, outlineOffset: `2px` },
          "@media (prefers-reduced-motion: reduce)": { "& svg": { transition: `none` } },
        }}
      >
        <span>{summary}</span>
        <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
          <path
            d="M 3.2 1.6 L 6.8 5 L 3.2 8.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div id={id} className={open ? `reveal open` : `reveal`}>
        <div>{children}</div>
      </div>
    </div>
  )
}

export default Disclosure
