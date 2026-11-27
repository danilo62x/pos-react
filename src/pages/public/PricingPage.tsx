import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const PLANS = [
  { id: 'starter', popular: false },
  { id: 'pro', popular: true },
  { id: 'business', popular: false },
] as const

export default function PricingPage() {
  const { t } = useTranslation()
  usePageTitle(t('pricing.title'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-title-md font-bold text-heading">{t('pricing.title')}</h1>
        <p className="mt-3 text-muted">{t('pricing.subtitle')}</p>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const features = t(`pricing.plans.${plan.id}.features`, { returnObjects: true }) as string[]
          return (
            <div
              key={plan.id}
              className={`surface-card relative flex flex-col rounded-2xl border p-7 ${
                plan.popular ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : ''
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
                  {t('pricing.popular')}
                </span>
              )}
              <h3 className="text-lg font-semibold text-heading">{t(`pricing.plans.${plan.id}.name`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`pricing.plans.${plan.id}.desc`)}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-title-sm font-bold text-heading">{t(`pricing.plans.${plan.id}.price`)}</span>
                <span className="text-sm text-muted">{t('pricing.monthly')}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-body">
                    <IconBase name="check-circle" size={18} className="mt-0.5 shrink-0 text-success-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/registro"
                className={`mt-7 flex h-11 items-center justify-center rounded-lg text-sm font-medium transition ${
                  plan.popular
                    ? 'bg-brand-500 text-white hover:bg-brand-600'
                    : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {t('pricing.cta')}
              </Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}
