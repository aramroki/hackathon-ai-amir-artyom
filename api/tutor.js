// Официальный контракт хакатона: POST /tutor с полями строки CSV.
// Переиспользует основную логику /api/ask, чтобы не дублировать промпт и проверки.
import handler from './ask.js'

export default async function tutor(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.statusCode = 405
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED', message: 'Нужен POST-запрос.' }))
    return
  }

  // Реальный HTTP-запрос приходит потоком без готового req.body:
  // тогда просто отдаём исходный запрос в ask.js — он сам прочитает тело
  // и поддерживает snake_case поля (correct_answer, student_answer).
  if (req.body === undefined || req.body === null) {
    return handler(req, res)
  }

  let raw = req.body
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      raw = {}
    }
  }
  if (!raw || typeof raw !== 'object') raw = {}

  const mapped = {
    _official: true,
    task: raw.task,
    studentAnswer: raw.student_answer ?? raw.studentAnswer,
    correctAnswer: raw.correct_answer ?? raw.correctAnswer,
    subject: raw.subject,
    language: raw.language,
    previousQuestion: raw.previous_question ?? raw.previousQuestion,
  }

  return handler({ method: 'POST', body: mapped }, res)
}
