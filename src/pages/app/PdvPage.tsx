import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { PaymentMethod, Sale } from '@/data/types'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { useCashStore } from '@/stores/cash'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { filterProducts } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import ProductSearchInput from '@/components/pos/ProductSearchInput'
import CartLine from '@/components/pos/CartLine'
import PaymentPanel from '@/components/pos/PaymentPanel'
import ReceiptView from '@/components/pos/ReceiptView'
import IconBase from '@/components/ui/IconBase'

export default function PdvPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('pdv.title'))
  const lang = i18n.language

  const products = usePosStore((s) => s.products)
  const categories = usePosStore((s) => s.categories)
  const cart = usePosStore((s) => s.cart)
  const discount = usePosStore((s) => s.discount)
  const addToSale = usePosStore((s) => s.addToSale)
  const removeFromSale = usePosStore((s) => s.removeFromSale)
  const setQty = usePosStore((s) => s.setQty)
  const setDiscount = usePosStore((s) => s.setDiscount)
  const clearSale = usePosStore((s) => s.clearSale)
  const finalizeSale = usePosStore((s) => s.finalizeSale)
  const subtotal = usePosStore((s) => s.cartSubtotal())
  const total = usePosStore((s) => s.cartTotal())
  const count = usePosStore((s) => s.cartCount())

  const session = useCashStore((s) => s.session)
  const recordSale = useCashStore((s) => s.recordSale)
  const operator = useAuthStore((s) => s.user?.name ?? 'Operador')
  const notify = useUiStore((s) => s.notifySuccess)

  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [receipt, setReceipt] = useState<Sale | null>(null)

  const grid = useMemo(
    () => filterProducts(products, { categoryId }).filter((p) => p.active).slice(0, 24),
    [products, categoryId]
  )

  function handleFinalize(payment: PaymentMethod, tendered: number) {
    const sale = finalizeSale(payment, tendered, operator)
    if (payment === 'cash') recordSale(sale.total)
    setReceipt(sale)
    notify(t('pdv.saleCompleted'))
  }

  const cashOpen = session?.status === 'open'

  return (
    <div className="grid h-full gap-3 lg:grid-cols-[1fr_400px]">
      {/* LEFT: search + product grid */}
      <div className="flex min-h-0 flex-col gap-3">
        <ProductSearchInput onPick={(id) => addToSale(id, 1)} />
        <p className="px-1 text-xs text-muted">{t('pdv.shortcutHint')}</p>

        <div className="flex flex-wrap gap-2">
          <CatChip active={categoryId === null} onClick={() => setCategoryId(null)} label={t('common.all')} />
          {categories.map((c) => (
            <CatChip key={c.id} active={categoryId === c.id} onClick={() => setCategoryId(c.id)} label={c.name} color={c.color} />
          ))}
        </div>

        <div className="grid flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 xl:grid-cols-4">
          {grid.map((p) => {
            const out = p.stock === 0
            return (
              <button
                key={p.id}
                type="button"
                disabled={out}
                onClick={() => addToSale(p.id, 1)}
                className="surface-card group flex flex-col overflow-hidden rounded-xl border text-left transition hover:border-brand-300 hover:shadow-theme-sm disabled:opacity-40"
              >
                <img src={p.image} alt="" className="aspect-square w-full object-cover" />
                <div className="flex flex-1 flex-col p-2.5">
                  <p className="line-clamp-2 text-xs font-medium text-heading">{p.name}</p>
                  <div className="mt-auto flex items-center justify-between pt-1.5">
                    <span className="text-sm font-bold text-brand-600 dark:text-brand-400">{formatCurrency(p.price, lang)}</span>
                    <span className="text-[10px] text-muted">{p.stock} {p.unit}</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* RIGHT: cart / payment / receipt */}
      <div className="surface-card flex min-h-0 flex-col rounded-2xl border">
        {receipt ? (
          <div className="flex h-full flex-col p-4">
            <ReceiptView sale={receipt} onNewSale={() => setReceipt(null)} />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-themed px-4 py-3">
              <h2 className="flex items-center gap-2 font-semibold text-heading">
                <IconBase name="cart" size={18} />
                {t('pdv.cart')}
              </h2>
              {cart.length > 0 && (
                <button type="button" onClick={clearSale} className="text-xs font-medium text-error-500 hover:text-error-600">
                  {t('pdv.clear')}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800">
                    <IconBase name="cart" size={26} />
                  </span>
                  <p className="mt-4 text-sm font-medium text-heading">{t('pdv.emptyCart')}</p>
                  <p className="mt-1 max-w-[16rem] text-xs text-muted">{t('pdv.emptyCartDesc')}</p>
                </div>
              ) : (
                cart.map((line) => (
                  <CartLine
                    key={line.productId}
                    line={line}
                    onQty={(q) => setQty(line.productId, q)}
                    onRemove={() => removeFromSale(line.productId)}
                  />
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="space-y-3 border-t border-themed p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">{t('pdv.subtotal')} · {count} {t('pdv.items').toLowerCase()}</span>
                  <span className="font-medium text-heading">{formatCurrency(subtotal, lang)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm text-muted">{t('pdv.discountLabel')}</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={discount || ''}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    placeholder="0,00"
                    className="focus-ring h-9 w-28 rounded-lg border border-themed bg-transparent px-2 text-right text-sm text-body"
                  />
                </div>

                {cashOpen ? (
                  <PaymentPanel total={total} onConfirm={handleFinalize} />
                ) : (
                  <div className="rounded-xl border border-dashed border-warning-300 bg-warning-50 p-4 text-center dark:bg-warning-500/10">
                    <p className="text-sm font-medium text-warning-700 dark:text-warning-500">{t('pdv.noCashSession')}</p>
                    <Link
                      to="/app/caixa"
                      className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                    >
                      <IconBase name="banknote" size={16} />
                      {t('pdv.openCash')}
                    </Link>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function CatChip({ active, onClick, label, color }: { active: boolean; onClick: () => void; label: string; color?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400' : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
      }`}
    >
      {color && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />}
      {label}
    </button>
  )
}
