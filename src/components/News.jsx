import { Message } from './Weather.jsx'

// SerpApi dates look like "12/01/2026, 08:00 AM, +0000 UTC"; fall back to the raw text if unparsable.
function ago(date) {
  const t = Date.parse(String(date).replace(', +0000 UTC', ' UTC'))
  if (Number.isNaN(t)) return date ?? ''
  const h = Math.round((Date.now() - t) / 3600e3)
  if (h < 1) return 'เมื่อสักครู่'
  return h < 24 ? `${h} ชม.ที่แล้ว` : `${Math.round(h / 24)} วันที่แล้ว`
}

function Story({ s, lead }) {
  return (
    <article className={lead ? 'story story--lead' : 'story'}>
      <a href={s.link} target="_blank" rel="noreferrer">
        {s.thumbnail && <img src={s.thumbnail} alt="" loading={lead ? 'eager' : 'lazy'} onError={(e) => (e.currentTarget.hidden = true)} />}
        <div>
          <h3>{s.title}</h3>
          <p className="story__meta">
            {s.source?.name} · {ago(s.date)}
          </p>
        </div>
      </a>
    </article>
  )
}

export function News({ news }) {
  const [lead, ...rest] = news.status === 'ok' ? news.data : []
  return (
    <section className="section section--alt" aria-labelledby="news-h">
      <div className="wrap">
        <p className="eyebrow">ข่าวประจำวัน</p>
        <h2 id="news-h" className="section__title">
          ข่าววันนี้
        </h2>
        {news.status === 'loading' && <Message>กำลังโหลดข่าว…</Message>}
        {news.status === 'error' && <Message tone="error">{news.error}</Message>}
        {news.status === 'ok' && !lead && <Message>ยังไม่มีข่าวให้แสดง</Message>}
        {lead && (
          <div className="news">
            <Story s={lead} lead />
            <div className="news__side">
              {rest.slice(0, 4).map((s) => (
                <Story key={s.link + s.title} s={s} />
              ))}
            </div>
            <div className="news__more">
              {rest.slice(4, 16).map((s) => (
                <Story key={s.link + s.title} s={s} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
