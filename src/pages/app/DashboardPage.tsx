import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePosStore } from '@/stores/pos'
import {
  computeMetrics,
  bestSellers,
  salesSeries,
  lowStock,
} from '@/data/query'
import { formatCurrency, formatTime, formatNumber } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/pos/KpiCard'
import ProductRow from '@/components/pos/ProductRow'
import ApexChart from '@/components/ui/ApexChart'
import EmptyState from '@/components/ui/EmptyState'
import { PaymentPill } from '@/components/pos/StatusPill'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language

  const sales = usePosStore((s) => s.sales)
  const products = usePosStore((s) => s.products)

  const metrics = useMemo(() => computeMetrics(sales), [sales])
  const series = useMemo(() => salesSeries(sales, 14), [sales])
  const top = useMemo(() => bestSellers(sales, 5), [sales])
  const low = useMemo(() => lowStock(products).slice(0, 5), [products])
  const recent = useMemo(() => sales.slice(0, 6), [sales])

  const areaOptions: ApexOptions = {
    chart: { sparkline: { enabled: false } },
    xaxis: {
      categories: series.map((p) => p.date.slice(5)),
      labels: { rotate: 0, hideOverlappingLabels: true },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: (v) => formatCurrency(v, lang) } },
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }

  const barOptions: ApexOptions = {
    plotOptions: { bar: { horizontal: true, borderRadius: 6, barHeight: '60%' } },
    xaxis: { categories: top.map((b) => b.name) },
    colors: ['#465fff'],
    tooltip: { y: { formatter: (v) => `${formatNumber(v, lang)}` } },
  }

  return (
    <div>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        action={
          <Link
            to="/app/pdv"
            className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="cash-register" size={18} />
            {t('appNav.pdv')}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpi.daySales')} value={formatCurrency(metrics.daySales, lang)} icon="banknote" accent="brand" trend="up" trendValue="12%" />
        <KpiCard title={t('dashboard.kpi.avgTicket')} value={formatCurrency(metrics.avgTicket, lang)} icon="receipt" accent="success" trend="up" trendValue="4%" />
        <KpiCard title={t('dashboard.kpi.saleCount')} value={formatNumber(metrics.saleCount, lang)} icon="cart" accent="info" />
        <KpiCard title={t('dashboard.kpi.itemsSold')} value={formatNumber(metrics.itemsSold, lang)} icon="box" accent="warning" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-heading">{t('dashboard.salesChart')}</h3>
              <p className="text-xs text-muted">{t('dashboard.salesChartSub')}</p>
            </div>
          </div>
          <ApexChart type="area" series={[{ name: t('dashboard.kpi.daySales'), data: series.map((p) => p.total) }]} options={areaOptions} height={300} />
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-heading">{t('dashboard.bestSellers')}</h3>
            <p className="text-xs text-muted">{t('dashboard.bestSellersSub')}</p>
          </div>
          {top.length > 0 ? (
            <ApexChart type="bar" series={[{ name: t('reports.qty'), data: top.map((b) => b.qty) }]} options={barOptions} height={300} />
          ) : (
            <EmptyState icon="bar-chart" title={t('common.noResults')} />
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Low stock */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold text-heading">{t('dashboard.lowStock')}</h3>
            <Link to="/app/produtos" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <p className="mb-2 text-xs text-muted">{t('dashboard.lowStockSub')}</p>
          {low.length > 0 ? (
            <div className="divide-y divide-themed">
              {low.map((p) => (
                <ProductRow key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <EmptyState icon="check-circle" title={t('dashboard.allGood')} description={t('dashboard.allGoodDesc')} />
          )}
        </div>

        {/* Recent sales */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-heading">{t('dashboard.recentSales')}</h3>
            <Link to="/app/vendas" className="text-sm font-medium text-brand-600 hover:text-brand-700">
              {t('dashboard.viewAll')}
            </Link>
          </div>
          <div className="divide-y divide-themed">
            {recent.map((s) => (
              <div key={s.id} className="flex items-center gap-3 py-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name="receipt" size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{s.code}</p>
                  <p className="text-xs text-muted">
                    {formatTime(s.createdAt, lang)} · {s.operator}
                  </p>
                </div>
                <PaymentPill payment={s.payment} />
                <span className="w-24 text-right text-sm font-semibold text-heading">{formatCurrency(s.total, lang)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
