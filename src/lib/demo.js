// Sample data for `?demo` — lets the UI be previewed without API keys. Not real weather or news.
const DAY = 86400
const now = Math.floor(Date.now() / 1000)
const midnight = now - (now % DAY) - 7 * 3600 + DAY // approx. local midnight, Bangkok

const art = (c1, c2) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/></svg>`,
  )}`

export const demoWeather = {
  now: {
    name: 'Bangkok',
    dt: now,
    timezone: 25200,
    main: { temp: 33.4, feels_like: 39.2, humidity: 62, pressure: 1008 },
    wind: { speed: 3.6 },
    visibility: 8000,
    weather: [{ description: 'เมฆเล็กน้อย', icon: '02d' }],
    sys: { sunrise: midnight - DAY + 6 * 3600 + 25 * 60, sunset: midnight - DAY + 17 * 3600 + 50 * 60 },
  },
  days: [
    ['01d', 'ท้องฟ้าแจ่มใส', 24, 34, 0],
    ['02d', 'เมฆเล็กน้อย', 25, 33, 0.1],
    ['10d', 'ฝนเล็กน้อย', 24, 31, 0.6],
    ['04d', 'เมฆมาก', 24, 32, 0.2],
    ['01d', 'ท้องฟ้าแจ่มใส', 23, 33, 0],
  ].map(([icon, description, min, max, pop], i) => ({
    key: new Date((now + 7 * 3600 + i * DAY) * 1000).toISOString().slice(0, 10), // Bangkok date
    icon,
    description,
    min,
    max,
    pop,
  })),
}

const item = (n, c1, c2) => ({
  title: `ตัวอย่างพาดหัวข่าวที่ ${n} สำหรับดูหน้าตาของรายการข่าว`,
  link: '#',
  source: { name: 'ข้อมูลตัวอย่าง' },
  thumbnail: art(c1, c2),
  date: new Date(now * 1000 - n * 3600e3).toISOString(),
})

export const demoNews = [
  item(1, '#0066cc', '#5ac8fa'),
  item(2, '#34c759', '#0a84ff'),
  item(3, '#ff9f0a', '#ff375f'),
  item(4, '#5e5ce6', '#bf5af2'),
  item(5, '#30b0c7', '#007aff'),
  item(6, '#ff453a', '#ff9f0a'),
  item(7, '#64d2ff', '#0066cc'),
  item(8, '#8e8e93', '#1d1d1f'),
]
