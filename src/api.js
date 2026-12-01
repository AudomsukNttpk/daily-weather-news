import { demoNews, demoWeather } from './demo.js'
import { groupDaily } from './forecast.js'

export const DEMO = new URLSearchParams(location.search).has('demo')

async function get(url) {
  const r = await fetch(url)
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status })
  return r.json()
}

const qs = (o) => new URLSearchParams(o).toString()

export function explain(e) {
  if (e.status === 401 || e.status === 403)
    return 'API key ไม่ถูกต้องหรือยังไม่ได้ตั้งค่า (key ของ OpenWeather อาจใช้เวลาสักครู่หลังสมัคร) — ดู README'
  if (e.status === 429) return 'เรียก API เกินโควตา ลองใหม่ภายหลัง'
  return 'โหลดข้อมูลไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'
}

export async function geocode(name) {
  if (DEMO) return { lat: 13.7563, lon: 100.5018, label: name }
  const [hit] = await get(`/api/weather/geo/1.0/direct?${qs({ q: name, limit: 1 })}`)
  return hit && { lat: hit.lat, lon: hit.lon, label: hit.local_names?.th ?? hit.name }
}

export async function loadWeather({ lat, lon }) {
  if (DEMO) return demoWeather
  const p = qs({ lat, lon, units: 'metric', lang: 'th' })
  const [now, fc] = await Promise.all([get(`/api/weather/data/2.5/weather?${p}`), get(`/api/weather/data/2.5/forecast?${p}`)])
  return { now, days: groupDaily(fc.list, fc.city.timezone) }
}

// News is fetched at most once per day per query to protect the SerpApi quota.
export async function loadNews(query = 'ข่าววันนี้') {
  if (DEMO) return demoNews
  const key = `news:${new Date().toDateString()}:${query}`
  try {
    const hit = localStorage.getItem(key)
    if (hit) return JSON.parse(hit)
  } catch {
    /* storage unavailable: fetch every time */
  }
  const data = await get(`/api/news?${qs({ q: query, gl: 'th', hl: 'th' })}`)
  // some results are clusters: no top-level link, the articles sit in stories[]
  const items = (data.news_results ?? []).flatMap((r) => (r.link ? [r] : (r.stories ?? [])))
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    /* ignore */
  }
  return items
}
