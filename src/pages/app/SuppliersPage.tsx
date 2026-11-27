import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createColumnHelper } from '@tanstack/react-table'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { Supplier } from '@/data/types'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import Badge from '@/components/ui/Badge'
import { TextField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

const col = createColumnHelper<Supplier>()

interface FormValues {
  name: string
  contact: string
  email: string
  phone: string
  city: string
  products: number
}

export default function SuppliersPage() {
  const { t } = useTranslation()
  usePageTitle(t('suppliers.title'))

  const suppliers = usePosStore((s) => s.suppliers)
  const addSupplier = usePosStore((s) => s.addSupplier)
  const updateSupplier = usePosStore((s) => s.updateSupplier)
  const notify = useUiStore((s) => s.notifySuccess)

  const [editing, setEditing] = useState<Supplier | null>(null)
  const [open, setOpen] = useState(false)

  const schema = Yup.object({
    name: Yup.string().required(),
    contact: Yup.string().required(),
    email: Yup.string().email().required(),
    phone: Yup.string().required(),
  })

  function openNew() {
    setEditing(null)
    setOpen(true)
  }
  function openEdit(s: Supplier) {
    setEditing(s)
    setOpen(true)
  }
  function handleSubmit(values: FormValues) {
    if (editing) updateSupplier(editing.id, { ...values, products: Number(values.products) })
    else addSupplier({ ...values, products: Number(values.products) })
    notify(t('suppliers.saved'))
    setOpen(false)
  }

  const columns = useMemo(
    () => [
      col.accessor('name', {
        header: () => t('suppliers.name'),
        cell: (c) => (
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name="truck" size={18} />
            </span>
            <span className="font-medium text-heading">{c.getValue()}</span>
          </div>
        ),
      }),
      col.accessor('contact', { header: () => t('suppliers.contact') }),
      col.accessor('email', { header: () => t('suppliers.email'), cell: (c) => <span className="text-muted">{c.getValue()}</span> }),
      col.accessor('phone', { header: () => t('suppliers.phone'), cell: (c) => <span className="text-muted">{c.getValue()}</span> }),
      col.accessor('city', { header: () => t('suppliers.city'), cell: (c) => <span className="text-muted">{c.getValue()}</span> }),
      col.accessor('products', {
        header: () => t('suppliers.products'),
        cell: (c) => <Badge color="gray">{c.getValue()}</Badge>,
      }),
      col.display({
        id: 'actions',
        header: () => '',
        cell: (c) => (
          <button
            type="button"
            onClick={() => openEdit(c.row.original)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
            title={t('common.edit')}
          >
            <IconBase name="edit" size={15} />
          </button>
        ),
      }),
    ],
    [t]
  )

  const initial: FormValues = editing
    ? { name: editing.name, contact: editing.contact, email: editing.email, phone: editing.phone, city: editing.city, products: editing.products }
    : { name: '', contact: '', email: '', phone: '', city: '', products: 0 }

  return (
    <div>
      <PageHeader
        title={t('suppliers.title')}
        subtitle={t('suppliers.subtitle')}
        action={
          <button
            type="button"
            onClick={openNew}
            className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={18} />
            {t('suppliers.new')}
          </button>
        }
      />

      {suppliers.length > 0 ? (
        <DataTable columns={columns} data={suppliers} pageSize={10} />
      ) : (
        <div className="surface-card rounded-xl border">
          <EmptyState icon="truck" title={t('suppliers.empty')} />
        </div>
      )}

      <ModalBase open={open} onClose={() => setOpen(false)} title={editing ? t('suppliers.edit') : t('suppliers.new')} size="md">
        <Formik initialValues={initial} validationSchema={schema} enableReinitialize onSubmit={handleSubmit}>
          <Form className="space-y-4">
            <TextField name="name" label={t('suppliers.name')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="contact" label={t('suppliers.contact')} />
              <TextField name="phone" label={t('suppliers.phone')} />
            </div>
            <TextField name="email" type="email" label={t('suppliers.email')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="city" label={t('suppliers.city')} />
              <TextField name="products" type="number" label={t('suppliers.products')} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </div>
  )
}
