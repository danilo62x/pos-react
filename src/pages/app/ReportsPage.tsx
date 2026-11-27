import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { salesSeries, byCategory, byPayment, bestSellers } from '@/data/query'
import { formatCurrency, formatNumber } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/pos/KpiCard'
import ApexChart from '@/components/ui/ApexChart'

export default function ReportsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('reports.title'))
  const lang = i18n.language

  const sales = usePosStore((s) => s.sales)
  const products = usePosStore((s) => s.products)
  const categories = usePosStore((s) => s.categories)

  const completed = useMemo(() => sales.filter((s) => s.status === 'completed'), [sales])
  const series = useMemo(() => salesSeries(sales, 14), [sales])
  const cats = useMemo(() => byCategory(sales, products, categories), [sales, products, categories])
  const payments = useMemo(() => byPayment(sales), [sales])
  const top = useMemo(() => bestSellers(sales, 8), [sales])

  const totalRevenue = completed.reduce((s, x) => s + x.total, 0)
  const itemsSold = completed.reduce((s, x) => s + x.items.reduce((q, i) => q + i.qty, 0), 0)
  const avgTicket = completed.length ? totalRevenue / completed.length : 0

  const dayOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: series.map((p) => p.date.slice(5)) },
    yaxis: { labels: { formatter: (v) => formatCurrency(v, lang) } },
    plotOptions: { bar: { borderRadius: 5, columnWidth: '55%' } },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }

  const catOptions: ApexOptions = {
    labels: cats.map((c) => c.category.name),
    colors: cats.map((c) => c.category.color),
    legend: { position: 'bottom' },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }

  const payOptions: ApexOptions = {
    labels: payments.map((p) => t(`payment.${p.payment}`)),
    colors: ['#12b76a', '#465fff', '#f79009'],
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '62%' } } },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }

  return (
    <div>
      <PageHeader title={t('reports.title')} subtitle={t('reports.subtitle')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('reports.totalRevenue')} value={formatCurrency(totalRevenue, lang)} icon="banknote" accent="brand" />
        <KpiCard title={t('reports.totalSales')} value={formatNumber(completed.length, lang)} icon="receipt" accent="success" />
        <KpiCard title={t('reports.avgTicket')} value={formatCurrency(avgTicket, lang)} icon="cart" accent="info" />
        <KpiCard title={t('reports.itemsSold')} value={formatNumber(itemsSold, lang)} icon="box" accent="warning" />
      </div>

      <div className="mt-6 surface-card rounded-2xl border p-5">
        <h3 className="mb-4 font-semibold text-heading">{t('reports.salesByDay')}</h3>
        <ApexChart type="bar" series={[{ name: t('reports.revenue'), data: series.map((p) => p.total) }]} options={dayOptions} height={320} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="mb-4 font-semibold text-heading">{t('reports.salesByCategory')}</h3>
          <ApexChart type="donut" series={cats.map((c) => c.total)} options={catOptions} height={320} />
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="mb-4 font-semibold text-heading">{t('reports.salesByPayment')}</h3>
          <ApexChart type="donut" series={payments.map((p) => p.total)} options={payOptions} height={320} />
        </div>
      </div>

      <div className="mt-6 surface-card overflow-hidden rounded-2xl border">
        <h3 className="border-b border-themed p-5 font-semibold text-heading">{t('reports.topProducts')}</h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-5 py-3 font-medium">{t('reports.product')}</th>
              <th className="px-5 py-3 text-right font-medium">{t('reports.qty')}</th>
              <th className="px-5 py-3 text-right font-medium">{t('reports.revenue')}</th>
            </tr>
          </thead>
          <tbody>
            {top.map((b, i) => (
              <tr key={b.productId} className="border-b border-themed last:border-0">
                <td className="px-5 py-3">
                  <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {i + 1}
                  </span>
                  <span className="font-medium text-heading">{b.name}</span>
                </td>
                <td className="px-5 py-3 text-right text-body">{formatNumber(b.qty, lang)}</td>
                <td className="px-5 py-3 text-right font-semibold text-heading">{formatCurrency(b.revenue, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
