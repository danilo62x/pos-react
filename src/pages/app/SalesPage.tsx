import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createColumnHelper } from '@tanstack/react-table'
import type { Sale, PaymentMethod } from '@/data/types'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { filterSales } from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import { SaleStatusPill, PaymentPill } from '@/components/pos/StatusPill'
import IconBase from '@/components/ui/IconBase'

const col = createColumnHelper<Sale>()

export default function SalesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('sales.title'))
  const lang = i18n.language

  const sales = usePosStore((s) => s.sales)
  const [query, setQuery] = useState('')
  const [payment, setPayment] = useState<PaymentMethod | ''>('')
  const [operator, setOperator] = useState('')
  const [days, setDays] = useState(0)
  const [selected, setSelected] = useState<Sale | null>(null)

  const operators = useMemo(() => [...new Set(sales.map((s) => s.operator))], [sales])

  const filtered = useMemo(
    () => filterSales(sales, { query, payment, operator, days }),
    [sales, query, payment, operator, days]
  )

  const columns = useMemo(
    () => [
      col.accessor('code', {
        header: () => t('sales.code'),
        cell: (c) => <span className="font-medium text-heading">{c.getValue()}</span>,
      }),
      col.accessor('createdAt', {
        header: () => t('sales.datetime'),
        cell: (c) => <span className="text-muted">{formatDateTime(c.getValue(), lang)}</span>,
      }),
      col.accessor('operator', { header: () => t('sales.operator') }),
      col.accessor((r) => r.items.reduce((s, i) => s + i.qty, 0), {
        id: 'items',
        header: () => t('sales.items'),
        cell: (c) => <span className="text-muted">{c.getValue()}</span>,
      }),
      col.accessor('payment', {
        header: () => t('sales.payment'),
        cell: (c) => <PaymentPill payment={c.getValue()} />,
      }),
      col.accessor('status', {
        header: () => t('sales.status.label'),
        cell: (c) => <SaleStatusPill status={c.getValue()} />,
      }),
      col.accessor('total', {
        header: () => t('sales.total'),
        cell: (c) => <span className="font-semibold text-heading">{formatCurrency(c.getValue(), lang)}</span>,
      }),
      col.display({
        id: 'actions',
        header: () => '',
        cell: (c) => (
          <button
            type="button"
            onClick={() => setSelected(c.row.original)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
            aria-label={t('sales.viewDetail')}
          >
            <IconBase name="eye" size={16} />
          </button>
        ),
      }),
    ],
    [t, lang]
  )

  return (
    <div>
      <PageHeader title={t('sales.title')} subtitle={t('sales.subtitle')} />

      <FilterBar search={query} onSearch={setQuery} searchPlaceholder={t('common.search')}>
        <FilterSelect value={payment} onChange={(v) => setPayment(v as PaymentMethod | '')} label={t('sales.filterPayment')}>
          <option value="">{t('common.all')}</option>
          <option value="cash">{t('payment.cash')}</option>
          <option value="card">{t('payment.card')}</option>
          <option value="pix">{t('payment.pix')}</option>
        </FilterSelect>
        <FilterSelect value={operator} onChange={setOperator} label={t('sales.filterOperator')}>
          <option value="">{t('common.all')}</option>
          {operators.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={String(days)} onChange={(v) => setDays(Number(v))} label={t('sales.filterPeriod')}>
          <option value="0">{t('sales.period.all')}</option>
          <option value="1">{t('sales.period.today')}</option>
          <option value="7">{t('sales.period.week')}</option>
          <option value="30">{t('sales.period.month')}</option>
        </FilterSelect>
      </FilterBar>

      {filtered.length > 0 ? (
        <DataTable columns={columns} data={filtered} pageSize={10} searchable={false} />
      ) : (
        <div className="surface-card rounded-xl border">
          <EmptyState icon="receipt" title={t('sales.empty')} />
        </div>
      )}

      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.code}
        subtitle={selected ? formatDateTime(selected.createdAt, lang) : undefined}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <PaymentPill payment={selected.payment} />
              <SaleStatusPill status={selected.status} />
              <span className="ml-auto text-xs text-muted">{selected.operator}</span>
            </div>

            <div className="divide-y divide-themed rounded-xl border border-themed">
              {selected.items.map((it) => (
                <div key={it.productId} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">{it.name}</p>
                    <p className="text-xs text-muted">
                      {it.qty} × {formatCurrency(it.price, lang)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-heading">{formatCurrency(it.price * it.qty, lang)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-sm">
              <Row label={t('sales.subtotal')} value={formatCurrency(selected.subtotal, lang)} />
              {selected.discount > 0 && <Row label={t('sales.discount')} value={`- ${formatCurrency(selected.discount, lang)}`} />}
              <div className="flex justify-between pt-1 text-base font-bold text-heading">
                <span>{t('sales.total')}</span>
                <span>{formatCurrency(selected.total, lang)}</span>
              </div>
              {selected.payment === 'cash' && (
                <>
                  <Row label={t('sales.tendered')} value={formatCurrency(selected.tendered, lang)} />
                  <Row label={t('sales.change')} value={formatCurrency(selected.change, lang)} />
                </>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted">
      <span>{label}</span>
      <span className="text-body">{value}</span>
    </div>
  )
}
