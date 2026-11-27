import { useTranslation } from 'react-i18next'
import { useCashStore } from '@/stores/cash'
import { formatCurrency, formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

export default function CashSessionCard() {
  const { t, i18n } = useTranslation()
  const session = useCashStore((s) => s.session)
  const expected = useCashStore((s) => s.expectedCash())
  const totalSales = useCashStore((s) => s.totalSales())
  const lang = i18n.language

  if (!session) {
    return (
      <div className="surface-card rounded-2xl border p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800">
          <IconBase name="banknote" size={26} />
        </span>
        <h3 className="mt-4 font-semibold text-heading">{t('cash.closedTitle')}</h3>
        <p className="mt-1 text-sm text-muted">{t('cash.closedDesc')}</p>
      </div>
    )
  }

  const sangrias = session.movements.filter((m) => m.type === 'sangria').reduce((s, m) => s + m.amount, 0)
  const suprimentos = session.movements.filter((m) => m.type === 'suprimento').reduce((s, m) => s + m.amount, 0)

  return (
    <div className="surface-card rounded-2xl border p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
            <IconBase name="banknote" size={22} />
          </span>
          <div>
            <h3 className="font-semibold text-heading">{t('cash.sessionTitle')}</h3>
            <p className="text-xs text-muted">
              {t('cash.openedAt')} {formatDateTime(session.openedAt, lang)} · {session.operator}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500">
          <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
          {t('cash.statusOpen')}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label={t('cash.opening')} value={formatCurrency(session.openingAmount, lang)} />
        <Stat label={t('cash.salesTotal')} value={formatCurrency(totalSales, lang)} accent="success" />
        <Stat label={t('cash.suprimentos')} value={formatCurrency(suprimentos, lang)} />
        <Stat label={t('cash.sangrias')} value={`- ${formatCurrency(sangrias, lang)}`} accent="error" />
        <Stat label={t('cash.expected')} value={formatCurrency(expected, lang)} accent="brand" />
      </dl>
    </div>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: 'success' | 'error' | 'brand' }) {
  const color =
    accent === 'success'
      ? 'text-success-600'
      : accent === 'error'
        ? 'text-error-500'
        : accent === 'brand'
          ? 'text-brand-600'
          : 'text-heading'
  return (
    <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-1 text-lg font-bold ${color}`}>{value}</dd>
    </div>
  )
}
