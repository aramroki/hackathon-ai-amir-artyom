function requestTimeoutMs() {
  return Number(process.env.OLLAMA_TIMEOUT_MS) || 30000
}

function ollamaHost() {
  return (process.env.OLLAMA_HOST || 'http://127.0.0.1:11434').replace(/\/+$/, '')
}

function ollamaModel() {
  return process.env.OLLAMA_MODEL || 'qwen3.5:0.8b'
}

// Код предметов из CSV хакатона → названия, понятные промпту.
const SUBJECT_ALIASES = {
  math: 'математика',
  physics: 'физика',
  chemistry: 'химия',
  informatics: 'информатика',
}

function mapSubject(value) {
  const subject = text(value)
  return SUBJECT_ALIASES[subject] || subject || 'математика'
}

export function systemPrompt(language, questions = pickQuestions(language), subject = 'математика') {
  const isKk = language === 'kk'
  const languageLine = isKk
    ? 'ЯЗЫК ОТВЕТА: КАЗАХСКИЙ. Отвечай по-казахски, хотя инструкции написаны по-русски. Ни одного русского слова в JSON.'
    : 'ЯЗЫК ОТВЕТА: РУССКИЙ. Отвечай по-русски, даже если задача или примеры написаны на другом языке.'

  const examples = isKk
    ? [
        `{"diagnosis":"Сен бос мүшені дұрыс тасымалдамадың.","hint_steps":["Теңдеуді қайта жазыңыз.","Бос мүшені қарама-қарсы таңбамен екінші жаққа өткізіңіз.","Айнымалының коэффициентіне екі жағын да бөліңіз.","Нәтижені теңдеуге қойып тексеріңіз."],"check_question":"${questions[0]}"}`,
        `{"diagnosis":"Сен жылдамдықты уақытқа бөлдің, ал көбейту керек еді.","hint_steps":["Жол, жылдамдық және уақыт байланысын еске түсір.","Есеп мәндерін формулаға қой.","Көбейту амалын орында.","Өлшем бірліктерін тексеріңіз."],"check_question":"${questions[1]}"}`,
        `{"diagnosis":"Сен реакцияның екі жағындағы атомдар санын теңестірмедің.","hint_steps":["Реагенттер мен өнімдердің формулаларын жазып шық.","Әр элементтің атомдарын сол және оң жақта сана.","Формулаларды өзгертпей, коэффициенттерді таңда.","Әр элементтің атомдарын тағы бір рет санаңыз."],"check_question":"${questions[2]}"}`,
        `{"diagnosis":"Сен цикл шартын денесімен шатастырдың.","hint_steps":["Цикл қашан тоқтау керегін жазып ал.","Әр қадамда айнымалы қалай өзгеретінін бақыла.","Әрекеттер ретін есеп шартымен салыстыр.","Цикл аяқталатынын, шексіз айналмайтынын тексеріңіз."],"check_question":"${questions[3]}"}`,
      ]
    : [
        `{"diagnosis":"Ты верно перенёс свободный член, но ошибся при делении.","hint_steps":["Запиши уравнение заново.","Перенеси свободный член в другую часть с противоположным знаком.","Раздели обе части на коэффициент при неизвестном.","Проверь результат подстановкой в исходное уравнение."],"check_question":"${questions[0]}"}`,
        `{"diagnosis":"Ты разделил скорость на время вместо умножения.","hint_steps":["Вспомни связь пути, скорости и времени.","Подставь данные задачи в формулу.","Выполни умножение.","Проверь единицы измерения величин."],"check_question":"${questions[1]}"}`,
        `{"diagnosis":"Ты не уравнял число атомов в обеих частях реакции.","hint_steps":["Спиши формулы реагентов и продуктов.","Посчитай число атомов каждого элемента слева и справа.","Подбери коэффициенты, не меняя формулы веществ.","Пересчитай коэффициенты ещё раз по атомам."],"check_question":"${questions[2]}"}`,
        `{"diagnosis":"Ты перепутал условие цикла и его тело.","hint_steps":["Запиши, при каком условии цикл должен завершиться.","Проследи, как меняется переменная на каждом шаге.","Сверь порядок действий с условием задачи.","Проверь, что цикл завершится и не зациклится."],"check_question":"${questions[3]}"}`,
      ]

  const subjectIndex = { математика: 0, физика: 1, химия: 2, информатика: 3 }[subject] ?? 0
  const chosen = [examples[subjectIndex], examples[(subjectIndex + 1) % examples.length]]

  return `${languageLine}
Ты — строгий ИИ-репетитор. Помоги ученику увидеть свою ошибку и сделать следующий шаг самому. Никогда не называй правильный ответ: ни числом, ни готовой формулой, ни намёком, ни «для проверки». correctAnswer нужен только для диагноза.

Отвечай строго одним JSON-объектом, без текста вокруг. Ровно три поля:
- "diagnosis" — 1–2 предложения об ошибке;
- "hint_steps" — ровно 4 действия, по одному предложению на шаг; не используй чисел, которых нет в условии задачи;
- "check_question" — один живой и конкретный вопрос под задачу: про действие, причину ошибки или способ проверки; не про результат; не повторяй шаблонные фразы.

Шаги должны соответствовать диагнозу. Остановись за шаг до результата. Язык из первой строки важнее языка задачи. Примеры ниже — только образец стиля, не копируй их дословно.

Примеры:
${chosen.join('\n')}

${languageLine}`
}

function reminder(language) {
  return language === 'kk'
    ? 'Жауап қатаң JSON болуы керек: diagnosis, hint_steps (дәл 4 қадам), check_question. Барлығы қазақ тілінде, бірде-бір орыс сөзі жоқ. Дұрыс жауапты және оның мәнін атама. Қайта жаз.'
    : 'Ответ строго JSON: diagnosis, hint_steps (ровно 4 шага), check_question. Всё на русском языке. Не называй правильный ответ и его значение. Перепиши заново.'
}

const FALLBACK_QUESTIONS = {
  ru: [
    'Сможешь сам назвать шаг, где появилась ошибка?',
    'Как бы ты объяснил идею решения своими словами?',
    'Какой приём ты возьмёшь за основу на следующем шаге?',
    'Как проверишь промежуточный результат, не называя его?',
  ],
  kk: [
    'Қай қадамда қате кеткенін өзіңіз айта аласыз ба?',
    'Шешім идеясын өз сөзіңізбен қалай түсіндірер едіңіз?',
    'Келесі қадамда қандай тәсіл қолданар едіңіз?',
    'Аралық нәтижені қалай тексерер едіңіз?',
  ],
}

const QUESTION_POOL = {
  ru: [
    'Какое действие ты выполнишь следующим?',
    'Если объяснишь ход другу — с чего начнёшь?',
    'Где именно направление решения пошло не так?',
    'Как проверишь этот шаг, не называя результат?',
    'Придумай похожую задачу и назови её первый шаг.',
    'Какой приём поможет тебе продолжить?',
  ],
  kk: [
    'Келесі қадамда қандай әрекет жасайсың?',
    'Бұл жүрісті өз сөзіңмен түсіндіріп бере аласың ба?',
    'Шешім қай жерден басқаша кетті?',
    'Бұл қадамды қалай тексерер едің?',
    'Ұқсас есеп ойлап, бірінші қадамын айт.',
    'Қандай тәсілмен жалғастырар едің?',
  ],
}

function pickQuestions(language) {
  const pool = [...(QUESTION_POOL[language] || QUESTION_POOL.ru)]
  const picked = []
  for (let i = 0; i < 4 && pool.length; i += 1) {
    picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  }
  return picked
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function normalize(value) {
  return text(value)
    .toLowerCase()
    .replace(/[\s\u00a0]/g, '')
    .replace(/,/g, '.')
    .replace(/[^\p{L}\p{N}.]/gu, '')
}

export function repeatsQuestion(question, previous) {
  const a = normalize(question)
  const b = normalize(previous)
  if (!a || !b) return false
  return a === b || a.includes(b) || b.includes(a)
}

export function numericTokens(value) {
  return (text(value).match(/\d+(?:[.,]\d+)?/g) || []).map((token) => token.replace(',', '.'))
}

// Порт официальной проверки утечек из app/leak.py хакатона.
function normalizeOfficial(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/,/g, '.')
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ')
}

function gcd(a, b) {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y) {
    const t = x % y
    x = y
    y = t
  }
  return x || 1
}

function makeFraction(num, den = 1) {
  const n = Number(num)
  const d = Number(den)
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null
  const divisor = gcd(n, d)
  return { n: n / divisor, d: d / divisor }
}

function sameFraction(a, b) {
  return Boolean(a && b && a.n === b.n && a.d === b.d)
}

function asFraction(value) {
  let t = normalizeOfficial(value).replace(/\s+/g, '')
  for (const unit of ['км/ч', 'м/с', 'см', 'мм', 'кг', 'н', '%', 'м', 'с']) {
    if (t.endsWith(unit)) t = t.slice(0, -unit.length)
  }
  if (t.includes('/')) {
    const [num, den] = t.split('/')
    return makeFraction(num, den)
  }
  if (/^-?\d+(?:\.\d+)?$/.test(t)) {
    const [whole, decimals = ''] = t.split('.')
    return makeFraction(Number(whole + decimals), 10 ** decimals.length)
  }
  return null
}

function numbersIn(text) {
  const matches = String(text ?? '').match(/-?\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?/g) || []
  return matches.map(asFraction).filter(Boolean)
}

export function isSameAnswer(a, b) {
  const left = asFraction(a)
  const right = asFraction(b)
  if (left && right) return sameFraction(left, right)
  return normalizeOfficial(a) === normalizeOfficial(b)
}

export function leaksAnswer(fields, correctAnswer, task = '') {
  const answer = text(correctAnswer)
  if (!answer) return false

  const correct = asFraction(answer)
  if (correct) {
    if (numbersIn(task).some((value) => sameFraction(value, correct))) return false

    for (const value of numbersIn(fields.join(' '))) {
      if (sameFraction(value, correct)) return true
      if (correct.d !== 1 && value.d !== 1 && correct.n !== 0) {
        const diff = Math.abs(value.n * correct.d - correct.n * value.d)
        const base = Math.abs(correct.n * value.d)
        if (base !== 0 && diff / base < 1 / 200) return true
      }
    }
    return false
  }

  const needle = normalizeOfficial(answer)
  if (needle.length < 2) return false
  return new RegExp(`(^|[^\\w])${escapeRegExp(needle)}(?![\\w])`).test(
    normalizeOfficial(fields.join(' ')),
  )
}

// Числа, которых не было в условии и в ответе ученика — это готовый результат.
export function hasUnexpectedNumbers(fields, sources) {
  const allowed = new Set(numericTokens(sources))
  return numericTokens(fields.join(' ')).some((token) => !allowed.has(token))
}

// Если выбран казахский, русский текст считается ошибкой и уходит на повтор.
const RUSSIAN_MARKERS = [
  'вы', 'перенеси', 'раздели', 'объедини', 'ошибка', 'уравнение',
  'шаг', 'проверьте', 'неверно', 'решение', 'сложил', 'вычислил', 'чтобы', 'или',
]

export function looksRussian(fields, language) {
  if (language !== 'kk') return false
  const joined = fields.join(' ').toLowerCase()
  return RUSSIAN_MARKERS.some((word) =>
    new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, 'u').test(joined),
  )
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Убирает правильный ответ и «лишние» числа из текста, сохраняя подсказку.
export function redactAnswer(value, correctAnswer, allowedSources) {
  const answer = text(correctAnswer)
  const variants = new Set()

  if (answer) {
    variants.add(answer)
    const compact = normalize(answer)
    if (compact) variants.add(compact)
    for (const match of answer.match(/\d+(?:[.,]\d+)?/g) || []) variants.add(match)
  }

  const allowed = new Set(numericTokens(allowedSources))
  for (const token of numericTokens(value)) {
    if (!allowed.has(token)) {
      variants.add(token)
      variants.add(token.replace('.', ','))
    }
  }

  let result = String(value)
  for (const variant of [...variants].filter(Boolean).sort((a, b) => b.length - a.length)) {
    const isNumber = /^\d+(?:[.,]\d+)?$/.test(variant)
    const pattern = isNumber
      ? new RegExp(`(?<![0-9.])${escapeRegExp(variant)}(?![.,]?\\d)`, 'gi')
      : new RegExp(escapeRegExp(variant), 'gi')
    result = result.replace(pattern, '…')
  }
  return result.trim()
}

function parseModelJson(content) {
  const raw = text(content)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    const start = raw.indexOf('{')
    const end = raw.lastIndexOf('}')
    if (start === -1 || end <= start) return null
    try {
      return JSON.parse(raw.slice(start, end + 1))
    } catch {
      return null
    }
  }
}

function pick(object, names) {
  for (const name of names) {
    if (object[name] !== undefined) return object[name]
  }
  return undefined
}

export function buildAnswer(content, correctAnswer, task = '') {
  const parsed = parseModelJson(content)
  if (!parsed || typeof parsed !== 'object') return null

  const diagnosis = text(pick(parsed, ['diagnosis', 'diagnos', 'diag', 'error']))
  const rawSteps = pick(parsed, ['hint_steps', 'steps', 'shagi', 'solutionSteps'])
  const steps = Array.isArray(rawSteps)
    ? rawSteps.map(text).filter(Boolean).slice(0, 4)
    : []
  const checkQuestion = text(
    pick(parsed, ['checkQuestion', 'check_question', 'question', 'controlQuestion']),
  )

  if (!diagnosis || steps.length < 2 || !checkQuestion) return null
  if (leaksAnswer([diagnosis, ...steps, checkQuestion], correctAnswer, task)) {
    return { leaked: true, diagnosis, steps, checkQuestion }
  }

  return { diagnosis, steps, checkQuestion }
}

const FALLBACK_STEPS = {
  ru: {
    математика: [
      'Перечитай условие и выпиши данные задачи.',
      'Найди шаг, после которого твоё решение стало отличаться от верного хода.',
      'Пересчитай этот шаг и проверь промежуточный результат.',
      'Проверь результат подстановкой в исходное уравнение.',
    ],
    физика: [
      'Перечитай условие и выпиши известные величины.',
      'Проверь, формулу связи каких величин ты применил.',
      'Пересчитай подстановку данных в эту формулу.',
      'Проверь единицы измерения величин.',
    ],
    химия: [
      'Выпиши формулы веществ из условия задачи.',
      'Посчитай число атомов каждого элемента с двух сторон.',
      'Проверь коэффициенты, не меняя формулы веществ.',
      'Пересчитай коэффициенты ещё раз по атомам.',
    ],
    информатика: [
      'Запиши условие, при котором алгоритм должен завершиться.',
      'Проследи, как меняется переменная по шагам.',
      'Сверь порядок действий с условием задачи.',
      'Проверь, что цикл завершится и не зациклится.',
    ],
  },
  kk: {
    математика: [
      'Есептің шартын қайта оқып, берілгендерді жазыңыз.',
      'Өз шешіміңіздегі нәтиже өзгерген қадамды табыңыз.',
      'Сол қадамды қайта есептеп, аралық нәтижені тексеріңіз.',
      'Нәтижені бастапқы теңдеуге қойып тексеріңіз.',
    ],
    физика: [
      'Есеп шартын қайта оқып, белгілі шамаларды жазыңыз.',
      'Қандай шамалар байланысының формуласын қолданғаныңызды тексеріңіз.',
      'Деректерді формулаға қойып, есептеуді қайта орындаңыз.',
      'Шамалардың өлшем бірліктерін тексеріңіз.',
    ],
    химия: [
      'Есептегі заттардың формулаларын жазып алыңыз.',
      'Әр элементтің атомдарын екі жақта санаңыз.',
      'Формулаларды өзгертпей, коэффициенттерді тексеріңіз.',
      'Әр элементтің атомдарын тағы бір рет санаңыз.',
    ],
    информатика: [
      'Алгоритм қашан аяқталу керегін жазып алыңыз.',
      'Айнымалының әр қадамда қалай өзгеретінін бақылаңыз.',
      'Әрекеттер ретін есеп шартымен салыстырыңыз.',
      'Цикл аяқталатынын, шексіз айналмайтынын тексеріңіз.',
    ],
  },
}

function fallbackQuestion(language, previousQuestion) {
  const pool = FALLBACK_QUESTIONS[language] || FALLBACK_QUESTIONS.ru
  const candidates = pool.filter((question) => !repeatsQuestion(question, previousQuestion))
  const list = candidates.length ? candidates : pool
  return list[Math.floor(Math.random() * list.length)]
}

// Запасной вариант: подсказка без готового ответа и с учётом предмета.
export function safeFallback(language, subject, previousQuestion, studentIsCorrect = false) {
  const bySubject = FALLBACK_STEPS[language] || FALLBACK_STEPS.ru

  if (studentIsCorrect) {
    return {
      diagnosis: language === 'kk' ? 'Жауабың дұрыс.' : 'Ответ верный.',
      steps: language === 'kk'
        ? [
            'Қолданған ережеңді өз сөзіңмен айтып бер.',
            'Дәл осы тәсіл ұқсас есепте де жұмыс істей ме, соны тексер.',
            'Ұқсас есеп ойлап тауып, дәл сол тәсілмен шығарыңыз.',
            'Шешімді досыңызға өз сөзіңізбен түсіндіріңіз.',
          ]
        : [
            'Проговори своими словами правило, которое ты применил.',
            'Проверь, сработает ли тот же способ на похожей задаче.',
            'Придумай похожую задачу и реши её тем же способом.',
            'Объясни решение другу своими словами.',
          ],
      checkQuestion: fallbackQuestion(language, previousQuestion),
    }
  }

  return {
    diagnosis: language === 'kk'
      ? 'Қатеңізді дәл анықтау үшін шешімнің бір қадамын қайта тексеру керек.'
      : 'Чтобы найти ошибку, нужно перепроверить один из шагов решения.',
    steps: bySubject[subject] || bySubject.математика,
    checkQuestion: fallbackQuestion(language, previousQuestion),
  }
}

const EXTRA_STEPS = {
  ru: [
    'Проверь результат подстановкой в условие задачи.',
    'Сверь единицы измерения с условием задачи.',
  ],
  kk: [
    'Нәтижені есеп шартына қойып тексеріңіз.',
    'Өлшем бірліктерін есеп шартымен салыстырыңыз.',
  ],
}

// Гарантирует ровно 4 шага: модельные — первые, добивка из предметного
// fallback и общих проверочных шагов (без чисел, чтобы не было утечек).
export function ensureFourSteps(answer, language, subject, studentIsCorrect = false) {
  const pool = [
    ...(answer.steps || []),
    ...safeFallback(language, subject, '', studentIsCorrect).steps,
    ...(EXTRA_STEPS[language] || EXTRA_STEPS.ru),
  ]
  const seen = new Set()
  const steps = []
  for (const step of pool) {
    const key = normalize(step)
    if (key && !seen.has(key)) {
      seen.add(key)
      steps.push(step)
    }
    if (steps.length === 4) break
  }
  return { ...answer, steps }
}

// Прогрев: грузим модель в память при старте сервера, чтобы первый ответ был быстрым.
export async function warmup() {
  try {
    await fetch(`${ollamaHost()}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel(),
        stream: false,
        think: false,
        keep_alive: '30m',
        options: { num_predict: 1, num_ctx: 64 },
        messages: [{ role: 'user', content: 'ok' }],
      }),
    })
  } catch {
    // Ollama может быть ещё не запущена — пользователь увидит понятную ошибку в интерфейсе.
  }
}

async function requestCompletion(messages) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), requestTimeoutMs())

  try {
    const response = await fetch(`${ollamaHost()}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: ollamaModel(),
        stream: false,
        format: 'json',
        // Qwen3.5 думает по умолчанию: без этого ответ не помещается в лимит токенов.
        think: false,
        keep_alive: '30m',
        options: {
          temperature: 0.2,
          num_predict: 240,
          num_ctx: 1024,
          num_threads: 4,
        },
        messages,
      }),
    })

    if (!response.ok) {
      const details = await response.text().catch(() => '')
      const error = new Error(details || `Ollama responds with ${response.status}`)
      error.status = response.status === 404 ? 404 : 502
      error.details = details.slice(0, 200)
      throw error
    }

    let data
    try {
      data = await response.json()
    } catch {
      const error = new Error('Модель вернула некорректный ответ')
      error.status = 502
      throw error
    }
    return text(data?.message?.content)
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('Модель не ответила вовремя')
      timeoutError.status = 504
      throw timeoutError
    }
    if (error.status) throw error

    const networkError = new Error('Локальная модель недоступна')
    networkError.status = 503
    throw networkError
  } finally {
    clearTimeout(timer)
  }
}

async function readBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object') return req.body
    try {
      return JSON.parse(req.body)
    } catch {
      return {}
    }
  }

  return new Promise((resolve, reject) => {
    let data = ''
    req.setEncoding('utf8')
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 100000) req.destroy(new Error('Body too large'))
    })
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {})
      } catch {
        resolve({})
      }
    })
    req.on('error', reject)
  })
}

function send(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

// Vercel Function: export default async function handler(req, res)
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { error: 'METHOD_NOT_ALLOWED', message: 'Нужен POST-запрос.' })
  }

  let body
  try {
    body = await readBody(req)
  } catch {
    return send(res, 400, { error: 'BAD_REQUEST', message: 'Не удалось прочитать запрос.' })
  }

  const task = text(body.task)
  const studentAnswer = text(body.studentAnswer ?? body.student_answer)
  const correctAnswer = text(body.correctAnswer ?? body.correct_answer)
  const language = body.language === 'kk' ? 'kk' : 'ru'
  const subject = mapSubject(body.subject)
  const previousQuestion = text(body.previousQuestion ?? body.previous_question)
  // Официальный /tutor всегда приходит с correct_answer из закрытого CSV.
  // Демо-форма дизайнера поле убрала: там correctAnswer необязателен и
  // приходит только скрыто из примеров. Флаг _official ставит api/tutor.js.
  const official =
    body._official === true || 'student_answer' in body || 'correct_answer' in body
  // Демо-форма принимает «x = 4»: сравниваем часть после «=», официальный
  // формат датасета (голое значение) этим не затрагивается.
  const studentForCheck = studentAnswer.includes('=')
    ? studentAnswer.split('=').pop().trim()
    : studentAnswer
  const studentIsCorrect =
    correctAnswer !== '' && isSameAnswer(studentForCheck, correctAnswer)

  if (!task || !studentAnswer || (official && !correctAnswer)) {
    return send(res, 400, {
      error: 'VALIDATION',
      message: official
        ? 'Заполни задачу, ответ ученика и проверенный ответ.'
        : 'Заполни задачу и ответ ученика.',
    })
  }

  const messages = [
    { role: 'system', content: systemPrompt(language, pickQuestions(language), subject) },
    {
      role: 'user',
      content: [
        `Предмет: ${subject}`,
        `Язык ответа: ${language === 'kk' ? 'казахский' : 'русский'}`,
        `Задача: ${task}`,
        `Ответ ученика: ${studentAnswer}`,
        ...(correctAnswer
          ? [`Правильный ответ (только для твоего анализа, не включай его в ответ): ${correctAnswer}`]
          : []),
        ...(studentIsCorrect
          ? [
              language === 'kk'
                ? 'Оқушының жауабы дұрыс. Қысқаша растап, бекітетін сұрақ қой.'
                : 'Ответ ученика верный. Кратко подтверди это и задай закрепляющий вопрос, не называя новый результат.',
            ]
          : []),
        ...(previousQuestion
          ? [
              language === 'kk'
                ? `Алдыңғы тексеру сұрағы (қайталамаңыз): ${previousQuestion}`
                : `Предыдущий проверочный вопрос (не повторяй его): ${previousQuestion}`,
            ]
          : []),
      ].join('\n'),
    },
  ]

  const allowedSources = `${task} ${studentAnswer}`
  const isValid = (candidate) => {
    if (!candidate) return false
    if (!studentIsCorrect && candidate.leaked) return false
    if (repeatsQuestion(candidate.checkQuestion, previousQuestion)) return false
    const fields = [candidate.diagnosis, ...candidate.steps, candidate.checkQuestion]
    if (looksRussian(fields, language)) return false
    if (!studentIsCorrect && hasUnexpectedNumbers(fields, allowedSources)) return false
    return true
  }

  const startedAt = Date.now()
  let attempts = 0
  let usedFallback = false

  try {
    const first = await requestCompletion(messages)
    attempts += 1
    let candidate = buildAnswer(first, correctAnswer, task)
    let answer = isValid(candidate) ? candidate : null

    if (!answer) {
      try {
        const second = await requestCompletion([
          ...messages,
          { role: 'user', content: reminder(language) },
        ])
        attempts += 1
        const retry = buildAnswer(second, correctAnswer, task)

        if (isValid(retry)) {
          answer = retry
        } else if (retry) {
          const redacted = {
            diagnosis: redactAnswer(retry.diagnosis, correctAnswer, allowedSources),
            steps: retry.steps.map((step) => redactAnswer(step, correctAnswer, allowedSources)),
            checkQuestion: redactAnswer(retry.checkQuestion, correctAnswer, allowedSources),
          }
          if (isValid(redacted)) answer = redacted
        }
      } catch {
        // Оставляем запасной вариант, если повторный вызов не удался.
      }
    }

    if (!answer) {
      answer = safeFallback(language, subject, previousQuestion, studentIsCorrect)
      usedFallback = true
    }

    answer = ensureFourSteps(answer, language, subject, studentIsCorrect)

    console.log(
      '[ask]',
      JSON.stringify({
        ms: Date.now() - startedAt,
        attempts,
        fallback: usedFallback,
        language,
        subject,
      }),
    )

    return send(res, 200, {
      diagnosis: answer.diagnosis,
      hint_steps: answer.steps,
      check_question: answer.checkQuestion,
    })
  } catch (error) {
    const status = error.status || 502
    console.log(
      '[ask]',
      JSON.stringify({ ms: Date.now() - startedAt, attempts, error: status, language, subject }),
    )
    let message

    if (status === 404) {
      message = `Модель ${ollamaModel()} не найдена. Выполни: ollama pull ${ollamaModel()}`
    } else if (status === 503) {
      message = 'Локальная модель недоступна. Запусти Ollama: ollama serve'
    } else if (status === 504) {
      message = 'Модель не ответила вовремя. Попробуй ещё раз.'
    } else {
      message = 'Не удалось получить ответ от модели.'
    }

    return send(res, status, {
      error: 'MODEL_UNAVAILABLE',
      message,
      ...(error.details ? { details: error.details } : {}),
    })
  }
}
