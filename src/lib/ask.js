// Приводит ответы /api/ask и официального /tutor к одному виду для интерфейса.
function normalizeAnswer(data) {
  return {
    diagnosis: data.diagnosis || '',
    steps: data.hint_steps ?? data.steps ?? [],
    checkQuestion: data.checkQuestion ?? data.check_question ?? '',
  }
}

// В Tauri запрос идёт в Rust-команду, в браузере — в локальный HTTP-сервис.
export async function ask(payload) {
  if (typeof window !== 'undefined' && window.__TAURI_INTERNALS__) {
    const { invoke } = await import('@tauri-apps/api/core')
    return normalizeAnswer(await invoke('ask', { payload }))
  }

  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Сервис недоступен. Попробуй ещё раз.')
  }
  return normalizeAnswer(data)
}
