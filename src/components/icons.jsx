// Единый набор SVG-иконок (stroke, 24x24) вместо эмодзи в интерфейсе.
// Использование: <SparklesIcon className="h-4 w-4" />

function Base({ className = 'h-5 w-5', children, filled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function GradCapIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M12 4 2 9l10 5 10-5-10-5Z" />
      <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
      <path d="M22 9v5" />
    </Base>
  )
}

export function GridIcon({ className }) {
  return (
    <Base className={className}>
      <rect x="4" y="4" width="7" height="7" rx="2" />
      <rect x="13" y="4" width="7" height="7" rx="2" />
      <rect x="4" y="13" width="7" height="7" rx="2" />
      <rect x="13" y="13" width="7" height="7" rx="2" />
    </Base>
  )
}

export function HistoryIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3.5 2" />
    </Base>
  )
}

export function InfoIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </Base>
  )
}

export function SparklesIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M11 3.5 12.6 8 17 9.5l-4.4 1.6L11 15.5l-1.6-4.4L5 9.5 9.4 8 11 3.5Z" />
      <path d="M18.5 14.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" />
      <path d="M5 16.5l.6 1.6 1.6.6-1.6.6L5 20.9l-.6-1.6-1.6-.6 1.6-.6L5 16.5Z" />
    </Base>
  )
}

export function ShieldIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </Base>
  )
}

export function WifiOffIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M2.5 2.5l19 19" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M5.2 12.9a10.5 10.5 0 0 1 4.6-2.7" />
      <path d="M18.8 12.9a10.5 10.5 0 0 0-3.3-2.2" />
      <path d="M12 20h.01" />
    </Base>
  )
}

export function GlobeIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </Base>
  )
}

export function AlertIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </Base>
  )
}

export function CheckCircleIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.8-5.2" />
    </Base>
  )
}

export function ArrowRightIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </Base>
  )
}

export function RefreshIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M21 12a9 9 0 1 1-2.6-6.3L21 8" />
      <path d="M21 3v5h-5" />
    </Base>
  )
}

export function ChevronDownIcon({ className }) {
  return (
    <Base className={className}>
      <path d="m6 9 6 6 6-6" />
    </Base>
  )
}

export function TrashIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M4 7h16" />
      <path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2" />
      <path d="M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7" />
      <path d="M10 11v5M14 11v5" />
    </Base>
  )
}

export function SearchIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </Base>
  )
}

export function ListIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 6h.01M4 12h.01M4 18h.01" />
    </Base>
  )
}

export function HelpIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.4A2.5 2.5 0 1 1 13 11.8c-.8.4-1 1-1 1.7" />
      <path d="M12 17h.01" />
    </Base>
  )
}

export function ClockIcon({ className }) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Base>
  )
}

export function CalculatorIcon({ className }) {
  return (
    <Base className={className}>
      <rect x="6" y="3" width="12" height="18" rx="2.5" />
      <path d="M9.5 7h5" />
      <path d="M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01M9 18.5h.01M12 18.5h.01M15 18.5h.01" />
    </Base>
  )
}

export function BoltIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M13 2.5 4.5 14H11l-1 7.5L18.5 10H12l1-7.5Z" />
    </Base>
  )
}

export function FlaskIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M9.5 3h5" />
      <path d="M11 3v5.5L5.4 18.6A2 2 0 0 0 7.2 21.5h9.6a2 2 0 0 0 1.8-2.9L13 8.5V3" />
      <path d="M8.2 14.5h7.6" />
    </Base>
  )
}

export function CodeIcon({ className }) {
  return (
    <Base className={className}>
      <path d="m8.5 7-5 5 5 5" />
      <path d="m15.5 7 5 5-5 5" />
    </Base>
  )
}

/** Иконка предмета по русскому названию из формы/примеров. */
export function SubjectIcon({ subject = '', className = 'h-5 w-5' }) {
  const key = String(subject).toLowerCase()
  if (key.includes('физ')) return <BoltIcon className={className} />
  if (key.includes('хим')) return <FlaskIcon className={className} />
  if (key.includes('инфор')) return <CodeIcon className={className} />
  return <CalculatorIcon className={className} />
}
