import type { TidePoint, TideTurn } from "@/lib/conditions"
import { fmtTime } from "@/lib/conditions"

/** Real tide curve for today (00:00–24:00) with highs/lows, "now" and the best window shaded. */
export function TideChart({
  points,
  turns,
  now,
  window,
}: {
  points: TidePoint[]
  turns: TideTurn[]
  now: number
  window?: { start: number; end: number } | null
}) {
  const W = 340
  const H = 120
  const top = 22
  const bottom = 18
  const day = points.filter((p) => p.t >= 0 && p.t <= 24)
  const lo = Math.min(...day.map((p) => p.h))
  const hi = Math.max(...day.map((p) => p.h))
  const span = Math.max(hi - lo, 0.1)
  const x = (t: number) => 8 + (t / 24) * (W - 16)
  const y = (h: number) => top + (1 - (h - lo) / span) * (H - top - bottom)

  const line = day.map((p) => `${x(p.t).toFixed(1)},${y(p.h).toFixed(1)}`).join(" ")
  const area = `M${x(day[0].t)},${H} L${line.replaceAll(" ", " L")} L${x(day[day.length - 1].t)},${H} Z`
  const todayTurns = turns.filter((t) => t.t >= 0 && t.t <= 24)
  const nowH = day.length ? day.reduce((a, b) => (Math.abs(b.t - now) < Math.abs(a.t - now) ? b : a)).h : lo
  const desc = todayTurns.map((t) => `${t.kind} ${fmtTime(t.t)} ${t.h.toFixed(1)} m`).join(", ")

  return (
    <svg viewBox={`0 0 ${W} ${H + 16}`} className="w-full" role="img" aria-label={`Tide today: ${desc || "no turns"}`}>
      <defs>
        <linearGradient id="tideFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--primary)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {window && window.start < 24 && (
        <>
          <rect x={x(window.start)} y={top - 4} width={x(Math.min(window.end, 24)) - x(window.start)} height={H - top + 4} rx={6} fill="var(--hot)" fillOpacity=".14" />
          <text x={(x(window.start) + x(Math.min(window.end, 24))) / 2} y={top + 6} textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--hot)">BEST</text>
        </>
      )}
      <path d={area} fill="url(#tideFill)" />
      <polyline points={line} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {todayTurns.map((t) => (
        <g key={t.t}>
          <circle cx={x(t.t)} cy={y(t.h)} r="3" fill="var(--primary)" />
          <text x={x(t.t)} y={t.kind === "high" ? y(t.h) - 7 : y(t.h) + 13} textAnchor={x(t.t) < 36 ? "start" : x(t.t) > W - 36 ? "end" : "middle"} fontSize="9" fontWeight="700" fill="var(--foreground)">
            {t.kind === "high" ? "H" : "L"} {fmtTime(t.t).replace(":00", "")}
          </text>
        </g>
      ))}
      {now >= 0 && now <= 24 && (
        <>
          <line x1={x(now)} x2={x(now)} y1={top - 6} y2={H} stroke="var(--foreground)" strokeOpacity=".35" strokeDasharray="3 3" />
          <circle cx={x(now)} cy={y(nowH)} r="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
        </>
      )}
      {[0, 6, 12, 18].map((h) => (
        <text key={h} x={x(h)} y={H + 12} fontSize="10" fill="var(--muted-foreground)" textAnchor={h === 0 ? "start" : "middle"}>
          {h === 0 ? "12 AM" : h === 12 ? "12 PM" : h < 12 ? `${h} AM` : `${h - 12} PM`}
        </text>
      ))}
    </svg>
  )
}
