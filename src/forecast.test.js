import assert from 'node:assert/strict'
import { test } from 'node:test'
import { groupDaily } from './forecast.js'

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
