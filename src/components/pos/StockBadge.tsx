import { useTranslation } from 'react-i18next'
import type { Product } from '@/data/types'

interface Props {
  product: Product
}

/** Stock pill that highlights out-of-stock / low-stock products. */
export default function StockBadge({ product }: Props) {
  const { t } = useTranslation()
  const out = product.stock === 0
  const low = !out && product.stock <= product.minStock

  const cls = out
    ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
    : low
      ? 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'
      : 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'

  const label = out ? t('products.outOfStock') : low ? t('products.low') : t('products.ok')

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${out ? 'bg-error-500' : low ? 'bg-warning-500' : 'bg-success-500'}`} />
      {product.stock} {product.unit} · {label}
    </span>
  )
}
