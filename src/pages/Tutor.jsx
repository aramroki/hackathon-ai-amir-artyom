import {
  AlertIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  GlobeIcon,
  GradCapIcon,
  HelpIcon,
  ListIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  SubjectIcon,
  WifiOffIcon,
} from '../components/icons.jsx'
import SubjectWheel from '../components/SubjectWheel.jsx'

// Подсказки в полях под предмет с колеса: вопрос и ответ ученика не должны
// оставаться «математическими», когда выбран другой предмет.
const TASK_PLACEHOLDERS = {
  математика: 'Например: реши уравнение 2x + 3 = 11',
  физика: 'Например: машина едет 10 м/с в течение 2 с — найди путь',
  химия: 'Например: сбалансируй реакцию H2 + O2 → H2O',
  информатика: 'Например: цикл прибавляет i от 1 до 5 — чему равна сумма?',
}

const fieldClass =
  'w-full rounded-field border border-edge bg-field px-4 py-3 text-[15px] leading-relaxed text-ink shadow-[inset_0_1px_2px_rgba(16,24,40,0.04)] ' +
  'outline-none transition placeholder:text-inkFaint hover:border-brand/30 focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15'
const labelClass = 'mb-2 block text-caption font-bold text-ink'

function Spinner() {
  return (
    <span className="inline-block h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  )
}

function Loader() {
  return (
    <div className="card animate-rise" role="status" aria-live="polite">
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
        <span className="text-caption font-bold text-muted">Репетитор думает…</span>
      </div>
      <div className="space-y-2.5">
        {['w-full', 'w-11/12', 'w-2/3'].map((w, i) => (
          <div
            key={i}
            className={`h-3.5 ${w} animate-shimmer rounded-full bg-gradient-to-r from-brand-soft via-brand-tint to-brand-soft bg-[length:200%_100%]`}
          />
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-inkFaint">
        Ищем тип ошибки и собираем подсказки по шагам — готовый ответ не называем.
      </p>
    </div>
  )
}

function EmptyResult() {
  // Правая колонка на десктопе до первого вопроса: показывает формат ответа.
  const steps = [
    { title: 'Диагноз ошибки', text: 'Что пошло не так и почему' },
    { title: 'Шаги к решению', text: '2–4 направляющих шага без ответа' },
    { title: 'Проверочный вопрос', text: 'Проверка себя в конце' },
  ]
  return (
    <div className="card animate-rise hidden border-dashed bg-surface/70 lg:block">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-dark text-white shadow-brand">
        <SparklesIcon className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-title">Здесь появится подсказка</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Заполни форму слева и нажми «Спросить» — репетитор не назовёт готовый ответ, а проведёт к нему по шагам.
      </p>
      <ol className="mt-5 space-y-3">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-field text-xs font-extrabold text-brand-dark ring-1 ring-edge">
              {index + 1}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-ink">{step.title}</p>
              <p className="truncate text-xs text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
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
  const pick = (name, value) => change({ target: { name, value } })

  return (
    <>
      <section className="relative mb-5 animate-rise overflow-hidden rounded-card border border-white/60 bg-gradient-to-br from-pastel-mint via-brand-tint to-pastel-sky p-6 shadow-pop sm:p-8 lg:mb-6 lg:p-10">
        <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-brand/15" aria-hidden="true" />
        <div className="absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-white/50" aria-hidden="true" />
        <div className="absolute -right-16 top-1/3 h-56 w-56 rounded-full border-[18px] border-white/25" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-20 h-48 w-48 rounded-full border-[14px] border-brand/10" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="absolute right-6 top-6 hidden gap-1.5 sm:grid sm:grid-cols-3"
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-brand-dark/25" />
          ))}
        </div>

        {/* Мини-превью ответа справа на широких экранах */}
        <div
          aria-hidden="true"
          className="absolute right-10 top-1/2 hidden w-64 -translate-y-1/2 animate-floaty rounded-card border border-edge bg-surface p-4 shadow-pop xl:block"
        >
          <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide text-brand-dark">
            <span className="h-2 w-2 rounded-full bg-brand" />
            Пример подсказки
          </p>
          <p className="mt-2 text-sm font-semibold leading-snug text-ink">Ты сложил отдельно числители и знаменатели.</p>
          <ol className="mt-3 space-y-2">
            {['Сначала — общий знаменатель', 'Потом сложи числители'].map((text, i) => (
              <li key={text} className="flex items-center gap-2 text-xs text-muted">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-extrabold text-white">
                  {i + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </div>

        <div className="relative lg:max-w-[560px] xl:pr-24">
          <span className="chip bg-white/70 text-brand-deep ring-1 ring-white/80 backdrop-blur">
            <SparklesIcon className="h-4 w-4" />
            ИИ-репетитор · RU / KK
          </span>
          <h1 className="mt-4 text-[30px] font-extrabold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[44px]">
            Разберёмся{' '}
            <span className="relative inline-block whitespace-nowrap">
              <span className="bg-gradient-to-r from-brand to-brand-deep bg-clip-text text-transparent">вместе</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 120 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-2.5 w-full text-brand"
                fill="none"
              >
                <path d="M3 9 Q 32 2 62 8 T 117 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-body leading-relaxed text-muted">
            Разбор задач по разным предметам
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip bg-white/70 text-ink ring-1 ring-white/80">
              <ListIcon className="h-4 w-4 text-brand-dark" />
              Объясняет по шагам
            </span>
            <span className="chip bg-white/70 text-ink ring-1 ring-white/80">
              <WifiOffIcon className="h-4 w-4 text-brand-dark" />
              Без интернета
            </span>
            <span className="chip bg-white/70 text-ink ring-1 ring-white/80">
              <GlobeIcon className="h-4 w-4 text-brand-dark" />
              Русский и казахский
            </span>
          </div>
        </div>
      </section>

      <div className="items-start gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form
          onSubmit={submit}
          className="card animate-rise"
          style={{ animationDelay: '0.05s' }}
        >
          <div className="mb-5 flex items-start gap-3 rounded-field border border-brand/25 bg-brand-tint p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-dark text-white shadow-brand">
              <GradCapIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-ink">Задача ученика</h2>
              <p className="mt-0.5 text-sm leading-snug text-muted">Ответим подсказкой по шагам, а не готовым решением.</p>
            </div>
          </div>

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
              placeholder={TASK_PLACEHOLDERS[form.subject] || TASK_PLACEHOLDERS.математика}
              className={`${fieldClass} resize-none`}
            />
          </div>

          <div className="mt-4">
            <label className={labelClass} htmlFor="studentAnswer">
              Ответ ученика
            </label>
            <textarea
              id="studentAnswer"
              name="studentAnswer"
              rows="2"
              required
              value={form.studentAnswer}
              onChange={change}
              placeholder="Ваш ответ"
              className={`${fieldClass} resize-none`}
            />
          </div>

          <div className="mt-5">
            <span className={labelClass}>Предмет</span>
            <SubjectWheel value={form.subject} onChange={(value) => pick('subject', value)} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-6">
            {loading ? (
              <>
                <Spinner /> Думаю…
              </>
            ) : (
              <>
                Спросить репетитора
                <ArrowRightIcon className="h-5 w-5" />
              </>
            )}
          </button>
        </form>

        <div className={loading || answer || error ? 'mt-4 lg:mt-0' : 'lg:mt-0'}>
          {loading && <Loader />}

          {!loading && !answer && !error && <EmptyResult />}

          {!loading && !answer && error && (
            <div role="alert" className="card animate-rise border-danger/20 bg-danger-soft">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-danger shadow-soft">
                  <AlertIcon className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-ink">Сервис недоступен</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{error}</p>
                  <p className="mt-2 text-xs leading-relaxed text-inkFaint">
                    Проверь, что запущен локальный сервис и Ollama, затем попробуй ещё раз.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!loading && answer && (
            <section className="card animate-rise relative overflow-hidden bg-surface p-0" aria-live="polite">
              <div className="h-1.5 bg-gradient-to-r from-brand via-emerald-400 to-pastel-sky" aria-hidden="true" />
              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-white shadow-brand">
                    <CheckCircleIcon className="h-5 w-5" />
                  </span>
                  <h2 className="text-base font-extrabold text-ink">Подсказка готова</h2>
                  <span className="chip ml-auto bg-accentSoft text-brand-deep ring-1 ring-brand/10">
                    <SubjectIcon subject={form.subject} className="h-3.5 w-3.5" />
                    <span className="capitalize">{form.subject}</span>
                  </span>
                </div>

                <div>
                  <h3 className="mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-brand-dark">
                    <SearchIcon className="h-4 w-4" />
                    Диагноз ошибки
                  </h3>
                  <p className="rounded-field bg-brand-tint p-4 text-[15px] leading-relaxed text-ink">{answer.diagnosis}</p>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-brand-dark">
                    <ListIcon className="h-4 w-4" />
                    Шаги к решению
                  </h3>
                  <ol className="relative space-y-3.5">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 left-[13px] top-3 w-px bg-gradient-to-b from-brand/50 via-brand/20 to-transparent"
                    />
                    {answer.steps.map((step, index) => (
                      <li key={index} className="relative flex gap-3">
                        <span className="z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-[13px] font-extrabold text-white shadow-brand">
                          {index + 1}
                        </span>
                        <p className="pt-0.5 text-sm leading-relaxed text-ink">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-field border border-amber-200/70 bg-pastel-lemon/60 p-4">
                  <h3 className="mb-1 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-700">
                    <HelpIcon className="h-4 w-4" />
                    Проверь себя
                  </h3>
                  <p className="text-sm leading-relaxed text-ink">{answer.checkQuestion}</p>
                </div>

                <button type="button" onClick={reset} className="btn-secondary">
                  <RefreshIcon className="h-4 w-4 text-brand-dark" />
                  Начать заново
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
