import trend from '../data/fertility_trend.json'
import { measureColors } from '../chartColors'

const first = trend[0]
const last = trend[trend.length - 1]
const x = year => 28 + (year - first.year) / (last.year - first.year) * 384
const y = fertility => 190 - fertility / 4.2 * 150
const points = trend.map(row => `${x(row.year)},${y(row.fertility)}`).join(' ')

export default function HeroTrend() {
  return (
    <div className="hero-trend">
      <span className="hero-trend-label">A starting clue</span>
      <h2>Fertility fell across the main sample</h2>
      <p>Median births per woman</p>
      <div className="hero-trend-values">
        <span><strong>{first.fertility.toFixed(2)}</strong><small>{first.year}</small></span>
        <span className="hero-trend-direction" aria-hidden="true">→</span>
        <span><strong>{last.fertility.toFixed(2)}</strong><small>{last.year}</small></span>
      </div>
      <svg viewBox="0 0 440 220" role="img" aria-label={`Median fertility declined from ${first.fertility.toFixed(2)} births per woman in ${first.year} to ${last.fertility.toFixed(2)} in ${last.year}`}>
        <defs>
          <linearGradient id="hero-trend-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={measureColors.fertility} stopOpacity=".24" />
            <stop offset="100%" stopColor={measureColors.fertility} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[40, 90, 140, 190].map(gridY => <line className="hero-trend-grid" key={gridY} x1="28" x2="412" y1={gridY} y2={gridY} />)}
        <polygon points={`28,190 ${points} 412,190`} fill="url(#hero-trend-area)" />
        <polyline points={points} fill="none" stroke={measureColors.fertility} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x(first.year)} cy={y(first.fertility)} r="5.5" fill={measureColors.fertility} />
        <circle cx={x(last.year)} cy={y(last.fertility)} r="7" fill={measureColors.fertility} stroke="#fff" strokeWidth="3" />
        <text x="28" y="211">1990</text>
        <text x="412" y="211" textAnchor="end">2024</text>
      </svg>
      <span className="hero-trend-source">182-country balanced sample · World Bank WDI</span>
    </div>
  )
}
