import { useEffect, useState } from 'react'
import { ask } from './lib/ask.js'
import { uiText } from './lib/i18n.js'
import TabBar from './components/TabBar.jsx'
import Sidebar from './components/Sidebar.jsx'
import LanguageSwitcher from './components/LanguageSwitcher.jsx'
import { ShieldIcon } from './components/icons.jsx'
import { TABS } from './components/navigation.jsx'
import Examples from './pages/Examples.jsx'
import History from './pages/History.jsx'
import About from './pages/About.jsx'
import Tutor from './pages/Tutor.jsx'

const HISTORY_KEY = 'ai-tutor-history'
const INITIAL = {
  task: '',
  studentAnswer: '',
  correctAnswer: '',
  subject: 'математика',
  language: 'ru',
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.slice(0, 5) : []
  } catch {
    return []
  }
}

export default function App() {
  const [tab, setTab] = useState('tutor')
  const [form, setForm] = useState(INITIAL)
  const [answer, setAnswer] = useState(null)
  const [previousQuestion, setPreviousQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState(loadHistory)

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    } catch {
      // Приватный режим браузера — просто не сохраняем историю.
    }
  }, [history])

  const change = (event) => {
    const { name, value } = event.target
    // Смена предмета — новый контекст задачи: старый ответ и проверочный
    // вопрос к нему больше не относятся, иначе рядом с новым предметом
    // висит подсказка от предыдущего запроса.
    if (name === 'subject' && value !== form.subject) {
      setAnswer(null)
      setPreviousQuestion('')
      setError('')
    }
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event, options = {}) {
    event?.preventDefault?.()
    if (loading) return

    const requestLanguage = options.language || form.language
    const isTranslation = Boolean(options.translation)

    setLoading(true)
    setError('')
    setAnswer(null)

    try {
      const data = await ask({
        ...form,
        language: requestLanguage,
        // При переводе готового ответа предыдущий вопрос на старом языке
        // не передаём: модель заново сформулирует его на новом языке.
        previousQuestion: isTranslation ? '' : previousQuestion,
      })
      setAnswer(data)
      setPreviousQuestion(data.checkQuestion || '')
      if (!isTranslation) {
        setHistory((current) =>
          [{ id: Date.now(), ...form, language: requestLanguage, answer: data }, ...current].slice(0, 5),
        )
      }
    } catch (err) {
      setError(
        err.message ||
          (requestLanguage === 'kk'
            ? 'Қызметпен байланысу мүмкін болмады.'
            : 'Не удалось связаться с сервисом.'),
      )
    } finally {
      setLoading(false)
    }
  }

  function openExample(example) {
    // Язык не трогаем: пример открывается при текущем выборе пользователя,
    // язык ответа он меняет переключателем RU/KZ уже в интерфейсе репетитора.
    // Ответ ученика тоже не подставляем — задачу открыли готовую, а свой
    // ответ ученик вводит сам.
    setForm((current) => ({
      task: example.task,
      studentAnswer: '',
      correctAnswer: example.correctAnswer,
      subject: example.subject,
      language: current.language,
    }))
    setAnswer(null)
    setPreviousQuestion('')
    setError('')
    setTab('tutor')
  }

  function restore(item) {
    setForm({
      task: item.task,
      studentAnswer: item.studentAnswer,
      correctAnswer: item.correctAnswer,
      subject: item.subject,
      language: item.language,
    })
    setAnswer(item.answer)
    setPreviousQuestion(item.answer?.checkQuestion || '')
    setError('')
    setTab('tutor')
  }

  function reset() {
    setForm(INITIAL)
    setAnswer(null)
    setPreviousQuestion('')
    setError('')
  }

  const pickLanguage = (value) => {
    change({ target: { name: 'language', value } })
    // Готовый ответ — текст на языке генерации. При смене языка сразу
    // перегенерируем его на новый (историю дублем не пишем), иначе рядом
    // с казахским интерфейсом висит русский диагноз и наоборот.
    if (answer && form.task && form.studentAnswer && !loading) {
      void submit(null, { language: value, translation: true })
    } else if (answer) {
      setAnswer(null)
      setPreviousQuestion('')
    }
  }

  const t = uiText(form.language)
  const activeTab = TABS.find((item) => item.id === tab)

  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas text-ink">
      {/* Мягкий фон: пастельные пятна поверх канваса, дизайн не спорит с контентом */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 right-[-6rem] h-80 w-80 rounded-full bg-brand/15 blur-3xl" />
        <div className="absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-pastel-sky/50 blur-3xl" />
        <div className="absolute bottom-[-8rem] right-1/4 h-72 w-72 rounded-full bg-pastel-lemon/40 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-wide px-4 sm:px-6 lg:grid lg:grid-cols-[276px_minmax(0,1fr)] lg:gap-10 lg:px-8">
        <Sidebar tab={tab} onChange={setTab} lang={form.language} />

        <div className="min-w-0 pb-32 lg:pb-16">
          {/* Шапка на мобильных и планшетах */}
          <header className="flex items-center justify-between gap-3 pt-[max(18px,env(safe-area-inset-top))] lg:hidden">
            <div className="flex items-center gap-2.5">
              <img src="/assets/logo.svg" alt="" className="h-10 w-10 rounded-[14px] shadow-brand" />
              <div className="leading-tight">
                <p className="font-display text-[15px] font-semibold tracking-tight">Tutor</p>
                <p className="text-[11px] font-semibold text-muted">{t.subtitle}</p>
              </div>
            </div>
            <LanguageSwitcher value={form.language} onChange={pickLanguage} />
          </header>

          {/* Верхняя строка на десктопе: текущий раздел + статус локальной работы */}
          <header className="hidden items-center justify-between gap-4 pt-8 lg:flex">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-brand-dark">AI Education</p>
              <p className="mt-0.5 text-sm font-semibold text-muted">{activeTab ? t.tabs[activeTab.id] : ''}</p>
            </div>
            <div className="flex items-center gap-3">
              <LanguageSwitcher value={form.language} onChange={pickLanguage} />
              <span className="chip bg-surface text-muted ring-1 ring-edge">
                <ShieldIcon className="h-4 w-4 text-brand-dark" />
                {t.localChip}
              </span>
            </div>
          </header>

          <main className="pt-5 lg:pt-7">
            {tab === 'tutor' && (
              <Tutor
                form={form}
                change={change}
                submit={submit}
                loading={loading}
                error={error}
                answer={answer}
                reset={reset}
              />
            )}
            {tab === 'examples' && <Examples onOpen={openExample} lang={form.language} />}
            {tab === 'history' && (
              <History
                history={history}
                onRestore={restore}
                onRemove={(id) => setHistory((current) => current.filter((item) => item.id !== id))}
                onClear={() => setHistory([])}
                onGo={() => setTab('tutor')}
                lang={form.language}
              />
            )}
            {tab === 'about' && <About lang={form.language} />}
          </main>

          <footer className="mt-10 hidden text-center text-[11px] font-semibold text-inkFaint lg:block">
            {t.footer}
          </footer>
        </div>
      </div>

      <TabBar tab={tab} onChange={setTab} lang={form.language} />
    </div>
  )
}
