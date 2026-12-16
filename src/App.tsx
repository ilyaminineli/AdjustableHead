import { useEffect, useId, useState, type ReactNode } from "react"

type Geometry = { width: number; height: number; jaw: number; turn: number; tilt: number }
type FeatureSlot = (feature: { side: "left" | "right" | "center"; blink: number; turn: number }) => ReactNode

const neutral: Geometry = { width: 100, height: 100, jaw: 50, turn: 0, tilt: 0 }
const maxTurn = 55
const views = [{ label: "¾ Left", turn: -45 }, { label: "Front", turn: 0 }, { label: "¾ Right", turn: 45 }]
const presets = [
  { label: "Narrow / long", note: "Tapered jaw · taller cranium", geometry: { ...neutral, width: 89, height: 108, jaw: 24 } },
  { label: "Balanced", note: "Neutral front-view base", geometry: neutral },
  { label: "Wide", note: "Fuller cheeks · wider jaw", geometry: { ...neutral, width: 113, height: 97, jaw: 76 } },
  { label: "Short / compact", note: "Shorter face · softer chin", geometry: { ...neutral, width: 107, height: 88, jaw: 61 } },
]
const controls: { key: keyof Geometry; label: string; min: number; max: number; unit: string }[] = [
  { key: "width", label: "Head width", min: 82, max: 118, unit: "%" },
  { key: "height", label: "Head height", min: 84, max: 114, unit: "%" },
  { key: "jaw", label: "Jaw fullness", min: 10, max: 90, unit: "%" },
  { key: "turn", label: "Head turn", min: -maxTurn, max: maxTurn, unit: "°" },
  { key: "tilt", label: "Head tilt", min: -15, max: 15, unit: "°" },
]

function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    head: <><path d="M5 8a7 7 0 0 1 14 0c0 6-3 9-7 11-4-2-7-5-7-11Z"/><path d="M5 10h14m-7-8v17"/></>,
    book: <><path d="M5 3h11l3 3v15H5zM8 8h7m-7 4h7m-7 4h4"/></>,
    arrow: <path d="M6 18 18 6M8 6h10v10"/>,
    grid: <path d="M10 4 7 20M17 4l-3 16M4 10h16M3 15h16"/>,
    reset: <><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></>,
    play: <path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>,
    pause: <path d="M8 5v14m8-14v14" strokeWidth="3"/>,
    chevron: <path d="m6 9 6 6 6-6"/>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function PrototypeEye({ blink }: { blink: number }) {
  if (blink > .9) return <path d="M-22 0Q0 3 22 0" fill="none" stroke="#28242f" strokeWidth="2"/>
  return <g transform={`scale(1 ${1 - blink})`}>
    <path d="M-24 1 -19-2 16-3 23 0 17 11-17 11Z" fill="#fcf8f8" stroke="#4b424d" strokeWidth="1.05"/>
    <path d="M-11-2H10L8 10H-8Z" fill="#aaa0b0" stroke="#726779" strokeWidth=".65"/>
    <path d="M-3-2H3V5Q0 8-3 5Z" fill="#29242f"/>
    <path d="M-26 2-19-3 17-4 25 0 16-1-19 0Z" fill="#28242f"/>
    <path d="M-14 11Q0 13 14 11" fill="none" stroke="#645969" strokeWidth=".85"/>
  </g>
}

type Point = readonly [x: number, y: number]
type Ring = { y: number; width: number; depth: number; center: number }
const planesKey = [
  { label: "Cranium", fill: "#e6dcef" },
  { label: "Temple", fill: "#dae5df" },
  { label: "Midface", fill: "#f3e4d4" },
  { label: "Jaw", fill: "#f1dce3" },
  { label: "Underjaw", fill: "#c6c8df" },
]

function curve(points: Point[], closed = false) {
  const end = points.length - 1
  const at = (index: number) => points[closed ? (index + points.length) % points.length : Math.max(0, Math.min(end, index))]
  const pair = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`
  let d = `M ${at(0).join(" ")}`
  for (let i = 0; i < (closed ? points.length : end); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += ` C ${pair(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)} ${pair(c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)} ${c.join(" ")}`
  }
  return closed ? `${d} Z` : d
}

function construction(jaw: number, turn: number) {
  // 165.33 SVG units per model unit: a 1.10 × 1.50 u front face.
  const unit = 248 / 1.5
  const top = 31
  const y = (value: number) => top + value * unit
  const yaw = turn * Math.PI / 180
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)
  const project = (x: number, z: number) => x * cos + z * sin
  const stations: Ring[] = [
    { y: top, width: 0, depth: 0, center: -12 }, // crown
    { y: 55, width: 57, depth: 57, center: -13 }, // cranial cap
    { y: 103, width: .55 * unit, depth: 85, center: -11 }, // forehead
    { y: y(.75), width: 87, depth: 83, center: -6 }, // temple
    { y: y(1), width: 78, depth: 71, center: 1 }, // cheekbone
    { y: 224, width: 49 + jaw * .22, depth: 48, center: 15 }, // jaw angle
    { y: 263, width: 17 + jaw * .11, depth: 20, center: 42 }, // chin plane
    { y: y(1.5), width: 0, depth: 0, center: 51 },
  ]
  const edge = ({ y: height, width, depth, center }: Ring, side = 0): Point => [
    center * sin + side * Math.hypot(width * cos, depth * sin), height,
  ]
  const outline = curve([
    edge(stations[0]),
    ...stations.slice(1, -1).map((ring) => edge(ring, 1)),
    edge(stations[stations.length - 1]),
    ...stations.slice(1, -1).reverse().map((ring) => edge(ring, -1)),
  ], true)
  const eyeRing = stations[3]
  const eyeHalfSpan = .22 * unit
  const eyes = ([-1, 1] as const).map((side) => {
    const angle = Math.asin(side * eyeHalfSpan / eyeRing.width)
    const facing = Math.cos(angle + yaw)
    return {
      side,
      x: project(side * eyeHalfSpan, eyeRing.center + eyeRing.depth * Math.cos(angle)),
      y: y(.75),
      scale: Math.max(.14, facing / Math.cos(angle)),
    }
  })
  return { y, sin, cos, project, outline, eyes }
}

/** Feature renderers receive SVG-local coordinates: each eye uses about 52×16 units,
 * centered at its upper lash line, and the mouth uses about 30×12 at lip center. */
export function HeadRig({ geometry = neutral, guides = false, planes = false, blink = 0, simple = false, renderEye, renderMouth }: {
  geometry?: Geometry; guides?: boolean; planes?: boolean; blink?: number; simple?: boolean; renderEye?: FeatureSlot; renderMouth?: FeatureSlot
}) {
  const { width, height, jaw, turn, tilt } = geometry
  const id = useId()
  const clip = `${id}-head`
  const paint = `${id}-paint`
  const { y, sin, cos, project, outline, eyes } = construction(jaw, turn)
  const neckCenter = -27 * sin
  const neckWidth = 37 + jaw * .08
  const neckLeft = neckCenter - neckWidth
  const neckRight = neckCenter + neckWidth
  const neck = `M ${neckLeft - 7} 219 C ${neckLeft + 1} 266 ${neckLeft + 10} 302 ${neckLeft - 27} 325
                M ${neckRight + 7} 219 C ${neckRight - 1} 266 ${neckRight - 10} 302 ${neckRight + 27} 325`
  const pivotX = project(0, 78)
  const midfaceX = project(0, 72)
  const lipX = project(0, 64)
  const chinX = project(0, 51)
  const nose = `M ${project(-2, 75)} ${y(.85)} Q ${project(-1, 76)} ${y(.94)} ${project(0, 86)} ${y(.98)}
                Q ${project(1, 86)} ${y(1)} ${project(6, 78)} ${y(1) + 1}`
  const ear = (side: -1 | 1, opacity = 1) => (
    <g key={side} opacity={opacity} transform={`translate(${project(side * 89, -22)} ${y(.75) + 2}) scale(${side * (1 - side * sin * .28)} 1)`}>
      <path d="M-6 6 C6-13 21-11 21 6 C21 21 9 40-4 39 Q-10 24-6 6Z" fill={planes ? "#ede0d7" : "#ebdfe5"} stroke="#382f3a" strokeWidth="1.55"/>
      <path d="M3 5C15-7 19 3 13 14Q7 18 7 26M5 12Q11 11 12 15" stroke="#987580" strokeWidth="1"/>
    </g>
  )
  return (
    <svg viewBox="0 0 320 357" className="block h-full w-full overflow-visible" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <clipPath id={clip}><path d={outline}/></clipPath>
        <radialGradient id={paint} cx={`${44 + sin * 22}%`} cy="26%" r="77%">
          <stop offset="0%" stopColor="#fcf7f7"/>
          <stop offset="72%" stopColor="#f2e8eb"/>
          <stop offset="100%" stopColor="#e7d9e1"/>
        </radialGradient>
      </defs>
      <g transform={`translate(160 176) rotate(${tilt}) scale(${width / 100} ${height / 100}) translate(0 -176)`}>
        <path d={`M ${neckLeft - 7} 219 C ${neckLeft + 1} 266 ${neckLeft + 10} 302 ${neckLeft - 27} 325 Q ${neckCenter} 341 ${neckRight + 27} 325 C ${neckRight - 10} 302 ${neckRight - 1} 266 ${neckRight + 7} 219Z`} fill={planes ? planesKey[4].fill : "#eee5e9"}/>
        <path d={`M ${neckLeft - 4} 234 Q ${neckCenter} 256 ${neckRight + 4} 234 L ${neckRight - 3} 283 Q ${chinX * .5 + neckCenter * .5} ${299 - Math.abs(sin) * 10} ${neckLeft + 3} 283Z`} fill={planes ? "#a9abc9" : "#bcaec0"}/>
        <path d={neck} stroke="#382f3a" strokeWidth="1.6"/>
        {ear(-1)}
        {ear(1)}
        <g clipPath={`url(#${clip})`}>
          <path d={outline} fill={planes ? planesKey[0].fill : `url(#${paint})`}/>
          <path d={`M-112 143 Q${pivotX} 163 112 143 V208 Q${midfaceX} 239-112 208Z`} fill={planes ? planesKey[2].fill : "#f1e3e7"} opacity={planes ? 1 : .44}/>
          <path d={`M-112 208 Q${midfaceX} 239 112 208 V300H-112Z`} fill={planes ? planesKey[3].fill : "#e6d7e0"} opacity={planes ? 1 : .45}/>
          {([-1, 1] as const).map((side) => {
            const browSide = project(side * 75, 33)
            const cheekSide = project(side * 70, 48)
            return <path key={side} d={`M${side * 114} 99 Q${browSide} 108 ${browSide} 142 Q${browSide} 172 ${cheekSide} 199 Q${cheekSide} 215 ${lipX + side * 34} 248 L${side * 120} 260Z`} fill={planes ? planesKey[1].fill : "#cbb8cb"} opacity={planes ? 1 : .19 + Math.max(0, -side * sin) * .31}/>
          })}
          {guides && <g strokeWidth=".9" strokeDasharray="3 4">
            <path d={curve([[project(0, -12), 31], [project(0, 54), y(.25)], [pivotX, y(.75)], [midfaceX, y(1)], [lipX, y(1.25)], [chinX, y(1.5)]])} stroke="#947e9a"/>
            <path d={`M-106 ${y(.75) - 8} Q${pivotX} ${y(.75) + 8} 106 ${y(.75) - 8}`} stroke="#a05d61"/>
            <path d={`M-106 ${y(.25) - 10} Q${project(0, 54)} ${y(.25) + 10} 106 ${y(.25) - 10} M${midfaceX - 8} ${y(1)}h16 M${lipX - 9} ${y(1.25)}h18`} stroke="#a58da4"/>
          </g>}
          {!simple && <>
            {eyes.map(({ side, x, y: eyeY, scale }) => (
              <g key={side} transform={`translate(${x} ${eyeY}) scale(${scale * .84} 1)`}>
                <path d={side < 0 ? "M-24-12Q-11-17 18-12" : "M-18-12Q11-17 24-12"} stroke="#504450" strokeWidth="1.7"/>
                {renderEye ? renderEye({ side: side < 0 ? "left" : "right", blink, turn }) : <PrototypeEye blink={blink}/>}
              </g>
            ))}
            <path d={nose} stroke="#936c79" strokeWidth="1.15"/>
            <g transform={`translate(${lipX} ${y(1.25)}) scale(${cos} 1)`}>
              {renderMouth ? renderMouth({ side: "center", blink, turn }) : <>
                <path d="M-13-1Q-4 1 0 0Q5 1 13-1" stroke="#54414d" strokeWidth="1.4"/>
                <path d="M-5 5Q0 6 5 5" stroke="#a8818b" strokeWidth=".9"/>
              </>}
            </g>
          </>}
        </g>
        <path d={outline} stroke="#382f3a" strokeWidth="1.7"/>
        {Math.abs(sin) > .35 && <g clipPath={`url(#${clip})`}>{ear(sin > 0 ? -1 : 1, Math.min(1, (Math.abs(sin) - .35) / .32))}</g>}
      </g>
    </svg>
  )
}

const monoLabel = "font-mono text-sm font-medium uppercase tracking-[.12em]"
const button = "inline-flex min-h-11 items-center justify-center gap-2 border border-rule px-3 text-sm font-semibold transition-colors hover:bg-wash"

function SectionLabel({ children }: { children: ReactNode }) {
  return <span className={`inline-flex items-center gap-2.5 ${monoLabel}`}><span className="size-1.5 shrink-0 bg-signal" aria-hidden="true"/>{children}</span>
}

function ReferencePlate() {
  const [failed, setFailed] = useState(false)
  return failed
    ? <p className="border border-rule p-6 text-sm text-muted">The reference plate couldn’t load. The head rig is still available above.</p>
    : <img src="/assets/df66901806dcd506.png" width={1536} height={1024} className="h-auto w-full border border-rule" alt="Eli Lab technical reference showing the anime head construction, front and profile views, eye states, and four head proportions." onError={() => setFailed(true)} />
}

export default function App() {
  const [geometry, setGeometry] = useState(neutral)
  const [guides, setGuides] = useState(true)
  const [planes, setPlanes] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [clock, setClock] = useState(0)
  const [plate, setPlate] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => {
      setReducedMotion(preference.matches)
      if (preference.matches) setPlaying(false)
    }
    preference.addEventListener("change", update)
    return () => preference.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!playing || reducedMotion) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      setClock((now - start) / 1000)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, reducedMotion])

  const visible = playing ? {
    ...geometry,
    turn: geometry.turn + Math.min(38, maxTurn - Math.abs(geometry.turn)) * Math.sin(clock * 1.5),
    tilt: Math.max(-15, Math.min(15, geometry.tilt + 4 * Math.sin(clock * 1.5))),
  } : geometry
  const blink = playing ? Math.max(0, 1 - Math.abs((clock % 3.8) - 2) / .105) : 0
  const chosen = presets.find((preset) => (["width", "height", "jaw"] as const).every((key) => preset.geometry[key] === geometry[key]))
  const view = Math.abs(visible.turn) < 4 ? "Front view" : `${Math.abs(visible.turn) >= 35 ? "Three-quarter" : "Turn"} ${visible.turn < 0 ? "left" : "right"}`

  function reset() {
    setGeometry(neutral)
    setPlaying(false)
    setClock(0)
    setGuides(true)
    setPlanes(false)
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule">
        <div className="mx-auto flex min-h-16 max-w-[1336px] flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:px-8 xl:px-11">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-md bg-signal text-white"><Icon name="head" size={21}/></span>
            <span className="font-mono text-sm font-semibold tracking-[.18em]">ELI LAB</span>
            <span className="hidden border-l border-rule pl-3 text-sm text-muted sm:inline">Component studies</span>
          </div>
          <a href="#reference" onClick={() => setPlate(true)} className={`${button} rounded-md bg-panel`}>
            <Icon name="book"/> <span>Design reference</span> <Icon name="arrow" size={13}/>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1336px] px-4 pt-8 pb-9 sm:px-8 sm:pt-10 xl:px-11">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-signal"><SectionLabel>Study 03 / Character systems</SectionLabel></p>
            <h1 className="text-[clamp(2.8rem,6.5vw,5rem)] leading-[1.03] font-extrabold tracking-[-.075em]">Head playground<span className="text-signal">.</span></h1>
            <p className="mt-3 text-sm font-medium text-muted sm:text-base">An adjustable anime head base for the Eli eye and mouth systems.</p>
          </div>
          <span className="inline-flex min-h-9 items-center gap-2 border border-rule px-3 font-mono text-sm text-muted"><span className="size-1.5 rounded-full bg-signal" aria-hidden="true"/> M1.4 / HEAD BASE</span>
        </div>

        <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,2.14fr)_minmax(0,1fr)]">
          <section aria-label="Head preview" className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-rule bg-panel">
            <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-2 border-b border-rule px-3 sm:px-4">
              <SectionLabel>01 / Live preview</SectionLabel>
              <div className="flex gap-1">
                <button type="button" aria-pressed={planes} className={`min-h-11 rounded px-2 text-sm font-semibold hover:bg-wash ${planes ? "bg-wash text-signal" : "text-muted"}`} onClick={() => setPlanes(!planes)}>Planes</button>
                <button type="button" aria-pressed={guides} className={`inline-flex min-h-11 items-center gap-2 rounded px-2 text-sm font-semibold hover:bg-wash ${guides ? "text-signal" : "text-muted"}`} onClick={() => setGuides(!guides)}><Icon name="grid"/> Guides</button>
              </div>
            </div>
            <div className="relative isolate grid min-h-[310px] flex-1 place-items-center overflow-hidden bg-[#f5f0e9] [background-image:radial-gradient(#c5b7ab_0.8px,transparent_0.9px)] [background-size:16px_16px] sm:min-h-[398px]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-[#ded3c6] sm:inset-4"/>
              <span className="absolute top-5 left-5 font-mono text-sm text-muted sm:top-6 sm:left-6" aria-hidden="true">Y</span>
              <span className="absolute right-5 bottom-5 font-mono text-sm text-muted sm:right-6 sm:bottom-6" aria-hidden="true">X</span>
              <span className="absolute top-5 right-5 hidden font-mono text-sm text-muted sm:top-6 sm:right-6 sm:block" aria-hidden="true">ELI / 03</span>
              {guides && <div aria-hidden="true" className="pointer-events-none absolute inset-4 -z-10"><div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#c2b2a5]"/><div className="absolute inset-x-0 top-[48%] border-t border-dashed border-[#c2b2a5]"/></div>}
              <div className="h-[clamp(280px,62vw,374px)] w-[min(94%,390px)]" role="img" aria-label="Anime head rig with eyes, nose, mouth, ears, and neck">
                <HeadRig geometry={visible} blink={blink} guides={guides} planes={planes}/>
              </div>
            </div>
            {planes && <ul aria-label="Head plane legend" className="flex flex-wrap gap-x-4 gap-y-1 border-t border-rule px-3 py-2 text-sm text-muted sm:px-4">
              {planesKey.map(({ label, fill }) => <li key={label} className="inline-flex items-center gap-1.5"><span className="size-3 rounded-xs border border-[#aa9998]" style={{ backgroundColor: fill }} aria-hidden="true"/>{label}</li>)}
            </ul>}
            <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-t border-rule px-3 py-2 sm:px-4">
              <div className="flex items-center gap-2.5 text-sm"><span className="border border-rule bg-wash px-2 py-1 font-mono text-signal">{String(chosen ? presets.indexOf(chosen) + 1 : 0).padStart(2, "0")}</span><div><p className="font-extrabold">{chosen?.label ?? "Custom"}</p><p className="text-muted">{playing ? "Motion preview" : view}</p></div></div>
              <div role="group" aria-label="Head view presets" className="order-last grid w-full grid-cols-3 divide-x divide-rule rounded-md border border-rule sm:order-none sm:flex sm:w-auto">
                {views.map(({ label, turn }) => <button key={turn} type="button" aria-pressed={!playing && geometry.turn === turn} className="min-h-11 px-2.5 font-mono text-sm text-muted hover:bg-wash aria-pressed:bg-wash aria-pressed:text-signal" onClick={() => { setPlaying(false); setGeometry({ ...geometry, turn }) }}>{label}</button>)}
              </div>
              {reducedMotion
                ? <span className="font-mono text-sm text-muted">Reduced motion</span>
                : <button type="button" aria-pressed={playing} onClick={() => { setClock(0); setPlaying(!playing) }} className="inline-flex min-h-11 items-center gap-2 rounded bg-ink px-3.5 font-mono text-sm font-medium text-panel hover:bg-signal"><Icon name={playing ? "pause" : "play"}/>{playing ? "Stop motion" : "Play motion"}</button>}
            </div>
          </section>

          <section aria-label="Head geometry controls" className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-rule bg-panel">
            <div className="flex min-h-13 items-center justify-between gap-1 border-b border-rule px-3 sm:px-4">
              <SectionLabel>02 / Geometry</SectionLabel>
              <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1.5 rounded px-2 text-sm font-semibold text-muted hover:bg-wash"><Icon name="reset"/> Reset</button>
            </div>
            <div className="flex flex-1 flex-col justify-evenly px-4 py-3 sm:px-5">
              {controls.map(({ key, label, min, max, unit }) => (
                <label key={key} className="block pt-1.5 text-sm font-semibold">
                  <span className="flex items-center justify-between gap-2">
                    {label}<span className="min-w-14 rounded-sm bg-[#eee7de] px-2 py-0.5 text-right font-mono text-sm font-medium text-signal">{geometry[key]}{unit}</span>
                  </span>
                  <input type="range" aria-label={label} aria-valuetext={`${geometry[key]} ${unit === "%" ? "percent" : "degrees"}`} min={min} max={max} value={geometry[key]} className="block h-11 w-full cursor-pointer accent-signal" onChange={(event) => setGeometry({ ...geometry, [key]: event.currentTarget.valueAsNumber })}/>
                </label>
              ))}
            </div>
            <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-rule px-4 py-3 text-sm text-muted sm:px-5">
              <span>Unposed head · W × H</span><span className="font-mono text-ink">{(1.1 * geometry.width / 100).toFixed(2)} × {(1.5 * geometry.height / 100).toFixed(2)} u</span>
            </div>
          </section>
        </div>

        <section aria-labelledby="presets" className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="presets"><SectionLabel>03 / Head base variants</SectionLabel></h2>
            <span className="font-mono text-sm text-muted">04 proportions</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {presets.map((preset, index) => (
              <button key={preset.label} type="button" aria-pressed={chosen === preset} onClick={() => setGeometry({ ...preset.geometry, turn: geometry.turn, tilt: geometry.tilt })} className={`relative flex min-h-25 flex-col items-start justify-center gap-1 rounded-md border px-2.5 py-2 text-left transition-colors hover:border-signal sm:flex-row sm:items-center sm:justify-start sm:gap-2 sm:px-3 ${chosen === preset ? "border-signal bg-wash" : "border-rule bg-panel"}`}>
                <span className="absolute top-2.5 left-2.5 font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                <span className="block h-[76px] w-[74px] shrink-0 self-center"><HeadRig geometry={preset.geometry} simple guides/></span>
                <span><span className={`block text-sm font-extrabold ${chosen === preset ? "text-signal" : ""}`}>{preset.label}</span><span className="mt-0.5 block text-sm text-muted">{preset.note}</span></span>
              </button>
            ))}
          </div>
        </section>

        <section id="reference" aria-label="Construction reference" className="mt-5 scroll-mt-4 border-y border-rule">
          <button type="button" aria-expanded={plate} aria-controls="reference-content" onClick={() => setPlate(!plate)} className="flex min-h-12 w-full items-center justify-between gap-3 px-1 text-left font-mono text-sm text-muted hover:text-signal"><span className="inline-flex items-center gap-2"><Icon name="book"/> Source reference plate</span><span className={plate ? "rotate-180" : ""}><Icon name="chevron"/></span></button>
          <div id="reference-content" hidden={!plate} className="pb-4">{plate && <>
            <ReferencePlate/>
            <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-signal underline underline-offset-4" href="https://github.com/ilyaminineli/eli_lab-character-design/blob/main/docs/HEAD_CONSTRUCTION_AND_DEFORME_MANUAL.md">Head construction manual <Icon name="arrow" size={14}/></a>
          </>}</div>
        </section>
      </main>
    </div>
  )
}
