import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import handler, { warmup } from './api/ask.js'
import tutorHandler from './api/tutor.js'

// Подключаем Vercel-функцию и к Vite-дев-серверу, и к preview,
// чтобы работать полностью офлайн без отдельного бэкенда.
function askApi() {
  const mount = (server) => {
    warmup()

    const safe = (fn, label) => (req, res, next) => {
      if (req.method !== 'POST') return next()
      Promise.resolve(fn(req, res)).catch((error) => {
        console.error(`[${label}]`, error)
        if (!res.headersSent) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: 'SERVER', message: 'Внутренняя ошибка сервера.' }))
        }
      })
    }

    server.middlewares.use('/api/ask', safe(handler, 'api/ask'))
    server.middlewares.use('/tutor', safe(tutorHandler, 'tutor'))
  }

  return {
    name: 'ask-api',
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (env.OLLAMA_HOST && !process.env.OLLAMA_HOST) process.env.OLLAMA_HOST = env.OLLAMA_HOST
  if (env.OLLAMA_MODEL && !process.env.OLLAMA_MODEL) process.env.OLLAMA_MODEL = env.OLLAMA_MODEL

  return {
    plugins: [react(), askApi()],
    server: { host: '127.0.0.1', port: 5173 },
    preview: { host: '127.0.0.1', port: 4173 },
  }
})
