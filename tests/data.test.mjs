import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EXAMPLES, SUBJECTS } from '../src/data/examples.js'

test('примеры: у каждого обязательные поля и допустимые предмет/язык', () => {
  assert.ok(EXAMPLES.length >= 8)
  const ids = new Set()

  for (const example of EXAMPLES) {
    assert.ok(!ids.has(example.id), `дублирующийся id: ${example.id}`)
    ids.add(example.id)

    for (const field of ['subject', 'language', 'task', 'studentAnswer', 'correctAnswer']) {
      assert.ok(typeof example[field] === 'string' && example[field].length > 0, `${example.id}: ${field}`)
    }
    assert.ok(SUBJECTS.includes(example.subject), `${example.id}: неизвестный предмет`)
    assert.ok(['ru', 'kk'].includes(example.language), `${example.id}: неизвестный язык`)
  }
})

test('примеры: есть хотя бы один пример каждого предмета и языка', () => {
  for (const subject of SUBJECTS) {
    assert.ok(EXAMPLES.some((item) => item.subject === subject), `нет примера: ${subject}`)
  }
  assert.ok(EXAMPLES.some((item) => item.language === 'ru'))
  assert.ok(EXAMPLES.some((item) => item.language === 'kk'))
})
