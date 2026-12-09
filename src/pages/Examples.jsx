import { useState } from 'react'
import { EXAMPLES, SUBJECTS } from '../data/examples.js'

const SUBJECT_STYLE = {
  математика: { bg: 'bg-pastel-mint', emoji: '🧮' },
  физика: { bg: 'bg-pastel-sky', emoji: '⚡' },
  химия: { bg: 'bg-pastel-peach', emoji: '🧪' },
  информатика: { bg: 'bg-pastel-lilac', emoji: '💻' },
}

export default function Examples({ onOpen }) {
  const [subject, setSubject] = useState('все')

  const visible = subject === 'все' ? EXAMPLES : EXAMPLES.filter((item) => item.subject === subject)

  return (
    <>
      <header className="mb-5">
        <h1 className="text-display">Примеры задач</h1>
        <p className="mt-1.5 text-sm leading-snug text-muted">
          Возьми готовый пример и открой его в репетиторе.
        </p>
      </header>

      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {['все', ...SUBJECTS].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSubject(item)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition ${
              subject === item
                ? 'border-accent bg-accentSoft text-accent'
                : 'border-edge bg-surface text-muted'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((example) => {
          const style = SUBJECT_STYLE[example.subject] || SUBJECT_STYLE.математика
          return (
            <article
              key={example.id}
              className={`${style.bg} animate-rise rounded-card p-5 shadow-card`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-surface/70 px-2.5 py-1 text-[11px] font-semibold text-accent">
                  {style.emoji} {example.subject}
                </span>
                <span className="text-[11px] text-muted">
                  {example.language === 'kk' ? 'Қазақ тілі' : 'Русский'}
                </span>
              </div>

              <p className="text-sm font-medium leading-snug text-ink">{example.task}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Ответ ученика: <span className="text-ink">{example.studentAnswer}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Эталон для проверки: <span className="text-ink">{example.correctAnswer}</span>
              </p>

              <button
                type="button"
                onClick={() => onOpen(example)}
                className="mt-3 w-full rounded-full bg-surface py-2.5 text-xs font-bold text-accent shadow-soft transition active:scale-[0.98]"
              >
                Открыть в репетиторе
              </button>
            </article>
          )
        })}
      </div>
    </>
  )
}
