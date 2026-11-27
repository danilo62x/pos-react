import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const ITEMS = ['pdv', 'stock', 'suppliers', 'cash', 'reports', 'multi'] as const
const ICONS: Record<string, string> = {
  pdv: 'cash-register',
  stock: 'package',
  suppliers: 'truck',
  cash: 'banknote',
  reports: 'bar-chart',
  multi: 'globe',
}

export default function FeaturesPage() {
  const { t } = useTranslation()
  usePageTitle(t('features.title'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-title-md font-bold text-heading">{t('features.title')}</h1>
        <p className="mt-3 text-muted">{t('features.subtitle')}</p>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((key) => (
          <div key={key} className="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={ICONS[key]} size={24} />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-heading">{t(`features.items.${key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`features.items.${key}.desc`)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
