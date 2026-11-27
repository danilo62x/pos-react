import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePosStore } from '@/stores/pos'
import { searchProducts, findByCode } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  onPick: (productId: number) => void
}

/**
 * Barcode / name / SKU search for the PDV. Pressing Enter with an exact
 * code match adds the product straight to the sale (scanner-friendly);
 * otherwise an autocomplete list of matches is shown.
 */
export default function ProductSearchInput({ onPick }: Props) {
  const { t, i18n } = useTranslation()
  const products = usePosStore((s) => s.products)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const matches = query.trim() ? searchProducts(products, query).slice(0, 8) : []

  useEffect(() => setActive(0), [query])

  // global "/" shortcut focuses the search box
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  function pick(id: number) {
    onPick(id)
    setQuery('')
    setOpen(false)
    inputRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      // exact barcode / SKU → add immediately (scanner flow)
      const exact = findByCode(products, query)
      if (exact) return pick(exact.id)
      if (matches[active]) return pick(matches[active].id)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(matches.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
        <IconBase name="barcode" size={22} />
      </span>
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
        placeholder={t('pdv.searchPlaceholder')}
        className="focus-ring h-14 w-full rounded-xl border border-themed bg-card-bg pl-12 pr-4 text-base text-body surface-card"
        autoFocus
      />
      {open && matches.length > 0 && (
        <ul className="surface-card absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border py-1 shadow-theme-lg">
          {matches.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(p.id)}
                onMouseEnter={() => setActive(i)}
                disabled={p.stock === 0}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left transition disabled:opacity-40 ${
                  i === active ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{p.name}</p>
                  <p className="text-xs text-muted">
                    {p.sku} · {p.barcode}
                  </p>
                </div>
                <span className="text-sm font-semibold text-heading">{formatCurrency(p.price, i18n.language)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
