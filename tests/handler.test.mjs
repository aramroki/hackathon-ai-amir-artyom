import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { Readable } from 'node:stream'
import handler from '../api/ask.js'
import tutorHandler from '../api/tutor.js'

const VALID = JSON.stringify({
  diagnosis: 'Ты ошибся при переносе члена.',
  steps: ['Запиши уравнение заново.', 'Перенеси член в другую часть.'],
  check_question: 'Какое действие ты сделаешь дальше?',
})

const BASE = {
  task: '2x + 3 = 11',
  studentAnswer: 'x = 2',
  correctAnswer: '5',
  subject: 'математика',
  language: 'ru',
}

let server
let mode = 'ok'
let reply = VALID
let delayMs = 0
let requestCount = 0
let lastRequest = {}

before(async () => {
  server = http.createServer(async (req, res) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', async () => {
      try {
        lastRequest = JSON.parse(raw)
      } catch {
        lastRequest = {}
      }
      requestCount += 1

      if (mode === 'destroy') {
        res.destroy()
        return
      }
      if (mode === 'notfound') {
        res.writeHead(404)
        res.end('model not found')
        return
      }
      if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs))

      const content = typeof reply === 'function' ? reply(lastRequest, requestCount) : reply
      try {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ message: { content } }))
      } catch {
        // Клиент мог прервать запрос по таймауту.
      }
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  process.env.OLLAMA_HOST = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve) => server.close(resolve))
})

beforeEach(() => {
  mode = 'ok'
  reply = VALID
  delayMs = 0
  requestCount = 0
  lastRequest = {}
  delete process.env.OLLAMA_TIMEOUT_MS
})

function call(body, method = 'POST') {
  return new Promise((resolve) => {
    const req = { method, body }
    const headers = {}
    const res = {
      statusCode: 200,
      setHeader(key, value) {
        headers[key] = value
      },
      end(payload) {
        resolve({ status: this.statusCode, body: JSON.parse(payload), headers })
      },
    }
    Promise.resolve(handler(req, res)).catch((error) =>
      resolve({ status: 'THREW', body: { message: String(error) }, headers }),
    )
  })
}

function callTutor(body) {
  return new Promise((resolve) => {
    const req = { method: 'POST', body }
    const headers = {}
    const res = {
      statusCode: 200,
      setHeader(key, value) {
        headers[key] = value
      },
      end(payload) {
        resolve({ status: this.statusCode, body: JSON.parse(payload), headers })
      },
    }
    Promise.resolve(tutorHandler(req, res)).catch((error) =>
      resolve({ status: 'THREW', body: { message: String(error) }, headers }),
    )
  })
}

function callTutorStream(payload) {
  return new Promise((resolve) => {
    const req = Readable.from([JSON.stringify(payload)])
    req.method = 'POST'
    const headers = {}
    const res = {
      statusCode: 200,
      setHeader(key, value) {
        headers[key] = value
      },
      end(body) {
        resolve({ status: this.statusCode, body: JSON.parse(body), headers })
      },
    }
    Promise.resolve(tutorHandler(req, res)).catch((error) =>
      resolve({ status: 'THREW', body: { message: String(error) }, headers }),
    )
  })
}

const OFFICIAL_KEYS = ['check_question', 'diagnosis', 'hint_steps']

test('только POST', async () => {
  const result = await call({}, 'GET')
  assert.equal(result.status, 405)
  assert.equal(result.headers.Allow, 'POST')
})

test('валидация обязательных полей', async () => {
  const result = await call({ task: '2x = 4' })
  assert.equal(result.status, 400)
  assert.equal(result.body.error, 'VALIDATION')
})

test('успешный ответ: ровно три поля официального контракта', async () => {
  const result = await call(BASE)
  assert.equal(result.status, 200)
  assert.deepEqual(Object.keys(result.body).sort(), OFFICIAL_KEYS)
  assert.equal(result.body.check_question, 'Какое действие ты сделаешь дальше?')
  assert.equal(result.body.hint_steps.length, 2)
  assert.equal(requestCount, 1)
})

test('/tutor: snake_case вход (поля CSV) и коды предметов math/physics/...', async () => {
  const result = await callTutor({
    id: 17,
    subject: 'math',
    language: 'ru',
    task: '2x + 3 = 11',
    correct_answer: '5',
    student_answer: '2',
  })
  assert.equal(result.status, 200)
  assert.deepEqual(Object.keys(result.body).sort(), OFFICIAL_KEYS)
})

test('/tutor: реальный HTTP-поток без готового body не теряет поля', async () => {
  const result = await callTutorStream({
    subject: 'physics',
    language: 'kk',
    task: '2x + 3 = 11',
    correct_answer: '5',
    student_answer: '2',
  })
  assert.equal(result.status, 200)
  assert.deepEqual(Object.keys(result.body).sort(), OFFICIAL_KEYS)
})

test('демо без проверенного ответа: работает (поле убрано из формы дизайнера)', async () => {
  const result = await call({ ...BASE, correctAnswer: '' })
  assert.equal(result.status, 200)
  assert.deepEqual(Object.keys(result.body).sort(), OFFICIAL_KEYS)
})

test('/tutor без correct_answer: официальному контракту нужен эталон (400)', async () => {
  const result = await callTutor({
    subject: 'math',
    language: 'ru',
    task: '2x + 3 = 11',
    student_answer: '2',
  })
  assert.equal(result.status, 400)
  assert.equal(result.body.error, 'VALIDATION')
  assert.equal(requestCount, 0)
})

test('предыдущий вопрос не повторяется', async () => {
  const previousQuestion = 'Как проверить этот шаг?'
  reply = JSON.stringify({
    diagnosis: 'Ты ошибся в шаге.',
    steps: ['Шаг один', 'Шаг два'],
    check_question: previousQuestion,
  })

  const result = await call({ ...BASE, previousQuestion })
  assert.equal(result.status, 200)
  assert.notEqual(result.body.check_question, previousQuestion)
  assert.equal(requestCount, 2)
})

test('утечка правильного ответа перехватывается', async () => {
  reply = JSON.stringify({
    diagnosis: 'Правильный ответ 30.',
    steps: ['Шаг один', 'Шаг два'],
    check_question: 'Что дальше?',
  })

  const result = await call({ ...BASE, correctAnswer: '30' })
  assert.equal(result.status, 200)
  assert.ok(!JSON.stringify(result.body).includes('30'))
  assert.equal(requestCount, 2)
})

test('числа, которых не было в условии, перехватываются', async () => {
  reply = JSON.stringify({
    diagnosis: 'Умножьте 14 на 2, чтобы получить 28.',
    steps: ['Шаг один', 'Шаг два'],
    check_question: 'Что дальше?',
  })

  const result = await call(BASE)
  assert.equal(result.status, 200)
  assert.ok(!JSON.stringify(result.body).includes('28'))
  assert.equal(requestCount, 2)
})

test('русский текст при выборе казахского заменяется на казахский', async () => {
  const result = await call({ ...BASE, language: 'kk' })
  assert.equal(result.status, 200)
  assert.ok(result.body.diagnosis.includes('Қатеңізді') || result.body.diagnosis.includes('қадамын'))
  assert.ok(!result.body.diagnosis.toLowerCase().includes('ошибка'))
  assert.equal(requestCount, 2)
})

test('модель не найдена: 404 с командой pull', async () => {
  mode = 'notfound'
  const result = await call(BASE)
  assert.equal(result.status, 404)
  assert.ok(result.body.message.includes('ollama pull'))
})

test('Ollama недоступна: 503 с понятным сообщением', async () => {
  mode = 'destroy'
  const result = await call(BASE)
  assert.equal(result.status, 503)
  assert.ok(result.body.message.includes('Ollama'))
})

test('таймаут модели: 504', async () => {
  process.env.OLLAMA_TIMEOUT_MS = '100'
  delayMs = 500
  const result = await call(BASE)
  assert.equal(result.status, 504)
  assert.ok(result.body.message.includes('вовремя'))
})

test('некорректный JSON от модели: валидный fallback', async () => {
  reply = 'это не JSON'
  const result = await call(BASE)
  assert.equal(result.status, 200)
  assert.deepEqual(Object.keys(result.body).sort(), OFFICIAL_KEYS)
  assert.equal(requestCount, 2)
})
