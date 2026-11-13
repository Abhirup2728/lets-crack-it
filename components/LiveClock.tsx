'use client'

import { useEffect, useState } from 'react'
import { Anton } from 'next/font/google'
import { formatFullDate, toDateStr } from '@/lib/goals'

const anton = Anton({ weight: '400', subsets: ['latin'] })

const W = 280 // width of the date block (SVG units). Every line is fitted to exactly this.
const CHAR_W = 0.42 // rough average glyph width of Anton, in em

function fitSize(text: string, target: number, min: number, max: number) {
  return Math.max(min, Math.min(max, target / (text.length * CHAR_W)))
}

export default function LiveClock({ saving }: { saving: boolean }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const shell = `${anton.className} relative overflow-hidden rounded-2xl shadow-lg border border-white/20 bg-gradient-to-br from-indigo-700 via-purple-600 to-orange-500 text-white px-4 py-3 mb-4`

  if (!now) return <div className={`${shell} h-32`} />

  const h24 = now.getHours()
  const hours = String(h24 % 12 === 0 ? 12 : h24 % 12).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  const period = h24 >= 12 ? 'PM' : 'AM'

  // "6th November 2026" -> day, month, year
  const [day, month, year] = formatFullDate(toDateStr(now)).split(' ')
  const weekdayName = now.toLocaleDateString('en-US', { weekday: 'long' })
  const isWeekend = now.getDay() === 0 || now.getDay() === 6

  const line1 = `${day} ${month}`
  const status = `${isWeekend ? 'Weekend' : 'Weekday'} · ${saving ? 'Saving...' : 'All changes saved'}`

  // Pick a font size per line so its natural width is close to W,
  // then textLength fits it to exactly W (same width for every line).
  const s1 = fitSize(line1, W * 0.82, 16, 28)
  const sWd = fitSize(weekdayName, W * 0.9, 40, 54)
  const sSt = fitSize(status, W * 0.82, 9, 13)

  return (
    <div className={shell}>
      <style>{`@keyframes clockBlink{0%{opacity:.1}50%{opacity:1}100%{opacity:1}}`}</style>

      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Live time: HH  [AM / sec]  MM */}
        <div className="flex items-center gap-2 sm:gap-3 leading-none tabular-nums pl-5 sm:pl-10">
          <span className="text-5xl sm:text-7xl leading-none">{hours}</span>

          <div className="flex flex-col items-center text-xs sm:text-lg leading-tight tracking-widest">
            <span>{period}</span>
            <span key={seconds} style={{ animation: 'clockBlink 1s ease-out' }}>
              {seconds}
            </span>
          </div>

          <span className="text-5xl sm:text-7xl leading-none">{minutes}</span>
        </div>

        {/* Date block: all four lines share one width */}
        <div className="flex-1 min-w-0 flex justify-center">
          <svg
            viewBox={`0 0 ${W} 162`}
            className="block w-full"
            style={{ maxWidth: 210 }}
            fill="white"
            role="img"
            aria-label={`${weekdayName}, ${line1} ${year}`}
          >
            <text x={0} y={28} fontSize={s1} textLength={W} lengthAdjust="spacing">
              {line1}
            </text>

            <text x={0} y={92} fontSize={sWd} textLength={W} lengthAdjust="spacingAndGlyphs">
              {weekdayName}
            </text>

            <line x1={0} y1={124} x2={98} y2={124} stroke="white" strokeWidth={2} />
            <text x={108} y={133} fontSize={26} textLength={64} lengthAdjust="spacing">
              {year}
            </text>
            <line x1={182} y1={124} x2={W} y2={124} stroke="white" strokeWidth={2} />

            <text x={0} y={156} fontSize={sSt} textLength={W} lengthAdjust="spacing">
              {status}
            </text>
          </svg>
        </div>
      </div>
    </div>
  )
}