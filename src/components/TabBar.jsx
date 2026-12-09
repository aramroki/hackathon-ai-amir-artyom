const TABS = [
  {
    id: 'tutor',
    label: 'Репетитор',
    path: 'M12 3 3 8l9 5 9-5-9-5Zm-7 9 7 4 7-4M5 14l7 4 7-4',
  },
  {
    id: 'examples',
    label: 'Примеры',
    path: 'M4 5h16v14H4zM8 9h8M8 13h8M8 17h5',
  },
  {
    id: 'history',
    label: 'История',
    path: 'M12 7v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z',
  },
  {
    id: 'about',
    label: 'О проекте',
    path: 'M12 16v-4M12 8h.01M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z',
  },
]

export default function TabBar({ tab, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-edge bg-surface/95 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur">
      <div className="mx-auto grid w-full max-w-[390px] grid-cols-4">
        {TABS.map((item) => {
          const active = item.id === tab
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className="flex items-center justify-center py-2.5"
            >
              <span
                className={`flex flex-col items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] transition ${
                  active ? 'bg-accentSoft font-bold text-accent' : 'text-muted'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d={item.path} />
                </svg>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
