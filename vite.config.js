import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // The proxy adds the API keys server-side, so they never reach the browser bundle.
  // shortcut: works for `vite` and `vite preview` only; a static host needs a serverless function instead.
  const proxy = {
    '/api/weather': {
      target: 'https://api.openweathermap.org',
      changeOrigin: true,
      rewrite: (p) => `${p.replace(/^\/api\/weather/, '')}&appid=${env.OPENWEATHER_KEY ?? ''}`,
    },
    '/api/news': {
      target: 'https://serpapi.com',
      changeOrigin: true,
      rewrite: (p) => `${p.replace(/^\/api\/news/, '/search.json')}&engine=google_news&api_key=${env.SERPAPI_KEY ?? ''}`,
    },
  }
  return { plugins: [react()], server: { proxy }, preview: { proxy } }
})
