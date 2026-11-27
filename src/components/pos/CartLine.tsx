import { useTranslation } from 'react-i18next'
import type { CartLine as Line } from '@/stores/pos'
import { formatCurrency } from '@/lib/format'
import QuantityStepper from '@/components/ui/QuantityStepper'
import IconBase from '@/components/ui/IconBase'

interface Props {
  line: Line
  onQty: (qty: number) => void
  onRemove: () => void
}

export default function CartLine({ line, onQty, onRemove }: Props) {
  const { i18n } = useTranslation()
  return (
    <div className="flex items-center gap-3 border-b border-themed py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-heading">{line.name}</p>
        <p className="text-xs text-muted">
          {line.sku} · {formatCurrency(line.price, i18n.language)}/{line.unit}
        </p>
      </div>
      <QuantityStepper value={line.qty} onChange={onQty} max={line.stock} size="sm" />
      <span className="w-24 text-right text-sm font-semibold text-heading">
        {formatCurrency(line.price * line.qty, i18n.language)}
      </span>
      <button
        type="button"
        onClick={onRemove}
        className="text-gray-400 transition hover:text-error-500"
        aria-label="Remover"
      >
        <IconBase name="trash" size={16} />
      </button>
    </div>
  )
}
