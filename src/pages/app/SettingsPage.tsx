import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const [tab, setTab] = useState(0)

  return (
    <div>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-5 md:p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: <ProfileTab /> },
            { label: t('settings.tabs.store'), icon: 'store', content: <StoreTab /> },
            { label: t('settings.tabs.fiscal'), icon: 'printer', content: <FiscalTab /> },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: <NotificationsTab /> },
          ]}
        />
      </div>
    </div>
  )
}

const input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
const labelCls = 'mb-1.5 block text-sm font-medium text-heading'

function SaveButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()
  return (
    <button type="button" onClick={onClick} className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
      {t('common.save')}
    </button>
  )
}

function ProfileTab() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [role, setRole] = useState(user?.role ?? '')

  return (
    <div className="max-w-xl space-y-4">
      <h3 className="font-semibold text-heading">{t('settings.profile.title')}</h3>
      <div>
        <label className={labelCls}>{t('settings.profile.name')}</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={input} />
      </div>
      <div>
        <label className={labelCls}>{t('settings.profile.email')}</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </div>
      <div>
        <label className={labelCls}>{t('settings.profile.role')}</label>
        <input value={role} onChange={(e) => setRole(e.target.value)} className={input} />
      </div>
      <SaveButton
        onClick={() => {
          updateProfile({ name, email, role })
          notify(t('settings.profile.saved'))
        }}
      />
    </div>
  )
}

function StoreTab() {
  const { t } = useTranslation()
  const notify = useUiStore((s) => s.notifySuccess)
  const [form, setForm] = useState({ name: 'Loja Centro', cnpj: '12.345.678/0001-90', phone: '(11) 4002-8922', address: 'Av. Paulista, 1000', currency: 'BRL' })
  const set = (k: string, v: string) => setForm({ ...form, [k]: v })

  return (
    <div className="max-w-xl space-y-4">
      <h3 className="font-semibold text-heading">{t('settings.store.title')}</h3>
      <div>
        <label className={labelCls}>{t('settings.store.name')}</label>
        <input value={form.name} onChange={(e) => set('name', e.target.value)} className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls}>{t('settings.store.cnpj')}</label>
          <input value={form.cnpj} onChange={(e) => set('cnpj', e.target.value)} className={input} />
        </div>
        <div>
          <label className={labelCls}>{t('settings.store.phone')}</label>
          <input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={input} />
        </div>
      </div>
      <div>
        <label className={labelCls}>{t('settings.store.address')}</label>
        <input value={form.address} onChange={(e) => set('address', e.target.value)} className={input} />
      </div>
      <div>
        <label className={labelCls}>{t('settings.store.currency')}</label>
        <select value={form.currency} onChange={(e) => set('currency', e.target.value)} className={input}>
          <option value="BRL">BRL — Real</option>
          <option value="USD">USD — Dollar</option>
          <option value="EUR">EUR — Euro</option>
        </select>
      </div>
      <SaveButton onClick={() => notify(t('settings.store.saved'))} />
    </div>
  )
}

function FiscalTab() {
  const { t } = useTranslation()
  const notify = useUiStore((s) => s.notifySuccess)
  const [printer, setPrinter] = useState(true)
  const [fiscal, setFiscal] = useState(false)
  const [footer, setFooter] = useState('Obrigado pela preferência!')

  return (
    <div className="max-w-xl space-y-5">
      <h3 className="font-semibold text-heading">{t('settings.fiscal.title')}</h3>
      <ToggleRow label={t('settings.fiscal.printer')} desc={t('settings.fiscal.printerDesc')} checked={printer} onChange={setPrinter} />
      <ToggleRow label={t('settings.fiscal.fiscalNote')} desc={t('settings.fiscal.fiscalNoteDesc')} checked={fiscal} onChange={setFiscal} />
      <div>
        <label className={labelCls}>{t('settings.fiscal.footer')}</label>
        <input value={footer} onChange={(e) => setFooter(e.target.value)} className={input} />
      </div>
      <SaveButton onClick={() => notify(t('settings.saved'))} />
    </div>
  )
}

function NotificationsTab() {
  const { t } = useTranslation()
  const notify = useUiStore((s) => s.notifySuccess)
  const [lowStock, setLowStock] = useState(true)
  const [daily, setDaily] = useState(true)

  return (
    <div className="max-w-xl space-y-5">
      <h3 className="font-semibold text-heading">{t('settings.notifications.title')}</h3>
      <ToggleRow label={t('settings.notifications.lowStock')} desc={t('settings.notifications.lowStockDesc')} checked={lowStock} onChange={setLowStock} />
      <ToggleRow label={t('settings.notifications.dailySummary')} desc={t('settings.notifications.dailySummaryDesc')} checked={daily} onChange={setDaily} />
      <SaveButton onClick={() => notify(t('settings.saved'))} />
    </div>
  )
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
      <div>
        <p className="text-sm font-medium text-heading">{label}</p>
        <p className="mt-0.5 text-xs text-muted">{desc}</p>
      </div>
      <SwitchToggle checked={checked} onChange={onChange} />
    </div>
  )
}
