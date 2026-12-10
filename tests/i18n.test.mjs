import { test } from 'node:test'
import assert from 'node:assert/strict'
import { UI_TEXT, uiText, subjectLabel } from '../src/lib/i18n.js'

function keyPaths(object, prefix = '') {
  const paths = []
  for (const [key, value] of Object.entries(object)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      paths.push(...keyPaths(value, path))
    } else {
      paths.push(path)
    }
  }
  return paths.sort()
}

test('i18n: ключи ru и kk полностью совпадают', () => {
  assert.deepEqual(keyPaths(UI_TEXT.ru), keyPaths(UI_TEXT.kk))
})

test('i18n: казахские переводы не пустые и отличаются где должны', () => {
  assert.equal(uiText('kk').tabs.examples, 'Мысалдар')
  assert.equal(uiText('kk').tabs.history, 'Тарих')
  assert.notEqual(uiText('kk').tutor.ask, uiText('ru').tutor.ask)
  assert.equal(uiText('ru').tutor.placeholders.математика.includes('уравнение'), true)
})

test('subjectLabel: переводит подпись, значение-ключ не меняет', () => {
  assert.equal(subjectLabel('kk', 'физика'), 'Физика')
  assert.equal(subjectLabel('ru', 'физика'), 'Физика')
  assert.equal(subjectLabel('kk', 'неизвестно'), 'неизвестно')
})
