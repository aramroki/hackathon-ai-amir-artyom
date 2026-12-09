import { useState } from 'react'

const STEPS = [
  ['01', 'Ученик вводит задачу, свой ответ и проверенный ответ.'],
  ['02', 'Модель определяет тип ошибки и формулирует диагноз.'],
  ['03', 'Вместо решения даются 2–4 направляющих шага.'],
  ['04', 'Проверочный вопрос помогает ученику проверить себя.'],
]

const FAQ = [
  {
    question: 'Почему репетитор не называет ответ?',
    answer:
      'Так ученик тренирует рассуждение, а не списывает готовый результат. Перед показом ответ проверяется: если в нём есть правильное число или число, которого не было в условии, подсказка отклоняется.',
  },
  {
    question: 'Работает ли это без интернета?',
    answer:
      'Да. Модель Qwen3.5-0.8B запускается локально через Ollama, данные никуда не отправляются. Подходит для школ, сёл и закрытых сетей.',
  },
  {
    question: 'Какие языки поддерживаются?',
    answer:
      'Русский и казахский. Язык ответа задаётся в форме и важнее языка самой задачи.',
  },
  {
    question: 'Какие предметы есть?',
    answer:
      'Математика, физика, химия и информатика. Для каждого предмета есть свои примеры и запасные подсказки.',
  },
]

export default function About() {
  const [open, setOpen] = useState(null)

  return (
    <>
      <header className="mb-5">
        <h1 className="text-[26px] font-bold leading-tight text-ink">О проекте</h1>
        <p className="mt-1.5 text-sm leading-snug text-muted">
          ИИ-репетитор, который помогает понять ошибку, а не даёт готовый ответ.
        </p>
      </header>

      <section className="mb-4 rounded-2xl border border-edge bg-surface p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent">
          Как это работает
        </h2>
        <ol className="space-y-3">
          {STEPS.map(([number, text]) => (
            <li key={number} className="flex gap-3">
              <span className="text-xs font-bold text-accent">{number}</span>
              <span className="text-sm leading-relaxed text-ink">{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-4 rounded-2xl border border-edge bg-surface p-4">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">
          Принципы
        </h2>
        <p className="text-sm leading-relaxed text-ink">
          Локальная модель, приватность данных, казахский наравне с русским и короткие
          подсказки по шагам.
        </p>
      </section>

      <section className="rounded-2xl border border-edge bg-surface p-4">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">
          Частые вопросы
        </h2>
        <div className="divide-y divide-edge">
          {FAQ.map((item, index) => {
            const expanded = open === index
            return (
              <div key={item.question} className="py-2">
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : index)}
                  className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-ink"
                >
                  {item.question}
                  <span className={`text-accent transition ${expanded ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                {expanded && (
                  <p className="mt-2 text-xs leading-relaxed text-muted">{item.answer}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
