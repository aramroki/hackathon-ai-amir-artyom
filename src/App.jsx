import { useEffect, useState } from 'react'
import { ask } from './lib/ask.js'
import TabBar from './components/TabBar.jsx'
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
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setError('')
    setAnswer(null)

    try {
      const data = await ask({ ...form, previousQuestion })
      setAnswer(data)
      setPreviousQuestion(data.checkQuestion || '')
      setHistory((current) =>
        [{ id: Date.now(), ...form, answer: data }, ...current].slice(0, 5),
      )
    } catch (err) {
      setError(err.message || 'Не удалось связаться с сервисом.')
    } finally {
      setLoading(false)
    }
  }

  function openExample(example) {
    setForm({
      task: example.task,
      studentAnswer: example.studentAnswer,
      correctAnswer: example.correctAnswer,
      subject: example.subject,
      language: example.language,
    })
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

  return (
    <div className="min-h-screen bg-canvas pb-20">
      <header className="mx-auto flex w-full max-w-[390px] items-center justify-between px-5 pt-[max(20px,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2.5">
          <img src="/assets/logo.svg" alt="" className="h-10 w-10" />
          <span className="text-title">Tutor</span>
        </div>
        <span className="rounded-full bg-accentSoft px-3 py-1.5 text-caption font-bold text-brand-dark">
          AI Education
        </span>
      </header>

      <main className="mx-auto w-full max-w-[390px] px-5 pt-5">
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
        {tab === 'examples' && <Examples onOpen={openExample} />}
        {tab === 'history' && (
          <History
            history={history}
            onRestore={restore}
            onRemove={(id) => setHistory((current) => current.filter((item) => item.id !== id))}
            onClear={() => setHistory([])}
            onGo={() => setTab('tutor')}
          />
        )}
        {tab === 'about' && <About />}
      </main>

      <TabBar tab={tab} onChange={setTab} />
    </div>
  )
}
