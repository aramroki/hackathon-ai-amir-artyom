const SUBJECTS = ['математика', 'физика', 'химия', 'информатика']
const LANGUAGES = [
  { value: 'ru', label: 'Русский' },
  { value: 'kk', label: 'Қазақ тілі' },
]

const fieldClass =
  'w-full rounded-field border-2 border-transparent bg-field px-4 py-3 text-body text-ink ' +
  'outline-none transition placeholder:text-inkFaint focus:border-brand focus:bg-surface'
const labelClass = 'mb-2 block text-caption font-semibold text-muted'

function Spinner() {
  return (
    <span className="inline-block h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  )
}

function Loader() {
  return (
    <div className="card animate-rise mt-4" role="status" aria-live="polite">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 animate-dot rounded-full bg-brand"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        <span className="text-caption font-semibold text-muted">
          Репетитор думает…
        </span>
      </div>
      <div className="space-y-2.5">
        {['w-full', 'w-11/12', 'w-2/3'].map((w, i) => (
          <div
            key={i}
            className={`h-3.5 ${w} animate-shimmer rounded-full bg-gradient-to-r from-brand-soft via-brand-tint to-brand-soft bg-[length:200%_100%]`}
          />
        ))}
      </div>
    </div>
  )
}

export default function Tutor({
  form,
  change,
  submit,
  loading,
  error,
  answer,
  reset,
}) {
  return (
    <>
      <section className="relative mb-6 animate-rise overflow-hidden rounded-card bg-pastel-mint p-6">
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-brand/15" />
        <div className="absolute -bottom-8 right-8 h-20 w-20 rounded-full bg-white/50" />
        <p className="mb-1 text-caption font-semibold text-brand-dark">
          Привет! 👋
        </p>
        <h1 className="relative text-display">
          Разберёмся
          <br />
          вместе
        </h1>
        <p className="relative mt-3 text-body text-muted">
          Задай вопрос — я не дам готовый ответ, зато помогу дойти до него
          самому.
        </p>
      </section>

      <form onSubmit={submit} className="card animate-rise" style={{ animationDelay: '0.05s' }}>
        <div>
          <label className={labelClass} htmlFor="task">
            Задача
          </label>
          <textarea
            id="task"
            name="task"
            rows="3"
            required
            value={form.task}
            onChange={change}
            placeholder="Например: реши уравнение 2x + 3 = 11"
            className={`${fieldClass} resize-none`}
          />
        </div>

        <div className="mt-3">
          <label className={labelClass} htmlFor="studentAnswer">
            Ответ ученика
          </label>
          <input
            id="studentAnswer"
            name="studentAnswer"
            type="text"
            required
            value={form.studentAnswer}
            onChange={change}
            placeholder="Что получилось у ученика"
            className={fieldClass}
          />
        </div>

        <div className="mt-3">
          <label className={labelClass} htmlFor="correctAnswer">
            Проверенный ответ
          </label>
          <input
            id="correctAnswer"
            name="correctAnswer"
            type="text"
            required
            value={form.correctAnswer}
            onChange={change}
            placeholder="Используется только для диагноза"
            className={fieldClass}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelClass} htmlFor="subject">
              Предмет
            </label>
            <select
              id="subject"
              name="subject"
              value={form.subject}
              onChange={change}
              className={fieldClass}
            >
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="language">
              Язык
            </label>
            <select
              id="language"
              name="language"
              value={form.language}
              onChange={change}
              className={fieldClass}
            >
              {LANGUAGES.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary mt-4">
          {loading ? (
            <>
              <Spinner /> Думаю…
            </>
          ) : (
            'Спросить'
          )}
        </button>
      </form>

      {loading && <Loader />}

      {error && (
        <div
          role="alert"
          className="card animate-rise mt-4 border border-danger/20 bg-danger-soft"
        >
          <div className="mb-2 flex items-center gap-3">
            <span className="text-2xl">😔</span>
            <h2 className="text-title">Сервис недоступен</h2>
          </div>
          <p className="text-sm leading-snug text-muted">{error}</p>
        </div>
      )}

      {answer && (
        <section className="card animate-rise mt-4 space-y-4 bg-brand-tint">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ok">
            <span className="inline-block h-2 w-2 rounded-full bg-ok" />
            Подсказка готова
          </div>

          <div>
            <h2 className="mb-1 text-xs font-semibold text-accent">Диагноз ошибки</h2>
            <p className="text-sm leading-relaxed text-ink">{answer.diagnosis}</p>
          </div>

          <div>
            <h2 className="mb-1.5 text-xs font-semibold text-accent">Шаги к решению</h2>
            <ol className="space-y-1.5">
              {answer.steps.map((step, index) => (
                <li key={index} className="flex gap-2 text-sm leading-relaxed text-ink">
                  <span className="font-semibold text-muted">{index + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-field bg-accentSoft p-4">
            <h2 className="mb-1 text-xs font-semibold text-accent">Проверочный вопрос</h2>
            <p className="text-sm leading-relaxed text-ink">{answer.checkQuestion}</p>
          </div>

          <button
            type="button"
            onClick={reset}
            className="pt-1 text-xs text-muted underline underline-offset-2"
          >
            Начать заново
          </button>
        </section>
      )}
    </>
  )
}
