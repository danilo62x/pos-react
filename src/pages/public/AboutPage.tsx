import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { key: 'speed', icon: 'zap' },
  { key: 'trust', icon: 'shield-check' },
  { key: 'care', icon: 'star' },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-title-md font-bold text-heading">{t('about.title')}</h1>
        <p className="mt-3 text-muted">{t('about.subtitle')}</p>
      </div>

      <div className="mt-10 space-y-4 text-body">
        <p>{t('about.body1')}</p>
        <p>{t('about.body2')}</p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {VALUES.map((v) => (
          <div key={v.key} className="surface-card rounded-2xl border p-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={v.icon} size={24} />
            </span>
            <h3 className="mt-4 font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
