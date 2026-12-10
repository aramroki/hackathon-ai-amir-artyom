import { GlobeIcon } from './icons.jsx'

const OPTIONS = [
  { value: 'ru', short: 'RU', label: 'Русский' },
  { value: 'kk', short: 'KZ', label: 'Қазақ тілі' },
]

// Переключатель языка в шапке — стандартное место на большинстве сайтов.
// Заметный: белая пилюля с тенью, активный язык — зелёный градиент.
export default function LanguageSwitcher({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Язык ответа"
      className="glass flex shrink-0 items-center gap-1 rounded-full p-1"
    >
      <GlobeIcon className="ml-1.5 hidden h-4 w-4 text-brand-dark min-[400px]:block" />
      {OPTIONS.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-extrabold leading-none transition active:scale-[0.97] ${
              active
                ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-brand'
                : 'text-muted hover:text-ink'
            }`}
          >
            {option.short}
          </button>
        )
      })}
    </div>
  )
}
