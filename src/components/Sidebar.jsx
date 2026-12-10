import { TABS } from './navigation.jsx'
import { ShieldIcon } from './icons.jsx'

// Десктопная навигация слева (показывается с lg). На мобильных — TabBar внизу.
export default function Sidebar({ tab, onChange }) {
  return (
    <aside className="sticky top-0 hidden h-screen shrink-0 flex-col py-8 lg:flex">
      <div className="flex items-center gap-3">
        <img src="/assets/logo.svg" alt="" className="h-11 w-11 rounded-2xl shadow-brand" />
        <div className="leading-tight">
          <p className="font-display text-[15px] font-semibold tracking-tight text-ink">Tutor</p>
          <p className="text-caption font-semibold text-muted">ИИ-репетитор</p>
        </div>
        <span className="chip ml-auto bg-accentSoft text-brand-deep">AI Education</span>
      </div>

      <nav aria-label="Основная навигация" className="mt-10 space-y-1.5">
        {TABS.map(({ id, label, hint, Icon }) => {
          const active = id === tab
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-3xl px-3.5 py-3 text-left transition-all duration-200 active:scale-[0.99] ${
                active
                  ? 'border border-edge bg-surface shadow-card'
                  : 'border border-transparent hover:bg-surface/70'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition ${
                  active ? 'bg-gradient-to-br from-brand to-brand-dark text-white shadow-brand' : 'bg-field text-muted'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className={`block truncate text-sm font-bold leading-tight ${active ? 'text-ink' : 'text-muted'}`}>
                  {label}
                </span>
                <span className="block truncate text-xs leading-tight text-inkFaint">{hint}</span>
              </span>
            </button>
          )
        })}
      </nav>

      <div className="relative mt-auto overflow-hidden rounded-card bg-ink p-5 text-white shadow-pop">
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-brand/30 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-12 -left-4 h-28 w-28 rounded-full bg-pastel-sky/20 blur-2xl" aria-hidden="true" />
        <div className="relative">
          <span className="chip bg-white/10 text-brand-soft ring-1 ring-white/15">
            <ShieldIcon className="h-3.5 w-3.5" />
            Локально и приватно
          </span>
          <p className="mt-3 text-sm font-semibold leading-snug">
            Модель Qwen3.5-0.8B работает на устройстве — данные не уходят в интернет.
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-white/60">
            Русский и казахский языки · математика, физика, химия, информатика
          </p>
        </div>
      </div>

      <p className="mt-4 px-1 text-[11px] font-semibold text-inkFaint">AI Education · Hackathon 2026</p>
    </aside>
  )
}
