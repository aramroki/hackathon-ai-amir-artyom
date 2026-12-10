import { useState } from 'react'
import { EXAMPLES, SUBJECTS } from '../data/examples.js'
import { ArrowRightIcon, SubjectIcon } from '../components/icons.jsx'
import { subjectLabel, uiText } from '../lib/i18n.js'

const SUBJECT_STYLE = {
  математика: { tile: 'bg-pastel-mint text-emerald-700', accent: 'from-emerald-400 to-brand' },
  физика: { tile: 'bg-pastel-sky text-sky-700', accent: 'from-sky-400 to-blue-500' },
  химия: { tile: 'bg-pastel-peach text-orange-700', accent: 'from-orange-400 to-amber-400' },
  информатика: { tile: 'bg-pastel-lilac text-violet-700', accent: 'from-violet-400 to-purple-500' },
}

export default function Examples({ onOpen, lang = 'ru' }) {
  const t = uiText(lang).examples
  const [subject, setSubject] = useState('все')

  const visible = subject === 'все' ? EXAMPLES : EXAMPLES.filter((item) => item.subject === subject)

  return (
    <>
      <header className="mb-5 animate-rise lg:mb-7">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-dark">{t.eyebrow}</p>
        <h1 className="mt-1.5 text-display tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{t.title}</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted lg:text-base">{t.subtitle}</p>
      </header>

      <div
        role="tablist"
        aria-label="Фильтр по предмету"
        className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1 lg:mb-6 lg:flex-wrap lg:overflow-visible"
      >
        {['все', ...SUBJECTS].map((item) => {
          const active = subject === item
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubject(item)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold capitalize leading-none transition active:scale-[0.97] ${
                active
                  ? 'border-ink bg-ink text-white shadow-soft'
                  : 'border-edge bg-surface text-muted shadow-soft hover:border-brand/40 hover:text-ink'
              }`}
            >
              {item !== 'все' && <SubjectIcon subject={item} className="h-4 w-4" />}
              {item === 'все' ? t.all : subjectLabel(lang, item)}
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((example, index) => {
          const style = SUBJECT_STYLE[example.subject] || SUBJECT_STYLE.математика
          return (
            <article
              key={example.id}
              style={{ animationDelay: `${index * 0.06}s` }}
              className="group relative flex animate-rise flex-col overflow-hidden rounded-card border border-edge bg-surface p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-pop"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.accent}`}
              />
              <div className="mb-3 flex items-start justify-between gap-2">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-soft transition-transform group-hover:scale-105 ${style.tile}`}>
                  <SubjectIcon subject={example.subject} className="h-6 w-6" />
                </span>
              </div>

              <p className="text-sm font-bold leading-snug text-ink">{example.task}</p>

              <dl className="mt-4 space-y-1.5 rounded-field bg-field p-3.5 text-xs leading-relaxed">
                <div className="flex gap-1.5">
                  <dt className="shrink-0 font-semibold text-muted">{t.student}</dt>
                  <dd className="font-semibold text-ink">{example.studentAnswer}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="shrink-0 font-semibold text-muted">{t.standard}</dt>
                  <dd className="font-semibold text-brand-deep">{example.correctAnswer}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onOpen(example)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-field py-3 text-xs font-extrabold leading-none text-brand-deep ring-1 ring-edge transition group-hover:bg-brand group-hover:text-white group-hover:ring-brand active:scale-[0.98]"
              >
                {t.open}
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </article>
          )
        })}
      </div>

      {visible.length === 0 && (
        <p className="card text-center text-sm text-muted">{t.empty}</p>
      )}
    </>
  )
}
