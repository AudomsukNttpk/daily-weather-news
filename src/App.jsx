import { useEffect, useState } from 'react'
import { DEMO, explain, geocode, loadNews, loadWeather } from './lib/api.js'
import { News } from './components/News.jsx'
import { Forecast, Hero } from './components/Weather.jsx'

const BANGKOK = { lat: 13.7563, lon: 100.5018, label: 'กรุงเทพมหานคร' }

function saved() {
  try {
    return JSON.parse(localStorage.getItem('place')) ?? BANGKOK
  } catch {
    return BANGKOK
  }
}

// Runs `load` and exposes {status, data|error}; re-runs when `dep` changes.
function useAsync(load, dep) {
  const [res, setRes] = useState({})
  useEffect(() => {
    let stale = false
    load().then(
      (data) => !stale && setRes({ dep, status: 'ok', data }),
      (e) => !stale && setRes({ dep, status: 'error', error: explain(e) }),
    )
    return () => {
      stale = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep])
  return res.dep === dep ? res : { status: 'loading' }
}

const formatToday = () => new Date().toLocaleDateString('th-TH', { dateStyle: 'full' })

// Re-checks every minute so a tab left open past midnight shows the new date.
function useToday() {
  const [today, setToday] = useState(formatToday)
  useEffect(() => {
    const id = setInterval(() => setToday(formatToday()), 60_000)
    return () => clearInterval(id)
  }, [])
  return today
}

export default function App() {
  const [place, setPlace] = useState(saved)
  const [searchError, setSearchError] = useState('')
  const wx = useAsync(() => loadWeather(place), place)
  const news = useAsync(() => loadNews(), 'news')
  const today = useToday()

  const pick = (p) => {
    setSearchError('')
    setPlace(p)
    try {
      localStorage.setItem('place', JSON.stringify(p))
    } catch {
      /* ignore */
    }
  }

  const search = {
    error: searchError,
    onSearch: async (name) => {
      try {
        const hit = await geocode(name)
        if (hit) pick(hit)
        else setSearchError(`ไม่พบเมือง “${name}”`)
      } catch (e) {
        setSearchError(explain(e))
      }
    },
    onLocate: () =>
      navigator.geolocation
        ? navigator.geolocation.getCurrentPosition(
            ({ coords }) => pick({ lat: coords.latitude, lon: coords.longitude }),
            () => setSearchError('ไม่สามารถเข้าถึงตำแหน่งของคุณได้'),
          )
        : setSearchError('เบราว์เซอร์นี้ไม่รองรับการระบุตำแหน่ง'),
  }

  return (
    <>
      <header className="nav">
        <span className="nav__brand">อากาศ &amp; ข่าว</span>
        <time className="nav__date">{today}</time>
      </header>
      {DEMO && <p className="ribbon">โหมดตัวอย่าง — ข้อมูลนี้ไม่ใช่ข้อมูลจริง</p>}
      <main>
        <Hero wx={wx} label={place.label} search={search} />
        <Forecast wx={wx} />
        <News news={news} />
      </main>
      <footer className="footer">
        <p>
          สภาพอากาศจาก <a href="https://openweathermap.org">OpenWeather</a> · ข่าวจาก Google News ผ่าน{' '}
          <a href="https://serpapi.com">SerpApi</a>
        </p>
      </footer>
    </>
  )
}
