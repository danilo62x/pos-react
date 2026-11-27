import { useTranslation } from 'react-i18next'
import type { Sale } from '@/data/types'
import { formatCurrency, formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  sale: Sale
  onNewSale: () => void
}

export default function ReceiptView({ sale, onNewSale }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center overflow-y-auto px-2 py-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name="check-circle" size={30} />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-heading">{t('pdv.saleCompleted')}</h3>
        <p className="text-sm text-muted">{sale.code}</p>

        <div className="mt-5 w-full max-w-sm rounded-xl border border-dashed border-themed bg-gray-50/60 p-4 text-sm dark:bg-gray-900/40">
          <div className="mb-3 flex items-center justify-between text-xs text-muted">
            <span>{formatDateTime(sale.createdAt, lang)}</span>
            <span>{sale.operator}</span>
          </div>
          <div className="space-y-1.5 border-y border-themed py-3">
            {sale.items.map((it) => (
              <div key={it.productId} className="flex justify-between gap-2">
                <span className="truncate text-body">
                  {it.qty}× {it.name}
                </span>
                <span className="shrink-0 font-medium text-heading">{formatCurrency(it.price * it.qty, lang)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1">
            <Row label={t('pdv.subtotal')} value={formatCurrency(sale.subtotal, lang)} />
            {sale.discount > 0 && (
              <Row label={t('pdv.discount')} value={`- ${formatCurrency(sale.discount, lang)}`} />
            )}
            <div className="flex justify-between pt-1 text-base font-bold text-heading">
              <span>{t('pdv.total')}</span>
              <span>{formatCurrency(sale.total, lang)}</span>
            </div>
            <Row label={t(`payment.${sale.payment}`)} value={formatCurrency(sale.tendered, lang)} />
            {sale.payment === 'cash' && <Row label={t('pdv.change')} value={formatCurrency(sale.change, lang)} />}
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-t border-themed pt-4">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="printer" size={16} />
          {t('pdv.print')}
        </button>
        <button
          type="button"
          onClick={onNewSale}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" size={16} />
          {t('pdv.newSale')}
        </button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted">
      <span>{label}</span>
      <span className="text-body">{value}</span>
    </div>
  )
}
