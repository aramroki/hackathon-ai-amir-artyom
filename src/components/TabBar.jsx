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
    <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-edge bg-surface/95 backdrop-blur">
      <div className="mx-auto grid w-full max-w-[390px] grid-cols-4">
        {TABS.map((item) => {
          const active = item.id === tab
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] transition ${
                active ? 'text-accent' : 'text-muted'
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
            </button>
          )
        })}
      </div>
    </nav>
  )
}
