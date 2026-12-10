import { TABS } from './navigation.jsx'
import { uiText } from '../lib/i18n.js'

// Мобильная навигация: плавающая «пилюля» с блюром.
// На десктопе (lg) вместо неё работает Sidebar — компонент скрыт.
export default function TabBar({ tab, onChange, lang = 'ru' }) {
  const t = uiText(lang)
  return (
    <nav
      aria-label="Основная навигация"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(14px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="glass pointer-events-auto flex w-full max-w-[430px] items-center gap-1 rounded-full p-1.5">
        {TABS.map(({ id, Icon }) => {
          const label = t.tabs[id]
          const active = id === tab
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-2.5 text-[11px] font-bold leading-none transition-all duration-200 active:scale-[0.96] ${
                active
                  ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-brand'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={active ? 'truncate' : 'hidden min-[380px]:truncate'}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
