import { useEffect, useRef } from 'react'
import { SUBJECTS } from '../data/examples.js'
import { ChevronDownIcon, SubjectIcon } from './icons.jsx'
import { subjectLabel } from '../lib/i18n.js'

const ITEM_W = 118
const COUNT = SUBJECTS.length
// Бесконечное колесо: лента из предметов повторяется много раз, старт —
// с серединной копии. Когда прокрутка подходит к краю ленты, она незаметно
// сдвигается обратно к середине на целое число повторов (картинка та же),
// поэтому крутить можно бесконечно в обе стороны: с математики влево —
// сразу информатика, и так по кругу.
const COPIES = 15
const TOTAL = COUNT * COPIES
const MIDDLE_FLAT = Math.floor(COPIES / 2) * COUNT
const EDGE = COUNT * 2
const RECENTER = COUNT * 5

// Затемнены только надписи невыбранных предметов по краям — иконки и рамка светлые.
export default function SubjectWheel({ value, onChange, lang = 'ru' }) {
  const listRef = useRef(null)
  const flatIndexRef = useRef(MIDDLE_FLAT + Math.max(0, SUBJECTS.indexOf(value)))
  // Последний предмет, который выставил сам компонент при прокрутке: по нему
  // useEffect отличает внешнюю смену значения (примеры) от собственной.
  const emittedRef = useRef(value)

  const subjectIndex = Math.max(0, SUBJECTS.indexOf(value))

  // Первичная установка ленты в середину и реакция на внешнюю смену предмета
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    if (emittedRef.current === SUBJECTS[subjectIndex] && el.scrollLeft === 0) {
      el.scrollTo({ left: flatIndexRef.current * ITEM_W })
      return
    }
    if (emittedRef.current === SUBJECTS[subjectIndex]) return
    const current = flatIndexRef.current
    let diff = (subjectIndex - (current % COUNT) + COUNT) % COUNT
    if (diff > COUNT / 2) diff -= COUNT
    const target = current + diff
    flatIndexRef.current = target
    emittedRef.current = SUBJECTS[subjectIndex]
    el.scrollTo({ left: target * ITEM_W, behavior: 'smooth' })
  }, [subjectIndex])

  function emitFlat(flat) {
    const subject = SUBJECTS[((flat % COUNT) + COUNT) % COUNT]
    flatIndexRef.current = flat
    emittedRef.current = subject
    onChange(subject)
  }

  function maybeRecenter(el, flat) {
    let shift = 0
    if (flat < EDGE) shift = RECENTER
    else if (flat > TOTAL - 1 - EDGE) shift = -RECENTER
    if (shift !== 0) {
      el.scrollLeft += shift * ITEM_W
      flatIndexRef.current = flat + shift
    }
  }

  function handleScroll() {
    const el = listRef.current
    if (!el) return
    const flat = Math.min(TOTAL - 1, Math.max(0, Math.round(el.scrollLeft / ITEM_W)))
    flatIndexRef.current = flat
    maybeRecenter(el, flat)
    const subject = SUBJECTS[flat % COUNT]
    if (subject !== value) {
      emittedRef.current = subject
      onChange(subject)
    }
  }

  function scrollToFlat(flat) {
    const el = listRef.current
    if (!el) return
    const clamped = Math.min(TOTAL - 1, Math.max(0, flat))
    el.scrollTo({ left: clamped * ITEM_W, behavior: 'smooth' })
    emitFlat(clamped)
  }

  function scrollToSubject(i) {
    const current = flatIndexRef.current
    let diff = (i - (current % COUNT) + COUNT) % COUNT
    if (diff > COUNT / 2) diff -= COUNT
    scrollToFlat(current + diff)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      scrollToFlat(flatIndexRef.current + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      scrollToFlat(flatIndexRef.current - 1)
    }
  }

  const edgeButton =
    'absolute top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-edge bg-surface text-brand-dark shadow-soft transition hover:border-brand/40 active:scale-95'

  return (
    <>
    <div className="relative overflow-hidden rounded-field border border-edge bg-gradient-to-r from-brand-tint via-surface to-pastel-sky/40 shadow-[inset_0_1px_2px_rgba(16,24,40,0.04)]">
      {/* Подсветка центрального предмета */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[68px] w-[118px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-brand bg-brand-tint/70 shadow-[0_10px_28px_-10px_rgba(34,197,94,0.55)]"
      />

      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label="Предмет: крути колесо или используй клавиши со стрелками"
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        className="relative z-10 flex h-[92px] snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-[calc(50%-59px)] outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: TOTAL }, (_, flat) => {
          const subject = SUBJECTS[flat % COUNT]
          const active = subject === value
          return (
            <button
              key={flat}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={active}
              onClick={() => scrollToFlat(flat)}
              className="flex h-full w-[118px] shrink-0 snap-center flex-col items-center justify-center gap-1.5"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                  active
                    ? 'scale-110 bg-gradient-to-br from-brand to-brand-dark text-white shadow-brand'
                    : 'bg-field text-muted ring-1 ring-edge'
                }`}
              >
                <SubjectIcon subject={subject} className="h-5 w-5" />
              </span>
              {/* Затемнена только надпись невыбранного предмета */}
              <span
                className={`text-sm capitalize leading-none transition ${
                  active ? 'font-extrabold text-ink opacity-100' : 'font-bold text-muted opacity-55'
                }`}
              >
                {subjectLabel(lang, subject)}
              </span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        aria-label="Предыдущий предмет"
        onClick={() => scrollToFlat(flatIndexRef.current - 1)}
        className={`${edgeButton} left-2`}
      >
        <ChevronDownIcon className="h-4 w-4 rotate-90" />
      </button>
      <button
        type="button"
        aria-label="Следующий предмет"
        onClick={() => scrollToFlat(flatIndexRef.current + 1)}
        className={`${edgeButton} right-2`}
      >
        <ChevronDownIcon className="h-4 w-4 -rotate-90" />
      </button>
    </div>

    {/* Точки-индикатор: какой предмет сейчас в центре колеса */}
    <div className="mt-2.5 flex items-center justify-center gap-1.5" role="tablist" aria-label="Предмет">
      {SUBJECTS.map((subject, i) => {
        const active = subject === value
        return (
          <button
            key={subject}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={subjectLabel(lang, subject)}
            onClick={() => scrollToSubject(i)}
            className={`h-2 rounded-full capitalize transition-all duration-300 ${
              active ? 'w-7 bg-gradient-to-r from-brand to-brand-dark' : 'w-2 bg-ink/15 hover:bg-ink/30'
            }`}
          />
        )
      })}
    </div>
    </>
  )
}
