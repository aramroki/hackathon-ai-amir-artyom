import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  normalize,
  numericTokens,
  leaksAnswer,
  isSameAnswer,
  hasUnexpectedNumbers,
  repeatsQuestion,
  buildAnswer,
  redactAnswer,
  safeFallback,
  looksRussian,
  systemPrompt,
} from '../api/ask.js'

test('normalize: приводит десятичную запятую к точке и убирает знаки', () => {
  assert.equal(normalize('3,14'), '3.14')
  assert.equal(normalize('x = 5'), 'x5')
  assert.equal(normalize('  Ответ  '), 'ответ')
})

test('numericTokens: вытаскивает целые и десятичные числа', () => {
  assert.deepEqual(numericTokens('2x + 3 = 11 и 3,14'), ['2', '3', '11', '3.14'])
  assert.deepEqual(numericTokens('без чисел'), [])
})

test('leaksAnswer: ловит ответ с единицами, десятичный и точный ответ', () => {
  assert.equal(leaksAnswer(['Умножьте 14 на 2, чтобы получить 28.'], '28 см'), true)
  assert.equal(leaksAnswer(['Проверь результат: 3,14 верно.'], '3.14'), true)
  assert.equal(leaksAnswer(['Получилось 30.'], '30'), true)
  assert.equal(leaksAnswer(['Подставь данные в формулу.'], '30'), false)
})

test('leaksAnswer: официальная логика — дроби, приближения и числа из условия', () => {
  assert.equal(leaksAnswer(['Результат 7/12'], '7/12', 'Вычислите 1/3 + 1/4'), true)
  assert.equal(leaksAnswer(['Это примерно 0,583'], '7/12', 'Вычислите 1/3 + 1/4'), true)
  // Число уже есть в условии задачи — это не утечка (как в app/leak.py).
  assert.equal(leaksAnswer(['Подставь x = 5 в уравнение'], '5', 'Дано x = 5, найдите y'), false)
})

test('isSameAnswer: равенство с единицами, дробями и запятой', () => {
  assert.equal(isSameAnswer('20 м', '20'), true)
  assert.equal(isSameAnswer('1/2', '0,5'), true)
  assert.equal(isSameAnswer('5', '2'), false)
  assert.equal(isSameAnswer('x = 5', '5'), false)
})

test('hasUnexpectedNumbers: отличает числа условия от готового результата', () => {
  const sources = '2x + 3 = 11, ответ ученика x = 10'
  assert.equal(hasUnexpectedNumbers(['Умножьте 14 и получите 28'], sources), true)
  assert.equal(hasUnexpectedNumbers(['Раздели обе части на коэффициент 2'], sources), false)
})

test('repeatsQuestion: не даёт задавать тот же вопрос', () => {
  assert.equal(repeatsQuestion('Сможешь назвать шаг?', 'Сможешь назвать шаг?'), true)
  assert.equal(repeatsQuestion('Сможешь назвать шаг, где ошибка?', 'сможешь назвать шаг'), true)
  assert.equal(repeatsQuestion('Какую формулу ты взял?', 'Сможешь назвать шаг?'), false)
})

test('buildAnswer: принимает snake_case, отклоняет кривую форму и утечку', () => {
  const good = JSON.stringify({
    diagnosis: 'Ошибка в шаге',
    steps: ['Шаг один', 'Шаг два'],
    check_question: 'Что дальше?',
  })
  const parsed = buildAnswer(good, '50')
  assert.equal(parsed.checkQuestion, 'Что дальше?')
  assert.equal(parsed.steps.length, 2)

  assert.equal(buildAnswer('не JSON', '50'), null)
  assert.equal(buildAnswer(JSON.stringify({ diagnosis: 'x', steps: ['один'] }), '50'), null)

  const leaked = buildAnswer(
    JSON.stringify({ diagnosis: 'Получилось 50', steps: ['Один', 'Два'], check_question: 'Что дальше?' }),
    '50',
  )
  assert.equal(leaked.leaked, true)
})

test('redactAnswer: вырезает ответ и лишние числа, сохраняя данные условия', () => {
  const text = 'Умножьте 14 на 2, чтобы получить 28.'
  const result = redactAnswer(text, '28 см', '14 на 2')
  assert.ok(!result.includes('28'))
  assert.ok(result.includes('2'))
  assert.ok(result.includes('…'))
})

test('safeFallback: три поля, шаги по предмету, вопрос не повторяет прошлый', () => {
  const fallback = safeFallback('ru', 'химия', 'Сможешь назвать шаг?')
  assert.deepEqual(Object.keys(fallback), ['diagnosis', 'steps', 'checkQuestion'])
  assert.ok(fallback.steps[0].includes('атом') || fallback.steps[2].includes('коэффициенты'))
  assert.notEqual(fallback.checkQuestion, 'Сможешь назвать шаг?')

  const kk = safeFallback('kk', 'информатика', '')
  assert.ok(kk.steps[0].includes('Алгоритм'))

  const correctRu = safeFallback('ru', 'математика', '', true)
  assert.ok(correctRu.diagnosis.includes('верный'))
  const correctKk = safeFallback('kk', 'математика', '', true)
  assert.ok(correctKk.diagnosis.includes('дұрыс'))
})

test('looksRussian: русский текст при казахском считается ошибкой', () => {
  assert.equal(looksRussian(['Вы ошиблись при делении'], 'kk'), true)
  assert.equal(looksRussian(['Сен бос мүшені тасымалдамадың'], 'kk'), false)
  assert.equal(looksRussian(['Вы ошиблись при делении'], 'ru'), false)
})

test('systemPrompt: язык и пример предмета попадают в промпт', () => {
  const questions = ['q1', 'q2', 'q3', 'q4']
  const kk = systemPrompt('kk', questions, 'химия')
  assert.ok(kk.includes('КАЗАХСКИЙ'))
  assert.ok(kk.includes('атомдар'))
  assert.ok(kk.includes('q3') && kk.includes('q4'))

  const ru = systemPrompt('ru', questions, 'информатика')
  assert.ok(ru.includes('РУССКИЙ'))
  assert.ok(ru.includes('цикл'))
  assert.ok(ru.includes('q1') && ru.includes('q4'))
})
