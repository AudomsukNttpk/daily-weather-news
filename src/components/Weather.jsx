import { useState } from 'react'
import { localDate } from '../lib/forecast.js'

const icon = (code, size = '4x') => `https://openweathermap.org/img/wn/${code}@${size}.png`
const deg = (n) => `${Math.round(n)}°`
// OpenWeather timestamps + city offset → "HH:MM" in the city's own time
const clock = (ts, tz) =>
  new Date((ts + tz) * 1000).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
// the forecast can start tomorrow late in the evening, so compare dates instead of trusting position
const weekday = (key, today) =>
  key === today ? 'วันนี้' : new Date(`${key}T00:00:00Z`).toLocaleDateString('th-TH', { weekday: 'long', timeZone: 'UTC' })

export function Message({ children, tone }) {
  return (
    <p className={`msg${tone === 'error' ? ' msg--error' : ''}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

function SearchBar({ onSearch, onLocate, error }) {
  const [text, setText] = useState('')
  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim()) onSearch(text.trim())
      }}
    >
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="ค้นหาเมือง เช่น เชียงใหม่, Tokyo"
        aria-label="ค้นหาเมือง"
        aria-describedby={error ? 'search-error' : undefined}
      />
      <button className="btn btn--primary" type="submit">
        ค้นหา
      </button>
      <button className="btn btn--secondary" type="button" onClick={onLocate}>
        ตำแหน่งของฉัน
      </button>
      {error && (
        <p id="search-error" className="search__error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export function Hero({ wx, label, search }) {
  const night = wx.status === 'ok' && wx.data.now.weather[0].icon.endsWith('n')
  return (
    <section className={`tile tile--hero ${night ? 'theme-dark' : 'theme-alt'}`} aria-labelledby="place">
      <SearchBar {...search} />
      {wx.status === 'loading' && <Message>กำลังโหลดสภาพอากาศ…</Message>}
      {wx.status === 'error' && <Message tone="error">{wx.error}</Message>}
      {wx.status === 'ok' && <Current now={wx.data.now} label={label} />}
    </section>
  )
}

function Current({ now, label }) {
  const w = now.weather[0]
  const stats = [
    ['รู้สึกเหมือน', deg(now.main.feels_like)],
    ['ความชื้น', `${now.main.humidity}%`],
    ['ลม', `${Math.round(now.wind.speed * 3.6)} กม./ชม.`],
    ['ทัศนวิสัย', `${(now.visibility / 1000).toFixed(1)} กม.`],
    ['พระอาทิตย์ขึ้น', clock(now.sys.sunrise, now.timezone)],
    ['พระอาทิตย์ตก', clock(now.sys.sunset, now.timezone)],
  ]
  return (
    <>
      <h1 id="place" className="tile__title">
        {label ?? now.name}
      </h1>
      <div className="hero__now">
        <img src={icon(w.icon)} alt="" width="160" height="160" fetchPriority="high" />
        <p className="hero__temp">{deg(now.main.temp)}</p>
      </div>
      <p className="tile__lead">{w.description}</p>
      <dl className="stats">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export function Forecast({ wx }) {
  if (wx.status !== 'ok') return null
  const today = localDate(wx.data.now.dt, wx.data.now.timezone)
  return (
    <section className="section" aria-labelledby="fc-h">
      <div className="wrap">
        <p className="eyebrow">5 วันข้างหน้า</p>
        <h2 id="fc-h" className="section__title">
          พยากรณ์รายวัน
        </h2>
        <ul className="days">
          {wx.data.days.map((d) => (
            <li key={d.key} className="day">
              <p className="day__name">{weekday(d.key, today)}</p>
              <img src={icon(d.icon, '2x')} alt={d.description} width="64" height="64" loading="lazy" />
              <p className="day__temp">
                <strong>{deg(d.max)}</strong> <span>{deg(d.min)}</span>
              </p>
              <p className="day__pop">ฝน {Math.round(d.pop * 100)}%</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
