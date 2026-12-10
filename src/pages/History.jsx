import { ClockIcon, HistoryIcon, RefreshIcon, SubjectIcon, TrashIcon } from '../components/icons.jsx'
import { subjectLabel, uiText } from '../lib/i18n.js'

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

export default function History({ history, onRestore, onRemove, onClear, onGo, lang = 'ru' }) {
  const t = uiText(lang).history
  return (
    <>
      <header className="mb-5 flex animate-rise items-start justify-between gap-3 lg:mb-7">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-dark">{t.eyebrow}</p>
          <h1 className="mt-1.5 text-display tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{t.title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted lg:text-base">{t.subtitle}</p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-danger/20 bg-danger-soft px-3 py-2 text-xs font-bold leading-none text-danger transition hover:bg-white active:scale-[0.97]"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            {t.clear}
          </button>
        )}
      </header>

      {history.length === 0 ? (
        <div className="card animate-rise mx-auto max-w-md p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-field text-muted ring-1 ring-edge">
            <HistoryIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-base font-extrabold text-ink">{t.emptyTitle}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.emptyText}</p>
          <button
            type="button"
            onClick={onGo}
            className="mt-5 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-dark px-6 py-3 text-sm font-bold text-white shadow-brand transition active:scale-[0.98]"
          >
            {t.ask}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {history.map((item) => (
            <article
              key={item.id}
              className="flex animate-rise flex-col rounded-card border border-edge bg-surface p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-pop sm:p-5"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="chip bg-accentSoft text-brand-deep ring-1 ring-brand/10">
                  <SubjectIcon subject={item.subject} className="h-3.5 w-3.5" />
                  <span className="capitalize">{subjectLabel(lang, item.subject)}</span>
                </span>
                <time className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-inkFaint">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {formatDate(item.id)}
                </time>
              </div>

              <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{item.task}</p>
              {item.answer?.checkQuestion && (
                <p className="mt-3 rounded-2xl bg-brand-tint p-3 text-xs leading-relaxed text-muted">
                  <span className="font-bold text-brand-deep">{t.questionLabel}</span>
                  {item.answer.checkQuestion}
                </p>
              )}

              <div className="mt-auto flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => onRestore(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accentSoft py-2.5 text-xs font-extrabold leading-none text-brand-deep ring-1 ring-brand/10 transition hover:bg-brand hover:text-white active:scale-[0.98]"
                >
                  <RefreshIcon className="h-3.5 w-3.5" />
                  {t.repeat}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={t.removeAria}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-edge px-3.5 py-2.5 text-xs font-bold leading-none text-muted transition hover:border-danger/30 hover:text-danger active:scale-[0.98]"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  {t.remove}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
