import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createColumnHelper } from '@tanstack/react-table'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { Product } from '@/data/types'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { useUiStore } from '@/stores/ui'
import { filterProducts, categoryName } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import StockBadge from '@/components/pos/StockBadge'
import { TextField, SelectField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

const col = createColumnHelper<Product>()

interface FormValues {
  name: string
  sku: string
  barcode: string
  categoryId: number
  price: number
  cost: number
  stock: number
  minStock: number
  unit: string
}

export default function ProductsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('products.title'))
  const lang = i18n.language

  const products = usePosStore((s) => s.products)
  const categories = usePosStore((s) => s.categories)
  const addProduct = usePosStore((s) => s.addProduct)
  const updateProduct = usePosStore((s) => s.updateProduct)
  const adjustStock = usePosStore((s) => s.adjustStock)
  const notify = useUiStore((s) => s.notifySuccess)

  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [lowOnly, setLowOnly] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [adjusting, setAdjusting] = useState<Product | null>(null)
  const [adjustValue, setAdjustValue] = useState('')

  const filtered = useMemo(
    () => filterProducts(products, { query, categoryId: categoryId ? Number(categoryId) : null, lowStockOnly: lowOnly }),
    [products, query, categoryId, lowOnly]
  )

  const schema = Yup.object({
    name: Yup.string().required(),
    sku: Yup.string().required(),
    barcode: Yup.string().required(),
    price: Yup.number().min(0).required(),
    cost: Yup.number().min(0).required(),
    stock: Yup.number().min(0).integer().required(),
    minStock: Yup.number().min(0).integer().required(),
  })

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(p: Product) {
    setEditing(p)
    setModalOpen(true)
  }

  function handleSubmit(values: FormValues) {
    if (editing) {
      updateProduct(editing.id, { ...values, categoryId: Number(values.categoryId) })
    } else {
      addProduct({ ...values, categoryId: Number(values.categoryId), active: true })
    }
    notify(t('products.saved'))
    setModalOpen(false)
  }

  function confirmAdjust() {
    if (!adjusting) return
    adjustStock(adjusting.id, Math.round(Number(adjustValue) || 0))
    notify(t('products.stockAdjusted'))
    setAdjusting(null)
    setAdjustValue('')
  }

  const columns = useMemo(
    () => [
      col.accessor('name', {
        header: () => t('products.name'),
        cell: (c) => (
          <div className="flex items-center gap-3">
            <img src={c.row.original.image} alt="" className="h-9 w-9 rounded-lg object-cover" />
            <div>
              <p className="font-medium text-heading">{c.getValue()}</p>
              <p className="text-xs text-muted">{c.row.original.sku} · {c.row.original.barcode}</p>
            </div>
          </div>
        ),
      }),
      col.accessor('categoryId', {
        header: () => t('products.category'),
        cell: (c) => <span className="text-muted">{categoryName(categories, c.getValue())}</span>,
      }),
      col.accessor('price', {
        header: () => t('products.price'),
        cell: (c) => <span className="font-medium text-heading">{formatCurrency(c.getValue(), lang)}</span>,
      }),
      col.accessor((r) => r, {
        id: 'stock',
        header: () => t('products.stock'),
        cell: (c) => <StockBadge product={c.getValue()} />,
        sortingFn: (a, b) => a.original.stock - b.original.stock,
      }),
      col.display({
        id: 'actions',
        header: () => '',
        cell: (c) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setAdjusting(c.row.original)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
              title={t('products.adjustStock')}
            >
              <IconBase name="box" size={15} />
            </button>
            <button
              type="button"
              onClick={() => openEdit(c.row.original)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
              title={t('common.edit')}
            >
              <IconBase name="edit" size={15} />
            </button>
          </div>
        ),
      }),
    ],
    [t, lang, categories]
  )

  const initial: FormValues = editing
    ? {
        name: editing.name,
        sku: editing.sku,
        barcode: editing.barcode,
        categoryId: editing.categoryId,
        price: editing.price,
        cost: editing.cost,
        stock: editing.stock,
        minStock: editing.minStock,
        unit: editing.unit,
      }
    : { name: '', sku: '', barcode: '', categoryId: categories[0]?.id ?? 1, price: 0, cost: 0, stock: 0, minStock: 0, unit: 'un' }

  return (
    <div>
      <PageHeader
        title={t('products.title')}
        subtitle={t('products.subtitle')}
        action={
          <button
            type="button"
            onClick={openNew}
            className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={18} />
            {t('products.new')}
          </button>
        }
      />

      <FilterBar search={query} onSearch={setQuery} searchPlaceholder={t('common.search')}>
        <FilterSelect value={categoryId} onChange={setCategoryId} label={t('products.category')}>
          <option value="">{t('common.all')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </FilterSelect>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="h-4 w-4 rounded border-themed accent-brand-500" />
          {t('products.lowStockOnly')}
        </label>
      </FilterBar>

      {filtered.length > 0 ? (
        <DataTable columns={columns} data={filtered} pageSize={10} searchable={false} />
      ) : (
        <div className="surface-card rounded-xl border">
          <EmptyState icon="package" title={t('products.empty')} />
        </div>
      )}

      {/* Create / edit modal */}
      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('products.edit') : t('products.new')} size="lg">
        <Formik initialValues={initial} validationSchema={schema} enableReinitialize onSubmit={handleSubmit}>
          <Form className="space-y-4">
            <TextField name="name" label={t('products.name')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="sku" label={t('products.sku')} />
              <TextField name="barcode" label={t('products.barcode')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="categoryId" label={t('products.category')}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </SelectField>
              <TextField name="unit" label={t('products.unit')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="price" type="number" step="0.01" label={t('products.price')} />
              <TextField name="cost" type="number" step="0.01" label={t('products.cost')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="stock" type="number" label={t('products.stock')} />
              <TextField name="minStock" type="number" label={t('products.minStock')} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>

      {/* Adjust stock modal */}
      <ModalBase
        open={adjusting !== null}
        onClose={() => setAdjusting(null)}
        title={t('products.adjustStock')}
        subtitle={adjusting?.name}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={confirmAdjust} className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
              {t('common.confirm')}
            </button>
          </>
        )}
      >
        <p className="mb-3 text-sm text-muted">{t('products.adjustHint')}</p>
        <input
          type="number"
          autoFocus
          value={adjustValue}
          onChange={(e) => setAdjustValue(e.target.value)}
          placeholder="0"
          className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        />
      </ModalBase>
    </div>
  )
}
