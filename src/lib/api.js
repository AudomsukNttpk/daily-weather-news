import { demoNews, demoWeather } from './demo.js'
import { groupDaily } from './forecast.js'
import { flattenNews } from './news.js'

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
  // keep what the user typed if it is Thai: OpenWeather's Thai names can be official ones like "เทศบาลนครเชียงใหม่"
  return hit && { lat: hit.lat, lon: hit.lon, label: /[ก-๙]/.test(name) ? name : (hit.local_names?.th ?? hit.name) }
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
  const items = flattenNews((await get(`/api/news?${qs({ q: query, gl: 'th', hl: 'th' })}`)).news_results)
  if (items.length) {
    try {
      // drop earlier days so storage never fills up; empty results are not cached
      Object.keys(localStorage).filter((k) => k.startsWith('news:')).forEach((k) => localStorage.removeItem(k))
      localStorage.setItem(key, JSON.stringify(items))
    } catch {
      /* ignore */
    }
  }
  return items
}
