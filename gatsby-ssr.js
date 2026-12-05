import * as React from "react"

// Import KaTeX CSS for SSR
import "katex/dist/katex.min.css"

// decide day or night before anything paints: the visitor's saved choice,
// otherwise the system setting
const modeScript = `(function(){try{var m=localStorage.getItem("mode");if(!m){m=window.matchMedia("(prefers-color-scheme: dark)").matches?"night":"day"}if(m==="night"){document.documentElement.classList.add("night")}}catch(e){}})();`

// where the sun is for this visitor, from their own clock: it rises in the
// east (left), stands high at noon, sets in the west (right) and warms as it goes
const sunScript = `(function(){try{var d=new Date(),h=d.getHours()+d.getMinutes()/60,p=Math.min(1,Math.max(0,(h-6)/14)),r=document.documentElement.style;r.setProperty("--sun-x",(8+84*p).toFixed(1)+"%");r.setProperty("--sun-y",(-6-14*Math.sin(Math.PI*p)).toFixed(1)+"%");r.setProperty("--sun-warm",(Math.abs(p-0.45)*1.6).toFixed(2));r.setProperty("--louver",(135+90*p).toFixed(0)+"deg")}catch(e){}})();`

export const onRenderBody = ({ setHeadComponents, setPreBodyComponents }) => {
  if (typeof global !== "undefined") {
    global.document = global.document || {
      createElement: () => ({}),
      createElementNS: () => ({ setAttribute: () => {} }),
    }
  }

  setPreBodyComponents([
    <script key="mode" dangerouslySetInnerHTML={{ __html: modeScript }} />,
    <script key="sun" dangerouslySetInnerHTML={{ __html: sunScript }} />,
  ])

  setHeadComponents([
    <link key="favicon-svg" rel="icon" type="image/svg+xml" href="/favicon.svg" />,
    <link key="favicon-32" rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />,
    <link key="favicon-16" rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />,
    <link key="favicon-apple" rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />,
    <link
      key="gfonts-preconnect-1"
      rel="preconnect"
      href="https://fonts.googleapis.com"
    />,
    <link
      key="gfonts-preconnect-2"
      rel="preconnect"
      href="https://fonts.gstatic.com"
      crossOrigin="anonymous"
    />,
    <link
      key="gfonts-garamond"
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;1,8..60,400&display=swap"
    />,
  ])
}
