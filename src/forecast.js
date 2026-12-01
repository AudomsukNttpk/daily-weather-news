// Groups OpenWeather's 3-hourly forecast points into one summary per local day.
// tz = city timezone offset in seconds (forecast.city.timezone).
export function groupDaily(list, tz = 0) {
  const days = new Map()
  for (const p of list) {
    const local = new Date((p.dt + tz) * 1000)
    const key = local.toISOString().slice(0, 10)
    const d = days.get(key) ?? { key, min: Infinity, max: -Infinity, pop: 0, best: null }
    d.min = Math.min(d.min, p.main.temp_min)
    d.max = Math.max(d.max, p.main.temp_max)
    d.pop = Math.max(d.pop, p.pop ?? 0)
    // the point closest to local noon represents the day
    const off = Math.abs(local.getUTCHours() - 12)
    if (!d.best || off < d.best.off) d.best = { off, w: p.weather[0] }
    days.set(key, d)
  }
  return [...days.values()].map(({ key, min, max, pop, best }) => ({
    key,
    min,
    max,
    pop,
    icon: best.w.icon.replace('n', 'd'),
    description: best.w.description,
  }))
}
