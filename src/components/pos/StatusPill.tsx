import { useTranslation } from 'react-i18next'
import type { SaleStatus, PaymentMethod } from '@/data/types'

const STATUS_CLS: Record<SaleStatus, string> = {
  completed: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  refunded: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
}

export function SaleStatusPill({ status }: { status: SaleStatus }) {
  const { t } = useTranslation()
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLS[status]}`}>
      {t(`sales.status.${status}`)}
    </span>
  )
}

const PAYMENT_ICON: Record<PaymentMethod, string> = {
  cash: 'banknote',
  card: 'credit-card',
  pix: 'pix',
}

export function PaymentPill({ payment }: { payment: PaymentMethod }) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
      {t(`payment.${payment}`)}
    </span>
  )
}

export { PAYMENT_ICON }
