import { useEffect, useState, type ReactNode } from "react"

type Geometry = { width: number; height: number; jaw: number; turn: number; tilt: number }
type FeatureSlot = (feature: { side: "left" | "right" | "center"; blink: number; turn: number }) => ReactNode

const neutral: Geometry = { width: 100, height: 100, jaw: 50, turn: 0, tilt: 0 }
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
  { key: "turn", label: "Head turn", min: -32, max: 32, unit: "°" },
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

/** Feature renderers receive SVG-local coordinates: each eye uses about 52×16 units,
 * centered at its upper lash line, and the mouth uses about 30×12 at lip center. */
export function HeadRig({ geometry = neutral, guides = false, blink = 0, simple = false, renderEye, renderMouth }: {
  geometry?: Geometry; guides?: boolean; blink?: number; simple?: boolean; renderEye?: FeatureSlot; renderMouth?: FeatureSlot
}) {
  const { width, height, jaw, turn, tilt } = geometry
  const yaw = turn / 32
  const middle = yaw * 27
  const jawEdge = 42 + jaw * .21
  const outline = `M 0 31 C 63 31 105 73 105 133 C 105 158 96 190 83 215 C ${jawEdge + 14} 245 ${middle + 24} 273 ${middle + 5} 279 Q ${middle} 281 ${middle - 5} 279 C ${middle - 24} 273 ${-jawEdge - 14} 245 -83 215 C -96 190 -105 158 -105 133 C -105 73 -63 31 0 31 Z`
  const neck = `M -43 231 C -38 286 -33 307 -67 326 M 43 231 C 38 286 33 307 67 326`
  return (
    <svg viewBox="0 0 360 357" className="block h-full w-full overflow-visible" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g transform={`translate(180 178) rotate(${tilt}) scale(${width / 100} ${height / 100}) translate(0 -178)`}>
        <path d="M-43 231C-38 286-33 307-67 326Q0 345 67 326C33 307 38 286 43 231Z" fill="#ebe4e9"/>
        <path d="M-42 244Q-16 268 0 273Q23 266 42 244L38 288Q23 305 0 307Q-22 305-38 288Z" fill="#b6acbd"/>
        <path d={neck} stroke="#322b39" strokeWidth="1.7"/>
        {([-1, 1] as const).map((side) => (
          <g key={side} transform={`translate(${side * 94} ${4 * yaw * side}) scale(${side * (1 - yaw * side * .18)} 1)`}>
            <path d="M0 168 C12 152 29 157 25 178 C22 197 10 209-4 209Z" fill="#ebe2e8" stroke="#322b39" strokeWidth="1.7"/>
            <path d="M7 172Q20 161 18 177Q16 186 10 193M11 179Q16 183 12 190" stroke="#8c7482" strokeWidth="1.15"/>
          </g>
        ))}
        <path d={outline} fill="#f2eaef" stroke="#322b39" strokeWidth="1.85"/>
        <path d={`M-102 149Q-48 170 ${middle} 163Q60 160 102 146C92 212 58 264 ${middle + 5} 279Q${middle} 281 ${middle - 5} 279C-52 261-91 217-102 149Z`} fill="#f1e4e7"/>
        <path d={`M-90 199Q-55 248 ${middle - 5} 270Q${middle} 272 ${middle + 5} 270Q57 250 90 199C76 238 35 269 ${middle + 5} 279Q${middle} 281 ${middle - 5} 279C-39 267-75 239-90 199Z`} fill="#e0d3df"/>
        <path d={outline} stroke="#322b39" strokeWidth="1.8"/>
        {guides && <g strokeWidth=".95" strokeDasharray="4 5">
          <path d={`M${middle * .18} 35Q${middle * 1.65} 142 ${middle} 278`} stroke="#947e9a"/>
          <path d={`M-102 130Q${middle} 158 102 130M-85 208Q${middle} 235 85 208`} stroke="#a58da4"/>
          <path d={`M-114 168Q${middle} ${168 + Math.abs(yaw) * 6} 114 168`} stroke="#a05d61"/>
          <path d={`M${middle - 7} 203h14m-14 26h14`} stroke="#a05d61"/>
        </g>}
        {!simple && <>
          {([-1, 1] as const).map((side) => {
            const eyeSide = side === -1 ? "left" : "right"
            const localScale = 1 + side * yaw * .27
            return <g key={side} transform={`translate(${middle + side * 47 * localScale} ${169 - side * yaw * 5}) scale(${localScale} 1)`}>
              <path d={side < 0 ? "M-24-13Q-9-18 17-13" : "M-17-13Q9-18 24-13"} stroke="#504450" strokeWidth="1.8"/>
              {renderEye ? renderEye({ side: eyeSide, blink, turn }) : <PrototypeEye blink={blink}/>}
            </g>
          })}
          <g transform={`translate(${middle} 0)`}>
            <path d={`M${yaw * 8} 184Q${yaw * 8} 195 ${-3 + yaw * 10} 202L${5 + yaw * 10} 204`} stroke="#9b7580" strokeWidth="1.15"/>
            <g transform="translate(0 230)">
              {renderMouth ? renderMouth({ side: "center", blink, turn }) : <>
                <path d="M-14 0Q0 3 14-1" stroke="#54414d" strokeWidth="1.45"/>
                <path d="M-4 6Q0 7 5 6" stroke="#a8818b" strokeWidth=".9"/>
              </>}
            </g>
          </g>
        </>}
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
    turn: Math.max(-32, Math.min(32, geometry.turn + 21 * Math.sin(clock * 1.5))),
    tilt: Math.max(-15, Math.min(15, geometry.tilt + 4 * Math.sin(clock * 1.5))),
  } : geometry
  const blink = playing ? Math.max(0, 1 - Math.abs((clock % 3.8) - 2) / .105) : 0
  const chosen = presets.find((preset) => (["width", "height", "jaw"] as const).every((key) => preset.geometry[key] === geometry[key]))
  const view = Math.abs(visible.turn) < 4 ? "Front view" : visible.turn < 0 ? "Turn left" : "Turn right"

  function reset() {
    setGeometry(neutral)
    setPlaying(false)
    setClock(0)
    setGuides(true)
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
              <button type="button" aria-pressed={guides} className={`inline-flex min-h-11 items-center gap-2 rounded px-2 text-sm font-semibold hover:bg-wash ${guides ? "text-signal" : "text-muted"}`} onClick={() => setGuides(!guides)}><Icon name="grid"/> Guides</button>
            </div>
            <div className="relative isolate grid min-h-[310px] flex-1 place-items-center overflow-hidden bg-[#f5f0e9] [background-image:radial-gradient(#c5b7ab_0.8px,transparent_0.9px)] [background-size:16px_16px] sm:min-h-[398px]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-[#ded3c6] sm:inset-4"/>
              <span className="absolute top-5 left-5 font-mono text-sm text-muted sm:top-6 sm:left-6" aria-hidden="true">Y</span>
              <span className="absolute right-5 bottom-5 font-mono text-sm text-muted sm:right-6 sm:bottom-6" aria-hidden="true">X</span>
              <span className="absolute top-5 right-5 hidden font-mono text-sm text-muted sm:top-6 sm:right-6 sm:block" aria-hidden="true">ELI / 03</span>
              {guides && <div aria-hidden="true" className="pointer-events-none absolute inset-4 -z-10"><div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#c2b2a5]"/><div className="absolute inset-x-0 top-[48%] border-t border-dashed border-[#c2b2a5]"/></div>}
              <div className="h-[clamp(280px,62vw,374px)] w-[min(94%,390px)]" role="img" aria-label="Anime head rig with eyes, nose, mouth, ears, and neck">
                <HeadRig geometry={visible} blink={blink} guides={guides}/>
              </div>
            </div>
            <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-t border-rule px-3 py-2 sm:px-4">
              <div className="flex items-center gap-2.5 text-sm"><span className="border border-rule bg-wash px-2 py-1 font-mono text-signal">{String(chosen ? presets.indexOf(chosen) + 1 : 0).padStart(2, "0")}</span><div><p className="font-extrabold">{chosen?.label ?? "Custom"}</p><p className="text-muted">{playing ? "Motion preview" : view}</p></div></div>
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
            <div className="flex min-h-16 items-center gap-3 border-t border-rule px-4 py-3 text-sm text-muted sm:px-5"><span aria-hidden="true" className="font-mono text-signal">↳</span> Eyes and mouth move with the head.</div>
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
          <div id="reference-content" hidden={!plate} className="pb-4">{plate && <ReferencePlate/>}</div>
        </section>
      </main>
    </div>
  )
}
