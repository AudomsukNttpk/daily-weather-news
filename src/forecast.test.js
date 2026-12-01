import assert from 'node:assert/strict'
import { test } from 'node:test'
import { groupDaily, localDate } from './forecast.js'

test('localDate uses the city offset, not the machine zone', () => {
  assert.equal(localDate(Date.parse('2026-12-01T17:30:00Z') / 1000, 7 * 3600), '2026-12-02')
})

test('returns at most 5 days', () => {
  const pts = Array.from({ length: 40 }, (_, i) => pt(new Date(Date.UTC(2026, 11, 1, 22 + i * 3)).toISOString(), 20, 30, '01d'))
  assert.equal(groupDaily(pts, 7 * 3600).length, 5)
})

const pt = (iso, min, max, icon, pop = 0) => ({
  dt: Date.parse(iso) / 1000,
  main: { temp_min: min, temp_max: max },
  weather: [{ icon, description: icon }],
  pop,
})

test('groups points by local day with min/max, noon icon and max pop', () => {
  const tz = 7 * 3600 // Bangkok
  const days = groupDaily(
    [
      pt('2026-12-01T17:00:00Z', 24, 26, '01n'), // 00:00 on Dec 2 local
      pt('2026-12-02T05:00:00Z', 28, 33, '02d', 0.2), // 12:00 local, closest to noon
      pt('2026-12-02T14:00:00Z', 25, 30, '10n', 0.6), // 21:00 local
      pt('2026-12-02T18:00:00Z', 23, 25, '01n'), // 01:00 on Dec 3 local
    ],
    tz,
  )
  assert.equal(days.length, 2)
  assert.deepEqual(days[0], { key: '2026-12-02', min: 24, max: 33, pop: 0.6, icon: '02d', description: '02d' })
  assert.equal(days[1].key, '2026-12-03')
})
