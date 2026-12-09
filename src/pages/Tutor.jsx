const SUBJECTS = ['математика', 'физика', 'химия', 'информатика']
const LANGUAGES = [
  { value: 'ru', label: 'Русский' },
  { value: 'kk', label: 'Қазақ тілі' },
]

const fieldClass =
  'w-full rounded-xl border border-edge bg-field px-3.5 py-2.5 text-sm text-ink ' +
  'outline-none transition placeholder:text-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/30'
const labelClass = 'mb-1.5 block text-xs font-medium text-muted'

function Spinner() {
  return (
    <span className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white/30 border-t-white" />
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
      <header className="mb-5">
        <h1 className="text-[26px] font-bold leading-tight text-ink">
          ИИ-репетитор, который не говорит ответ
        </h1>
        <p className="mt-1.5 text-sm leading-snug text-muted">
          Разберём ошибку, подскажем шаги и зададим вопрос. Ответ ты найдёшь сам.
        </p>
      </header>

      <form onSubmit={submit} className="rounded-2xl border border-edge bg-surface p-4">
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

        <button
          type="submit"
          disabled={loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Spinner /> Думает… до 10 секунд
            </>
          ) : (
            'Спросить'
          )}
        </button>

        {loading && (
          <div role="status" className="mt-3 flex items-center gap-2 text-xs text-muted">
            <Spinner /> Ищу ошибку и готовлю подсказку…
          </div>
        )}
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm leading-snug text-danger"
        >
          {error}
        </div>
      )}

      {answer && (
        <section className="mt-4 space-y-3 rounded-2xl border border-edge bg-surface p-4">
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

          <div className="rounded-xl bg-accentSoft p-3">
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
