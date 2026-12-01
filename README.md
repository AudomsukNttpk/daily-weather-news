# daily-weather-news

เว็บแสดงสภาพอากาศรายวัน (พยากรณ์ 5 วัน) และข่าวประจำวัน — Vite + React (JavaScript)

- สภาพอากาศ: [OpenWeather](https://openweathermap.org/api) (`/data/2.5/weather`, `/data/2.5/forecast` — ใช้ได้กับแพ็กเกจฟรี)
- ข่าว: [SerpApi Google News](https://serpapi.com/google-news-api) (`gl=th&hl=th`) แคชใน `localStorage` วันละครั้งเพื่อประหยัดโควตา
- UI: Thai-first, light/dark ตามระบบ, ออกแบบด้วย web-design skill (Mode D: Data/Utility Portal)

## เริ่มใช้งาน

```bash
npm install
cp .env.example .env.local   # ใส่ OPENWEATHER_KEY และ SERPAPI_KEY
npm run dev
```

เปิด <http://localhost:5173> — หรือเปิด `/?demo` เพื่อดูหน้าตาด้วยข้อมูลตัวอย่างโดยไม่ต้องมี key

> key ของ OpenWeather ที่เพิ่งสมัครอาจใช้เวลาสักครู่กว่าจะใช้งานได้ (จะขึ้นข้อความ API key ไม่ถูกต้อง)

## หมายเหตุด้านความปลอดภัย

Vite proxy (`vite.config.js`) เป็นตัวใส่ API key ฝั่งเซิร์ฟเวอร์ เพื่อไม่ให้ key หลุดไปอยู่ในโค้ดฝั่งเบราว์เซอร์
และเพราะ SerpApi ไม่รองรับการเรียกจากเบราว์เซอร์โดยตรง (ไม่มี CORS) จึงใช้ได้กับ `npm run dev` / `npm run preview`
**ห้ามเปิดให้คนอื่นเข้าถึง** (เช่น `--host` หรือรัน `preview` บนเซิร์ฟเวอร์สาธารณะ) เพราะ proxy จะส่งทุกคำขอไปพร้อม key ของคุณ ใครก็ใช้โควตาคุณได้
ถ้าจะ deploy เป็น static site ต้องเปลี่ยน proxy เป็น serverless function ที่ `/api/weather` และ `/api/news`

## สคริปต์

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | build production |
| `npm test` | unit test การจัดกลุ่มพยากรณ์รายวัน |
| `npm run lint` | oxlint |
