import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CashMovementType } from '@/data/types'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCashStore } from '@/stores/cash'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import CashSessionCard from '@/components/pos/CashSessionCard'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const MOVE_ICON: Record<CashMovementType, string> = {
  sale: 'receipt',
  sangria: 'arrow-down',
  suprimento: 'arrow-up',
}

export default function CashPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('cash.title'))
  const lang = i18n.language

  const session = useCashStore((s) => s.session)
  const expected = useCashStore((s) => s.expectedCash())
  const openSession = useCashStore((s) => s.openSession)
  const closeSession = useCashStore((s) => s.closeSession)
  const addMovement = useCashStore((s) => s.addMovement)
  const operator = useAuthStore((s) => s.user?.name ?? 'Operador')
  const notify = useUiStore((s) => s.notifySuccess)

  const [openModal, setOpenModal] = useState(false)
  const [closeModal, setCloseModal] = useState(false)
  const [moveModal, setMoveModal] = useState<null | Exclude<CashMovementType, 'sale'>>(null)

  const [openingAmount, setOpeningAmount] = useState('200')
  const [closingAmount, setClosingAmount] = useState('')
  const [moveAmount, setMoveAmount] = useState('')
  const [moveNote, setMoveNote] = useState('')

  const isOpen = session?.status === 'open'

  function doOpen() {
    openSession(Number(openingAmount) || 0, operator)
    notify(t('cash.opened'))
    setOpenModal(false)
  }
  function doClose() {
    closeSession(Number(closingAmount) || 0)
    notify(t('cash.closed'))
    setCloseModal(false)
    setClosingAmount('')
  }
  function doMovement() {
    if (!moveModal) return
    addMovement(moveModal, Number(moveAmount) || 0, moveNote)
    notify(t('cash.movementAdded'))
    setMoveModal(null)
    setMoveAmount('')
    setMoveNote('')
  }

  const input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

  return (
    <div>
      <PageHeader
        title={t('cash.title')}
        subtitle={t('cash.subtitle')}
        action={
          isOpen ? (
            <div className="flex gap-2">
              <button type="button" onClick={() => setMoveModal('suprimento')} className="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <IconBase name="arrow-up" size={16} />
                {t('cash.suprimento')}
              </button>
              <button type="button" onClick={() => setMoveModal('sangria')} className="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                <IconBase name="arrow-down" size={16} />
                {t('cash.sangria')}
              </button>
              <button type="button" onClick={() => setCloseModal(true)} className="flex h-11 items-center gap-2 rounded-lg bg-error-500 px-4 text-sm font-medium text-white transition hover:bg-error-600">
                {t('cash.closeCta')}
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setOpenModal(true)} className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
              <IconBase name="banknote" size={18} />
              {t('cash.openCta')}
            </button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CashSessionCard />
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="mb-4 font-semibold text-heading">{t('cash.movements')}</h3>
          {session && session.movements.length > 0 ? (
            <ul className="-my-2 divide-y divide-themed">
              {[...session.movements].reverse().map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      m.type === 'sangria'
                        ? 'bg-error-50 text-error-500 dark:bg-error-500/15'
                        : 'bg-success-50 text-success-600 dark:bg-success-500/15'
                    }`}
                  >
                    <IconBase name={MOVE_ICON[m.type]} size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-heading">{t(`cash.movementType.${m.type}`)}</p>
                    <p className="text-xs text-muted">
                      {formatTime(m.createdAt, lang)}
                      {m.note ? ` · ${m.note}` : ''}
                    </p>
                  </div>
                  <span className={`text-sm font-semibold ${m.type === 'sangria' ? 'text-error-500' : 'text-success-600'}`}>
                    {m.type === 'sangria' ? '- ' : '+ '}
                    {formatCurrency(m.amount, lang)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="banknote" title={t('cash.noMovements')} />
          )}
        </div>
      </div>

      {/* Open modal */}
      <ModalBase
        open={openModal}
        onClose={() => setOpenModal(false)}
        title={t('cash.openTitle')}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={doOpen} className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white">
              {t('cash.openCta')}
            </button>
          </>
        )}
      >
        <label className="mb-2 block text-sm font-medium text-heading">{t('cash.openingAmount')}</label>
        <input type="number" autoFocus value={openingAmount} onChange={(e) => setOpeningAmount(e.target.value)} className={input} />
      </ModalBase>

      {/* Close modal */}
      <ModalBase
        open={closeModal}
        onClose={() => setCloseModal(false)}
        title={t('cash.closeTitle')}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={doClose} className="rounded-lg bg-error-500 px-5 py-2 text-sm font-medium text-white">
              {t('cash.closeCta')}
            </button>
          </>
        )}
      >
        <div className="mb-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 text-sm dark:bg-gray-800/50">
          <span className="text-muted">{t('cash.expected')}</span>
          <span className="font-semibold text-heading">{formatCurrency(expected, lang)}</span>
        </div>
        <label className="mb-2 block text-sm font-medium text-heading">{t('cash.closingAmount')}</label>
        <input type="number" autoFocus value={closingAmount} onChange={(e) => setClosingAmount(e.target.value)} className={input} />
      </ModalBase>

      {/* Movement modal */}
      <ModalBase
        open={moveModal !== null}
        onClose={() => setMoveModal(null)}
        title={moveModal === 'sangria' ? t('cash.sangria') : t('cash.suprimento')}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={doMovement} className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white">
              {t('common.confirm')}
            </button>
          </>
        )}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('cash.amount')}</label>
            <input type="number" autoFocus value={moveAmount} onChange={(e) => setMoveAmount(e.target.value)} className={input} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">{t('cash.note')}</label>
            <input value={moveNote} onChange={(e) => setMoveNote(e.target.value)} className={input} />
          </div>
        </div>
      </ModalBase>
    </div>
  )
}
