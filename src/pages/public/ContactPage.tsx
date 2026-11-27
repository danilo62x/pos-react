import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    notify(t('contact.sent'))
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  const input =
    'h-11 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring surface-card'

  const INFO = [
    { icon: 'mail', value: t('contact.info.email') },
    { icon: 'phone', value: t('contact.info.phone') },
    { icon: 'map-pin', value: t('contact.info.address') },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-title-md font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          {INFO.map((i) => (
            <div key={i.icon} className="surface-card flex items-center gap-3 rounded-xl border p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={i.icon} size={18} />
              </span>
              <span className="text-sm text-body">{i.value}</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="surface-card space-y-4 rounded-2xl border p-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.name')}</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.email')}</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.subject')}</label>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.message')}</label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-lg border border-themed bg-card-bg px-3 py-2.5 text-sm text-body outline-none focus:border-brand-300 focus-ring surface-card"
            />
          </div>
          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="mail" size={16} />
            {t('contact.send')}
          </button>
        </form>
      </div>
    </div>
  )
}
