function formatDate(timestamp) {
  try {
    return new Date(timestamp).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export default function History({ history, onRestore, onRemove, onClear, onGo }) {
  return (
    <>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-display">История</h1>
          <p className="mt-1.5 text-sm leading-snug text-muted">
            Последние 5 подсказок на этом устройстве.
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="mt-1 shrink-0 text-xs text-danger underline underline-offset-2"
          >
            Очистить
          </button>
        )}
      </header>

      {history.length === 0 ? (
        <div className="rounded-card bg-surface shadow-card p-6 text-center">
          <p className="text-sm text-muted">Здесь пока пусто.</p>
          <button
            type="button"
            onClick={onGo}
            className="mt-3 rounded-full bg-brand px-5 py-2.5 text-caption font-bold text-white shadow-brand transition active:scale-[0.98]"
          >
            Задать вопрос
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <article key={item.id} className="rounded-card bg-surface shadow-card p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-accentSoft px-2.5 py-1 text-[11px] font-semibold text-accent">
                  {item.subject}
                </span>
                <span className="text-[11px] text-muted">{formatDate(item.id)}</span>
              </div>

              <p className="line-clamp-2 text-sm leading-snug text-ink">{item.task}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Вопрос: <span className="text-ink">{item.answer?.checkQuestion}</span>
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => onRestore(item)}
                  className="flex-1 rounded-xl bg-accentSoft py-2 text-xs font-semibold text-accent"
                >
                  Повторить
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="rounded-xl border border-edge px-3 py-2 text-xs text-muted"
                >
                  Удалить
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
