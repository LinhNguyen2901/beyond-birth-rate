import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import data from '../data/country_year.json'
import educationData from '../data/education_year.json'
import { addTooltip } from '../chartTooltip'
import { measureColors } from '../chartColors'

const education = new Map(educationData.map(d => [`${d.iso3}-${d.year}`, d.education]))
const year2001 = new Map(data.filter(d => d.year === 2001).map(d => [d.iso3, d]))
const year2023 = new Map(data.filter(d => d.year === 2023).map(d => [d.iso3, d]))

const rows = []
for (const start of year2001.values()) {
  if (!year2023.has(start.iso3)) continue
  if (!education.has(`${start.iso3}-2001`) || !education.has(`${start.iso3}-2023`)) continue
  const end = year2023.get(start.iso3)
  rows.push({
    start, end,
    values: [
      Math.log(start.gdp_pc), Math.log(end.gdp_pc),
      start.mortality, end.mortality,
      education.get(`${start.iso3}-2001`), education.get(`${start.iso3}-2023`),
    ],
  })
}

const spreads = rows[0].values.map((_, index) => d3.deviation(rows, d => d.values[index]))
const cases = []

for (let i = 0; i < rows.length; i++) {
  for (let j = i + 1; j < rows.length; j++) {
    const first = rows[i]
    const second = rows[j]
    const distance = Math.sqrt(d3.mean(first.values.map((value, index) =>
      ((value - second.values[index]) / spreads[index]) ** 2
    )))
    const startGap = Math.abs(first.start.fertility - second.start.fertility)
    const endGap = Math.abs(first.end.fertility - second.end.fertility)

    if (distance <= 0.35 && startGap <= 0.5 && endGap - startGap >= 0.5) {
      cases.push({
        codes: [first.start.iso3, second.start.iso3],
        names: [first.start.country, second.start.country],
        startGap, endGap,
        growth: endGap - startGap,
      })
    }
  }
}

cases.sort((a, b) => b.growth - a.growth)
const shortlist = []
const used = new Set()
for (const pair of cases) {
  if (used.has(pair.codes[0]) || used.has(pair.codes[1])) continue
  shortlist.push(pair)
  used.add(pair.codes[0])
  used.add(pair.codes[1])
  if (shortlist.length === 8) break
}

const selectedCodes = new Set()
for (const pair of shortlist) {
  selectedCodes.add(pair.codes[0])
  selectedCodes.add(pair.codes[1])
}
const chartYears = data.filter(d => selectedCodes.has(d.iso3) && d.year >= 2001 && d.year <= 2023)
const educationYears = educationData.filter(d => selectedCodes.has(d.iso3) && d.year >= 2001 && d.year <= 2023)
const maxFertility = d3.max(chartYears, d => d.fertility)
let fertilityLimit = Math.ceil(maxFertility / 2) * 2
if (maxFertility <= 4) fertilityLimit = 4
else if (maxFertility <= 6) fertilityLimit = 6
const gdpRange = d3.extent(chartYears, d => d.gdp_pc)
const axisLimits = {
  fertility: [0, fertilityLimit],
  gdp_pc: [gdpRange[0] * 0.8, gdpRange[1] * 1.2],
  mortality: [0, Math.ceil(d3.max(chartYears, d => d.mortality) / 25) * 25],
  education: [0, Math.ceil(d3.max(educationYears, d => d.education) / 25) * 25],
}

const measures = [
  { key: 'fertility', title: 'Fertility', unit: 'Births per woman', axis: 'Births per woman' },
  { key: 'gdp_pc', title: 'GDP per person', unit: 'Constant 2015 US$ · log scale', axis: 'GDP (2015 US$, log)' },
  { key: 'mortality', title: 'Under-five mortality', unit: 'Deaths per 1,000 births', axis: 'Deaths per 1,000 births' },
  { key: 'education', title: 'Female secondary enrollment', unit: 'Gross enrollment (%)', axis: 'Gross enrollment (%)' },
]

export default function CaseComparisonChart() {
  const [caseIndex, setCaseIndex] = useState(0)
  const [chartSize, setChartSize] = useState({ width: 520, height: 210 })
  const chartsRef = useRef(null)
  const pair = shortlist[caseIndex]

  useEffect(() => {
    const chart = chartsRef.current?.querySelector('svg')
    if (!chart) return
    const observer = new ResizeObserver(entries => {
      const width = Math.round(entries[0].contentRect.width)
      const height = window.innerWidth <= 800 ? 210 : Math.round(entries[0].contentRect.height)
      if (width > 0 && height > 120) {
        setChartSize(current => current.width === width && current.height === height ? current : { width, height })
      }
    })
    observer.observe(chart)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!pair) return
    const histories = pair.codes.map(code => data.filter(d => d.iso3 === code && d.year >= 2001 && d.year <= 2023))

    d3.select(chartsRef.current).selectAll('svg').each(function (_, index) {
      const measure = measures[index]
      const { width, height } = chartSize
      const margin = { top: 8, right: 18, bottom: 42, left: 72 }
      const plotWidth = width - margin.left - margin.right
      const plotHeight = height - margin.top - margin.bottom
      const svg = d3.select(this).attr('viewBox', `0 0 ${width} ${height}`)
      svg.selectAll('*').remove()
      const chart = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`)
      const x = d3.scaleLinear().domain([2001, 2023]).range([0, plotWidth])
      const y = measure.key === 'gdp_pc'
        ? d3.scaleLog().domain(axisLimits.gdp_pc).range([plotHeight, 0])
        : d3.scaleLinear().domain(axisLimits[measure.key]).range([plotHeight, 0])
      const yTicks = measure.key === 'gdp_pc'
        ? [500, 1000, 3000, 10000, 30000, 100000]
        : y.ticks(4)
      const line = d3.line().defined(d => d.value != null)
        .x(d => x(d.year)).y(d => y(d.value))

      chart.append('g').attr('class', 'grid')
        .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-plotWidth).tickFormat(''))
      chart.append('g').attr('transform', `translate(0, ${plotHeight})`)
        .call(d3.axisBottom(x).tickValues(width < 400 ? [2001, 2012, 2023] : [2001, 2010, 2020, 2023]).tickFormat(d3.format('d')))
      chart.append('g').call(d3.axisLeft(y).tickValues(yTicks).tickFormat(measure.key === 'gdp_pc' ? d3.format('~s') : d3.format('~f')))
      chart.append('text').attr('x', plotWidth / 2).attr('y', plotHeight + 37)
        .attr('text-anchor', 'middle').text('Year')
      chart.append('text').attr('transform', 'rotate(-90)').attr('x', -plotHeight / 2)
        .attr('y', -57).attr('text-anchor', 'middle').text(measure.axis)

      histories.forEach((history, countryIndex) => {
        const points = history.map(d => ({
          year: d.year,
          value: measure.key === 'education' ? education.get(`${d.iso3}-${d.year}`) : d[measure.key],
        }))
        chart.append('path').datum(points).attr('class', 'case-line')
          .attr('fill', 'none').attr('stroke', measureColors[measure.key]).attr('stroke-width', 3)
          .attr('stroke-dasharray', countryIndex === 0 ? null : '8 5')
          .attr('d', line)

        const marks = chart.selectAll(`.case-point-${countryIndex}`).data(points.filter(d => d.value != null))
          .join('circle').attr('class', `case-point-${countryIndex}`)
          .attr('cx', d => x(d.year)).attr('cy', d => y(d.value))
          .attr('r', 5).attr('fill', measureColors[measure.key]).attr('opacity', 0)
          .attr('tabindex', 0)
          .attr('aria-label', d => `${pair.names[countryIndex]}, ${d.year}, ${measure.title}: ${d.value.toFixed(1)}`)
        marks.on('mouseover.show', function () { d3.select(this).attr('opacity', 1) })
          .on('focus.show', function () { d3.select(this).attr('opacity', 1) })
          .on('mouseout.show', function () { d3.select(this).attr('opacity', 0) })
          .on('blur.show', function () { d3.select(this).attr('opacity', 0) })
        addTooltip(marks, this, d =>
          `${pair.names[countryIndex]}, ${d.year}\n${measure.title}: ${d.value.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${measure.unit}`
        )
      })
    })
  }, [pair, chartSize])

  if (!pair) return null

  return (
    <section className="chart-card case-card">
      <label>Choose a pair
        <select value={caseIndex} onChange={e => setCaseIndex(Number(e.target.value))}>
          {shortlist.map((item, index) =>
            <option key={item.codes.join('-')} value={index}>{item.names.join(' / ')}</option>
          )}
        </select>
      </label>
      <div className="case-summary">
        <span>Fertility gap</span>
        <strong>{pair.startGap.toFixed(2)} → {pair.endGap.toFixed(2)}</strong>
        <small>2001 → 2023</small>
      </div>
      <div className="peer-legend">
        {pair.names.map((name, index) =>
          <span key={name}><i style={{ borderColor: '#17324a', borderTopStyle: index === 0 ? 'solid' : 'dashed' }} />{name}</span>
        )}
      </div>
      <div className="case-grid" ref={chartsRef}>
        {measures.map(measure =>
          <div className="case-panel" key={measure.key}>
            <h3>{measure.title}</h3>
            <svg role="img" aria-label={`${measure.title} histories for ${pair.names.join(' and ')}`} />
            <div className="chart-tooltip" aria-hidden="true" />
            <p className="chart-readout" aria-live="polite">Hover or focus a point for its value.</p>
          </div>
        )}
      </div>
      <details className="case-method">
        <summary>How were these pairs chosen?</summary>
        <p>We started with {rows.length} countries that had the data we needed. {shortlist.length} pairs had similar income, child mortality, and female secondary enrollment in both 2001 and 2023, but their fertility rates moved apart. Their scaled difference on those three measures was at most 0.35. Their fertility rates started within 0.5 births per woman and the gap grew by at least 0.5.</p>
      </details>
    </section>
  )
}
