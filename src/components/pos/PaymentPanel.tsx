import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PaymentMethod } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  total: number
  disabled?: boolean
  onConfirm: (payment: PaymentMethod, tendered: number) => void
}

const METHODS: { id: PaymentMethod; icon: string; labelKey: string }[] = [
  { id: 'cash', icon: 'banknote', labelKey: 'payment.cash' },
  { id: 'card', icon: 'credit-card', labelKey: 'payment.card' },
  { id: 'pix', icon: 'pix', labelKey: 'payment.pix' },
]

const QUICK = [0, 50, 100, 200]

export default function PaymentPanel({ total, disabled, onConfirm }: Props) {
  const { t, i18n } = useTranslation()
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [tendered, setTendered] = useState<string>('')

  useEffect(() => {
    setTendered('')
  }, [total])

  const tenderedNum = parseFloat(tendered || '0') || 0
  const change = method === 'cash' ? Math.max(0, tenderedNum - total) : 0
  const insufficient = method === 'cash' && tenderedNum > 0 && tenderedNum < total

  function confirm() {
    if (disabled) return
    const value = method === 'cash' ? (tenderedNum >= total ? tenderedNum : total) : total
    onConfirm(method, value)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMethod(m.id)}
            className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ${
              method === m.id
                ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <IconBase name={m.icon} size={22} />
            {t(m.labelKey)}
          </button>
        ))}
      </div>

      {method === 'cash' && (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-muted">{t('pdv.amountReceived')}</label>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={tendered}
            onChange={(e) => setTendered(e.target.value)}
            placeholder={formatCurrency(total, i18n.language)}
            className="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent px-3 text-right text-lg font-semibold text-heading"
          />
          <div className="flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setTendered(String(q === 0 ? total : q))}
                className="rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {q === 0 ? t('pdv.exact') : formatCurrency(q, i18n.language)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">{t('pdv.total')}</span>
          <span className="text-xl font-bold text-heading">{formatCurrency(total, i18n.language)}</span>
        </div>
        {method === 'cash' && (
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-muted">{t('pdv.change')}</span>
            <span className={`font-semibold ${insufficient ? 'text-error-500' : 'text-success-600'}`}>
              {formatCurrency(change, i18n.language)}
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={confirm}
        disabled={disabled || insufficient}
        className="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <IconBase name="check-circle" size={18} />
        {t('pdv.finalize')}
      </button>
    </div>
  )
}
