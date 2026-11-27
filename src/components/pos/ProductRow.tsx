import { useTranslation } from 'react-i18next'
import type { Product } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import StockBadge from './StockBadge'

interface Props {
  product: Product
  /** optional trailing action (e.g. restock button) */
  action?: React.ReactNode
}

/** Compact product row used in low-stock alerts and list views. */
export default function ProductRow({ product, action }: Props) {
  const { i18n } = useTranslation()
  return (
    <div className="flex items-center gap-3 py-3">
      <img src={product.image} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-heading">{product.name}</p>
        <p className="text-xs text-muted">{product.sku}</p>
      </div>
      <div className="hidden sm:block">
        <StockBadge product={product} />
      </div>
      <span className="w-20 text-right text-sm font-semibold text-heading">
        {formatCurrency(product.price, i18n.language)}
      </span>
      {action}
    </div>
  )
}
