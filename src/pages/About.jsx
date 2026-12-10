import { useState } from 'react'
import { ChevronDownIcon, GlobeIcon, ShieldIcon, WifiOffIcon } from '../components/icons.jsx'
import { uiText } from '../lib/i18n.js'

const PRINCIPLE_ICONS = [ShieldIcon, WifiOffIcon, GlobeIcon]

export default function About({ lang = 'ru' }) {
  const t = uiText(lang).about
  const [open, setOpen] = useState(null)

  return (
    <>
      <header className="mb-5 animate-rise lg:mb-7">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-dark">{t.eyebrow}</p>
        <h1 className="mt-1.5 text-display tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted lg:text-base">{t.subtitle}</p>
      </header>

      <div className="mb-4 grid gap-3 sm:grid-cols-3 lg:mb-5">
        {t.principles.map(({ title, text }, index) => {
          const Icon = PRINCIPLE_ICONS[index]
          return (
          <section key={title} className="card animate-rise p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pastel-mint text-brand-deep">
              <Icon className="h-6 w-6" />
            </span>
            <h2 className="mt-3 text-sm font-extrabold text-ink">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
          </section>
          )
        })}
      </div>

      <section className="mb-4 lg:mb-5">
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-brand-dark">{t.stepsTitle}</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map((text, index) => (
            <li key={index} className="card animate-rise p-5">
              <span className="bg-gradient-to-r from-brand to-brand-deep bg-clip-text font-display text-xl font-semibold text-transparent">{String(index + 1).padStart(2, '0')}</span>
              <p className="mt-2.5 text-sm leading-relaxed text-ink">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative mb-4 overflow-hidden rounded-card bg-ink p-6 text-white shadow-pop sm:p-8 lg:mb-5">
        <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-pastel-sky/20 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand-soft">{t.bannerEyebrow}</p>
          <p className="mt-2 text-xl font-extrabold leading-snug sm:text-2xl">{t.bannerTitle}</p>
          <p className="mt-2 text-sm leading-relaxed text-white/65">{t.bannerText}</p>
        </div>
      </section>

      <section className="card animate-rise overflow-hidden p-0">
        <h2 className="border-b border-edge px-5 py-4 text-xs font-extrabold uppercase tracking-wide text-brand-dark sm:px-6">
          {t.faqTitle}
        </h2>
        <div className="divide-y divide-edge">
          {t.faq.map((item, index) => {
            const expanded = open === index
            return (
              <div key={item.question} className="px-5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : index)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-3 py-4 text-left text-sm font-bold text-ink transition hover:text-brand-deep"
                >
                  {item.question}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-field text-brand-dark ring-1 ring-edge transition-transform duration-200 ${
                      expanded ? 'rotate-180 bg-brand text-white ring-brand' : ''
                    }`}
                  >
                    <ChevronDownIcon className="h-4 w-4" />
                  </span>
                </button>
                {expanded && (
                  <p className="animate-rise pb-4 pr-10 text-sm leading-relaxed text-muted">{item.answer}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
