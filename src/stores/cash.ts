import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CASH_SESSION } from '@/data/mock'
import type { CashSession, CashMovement, CashMovementType } from '@/data/types'

interface CashState {
  session: CashSession | null
  /** archived (closed) sessions */
  history: CashSession[]

  openSession: (openingAmount: number, operator: string) => void
  closeSession: (closingAmount: number) => void
  addMovement: (type: Exclude<CashMovementType, 'sale'>, amount: number, note: string) => void
  /** record a completed sale's cash impact (called from the PDV finalize flow) */
  recordSale: (amount: number) => void

  /** expected cash in drawer = opening + suprimentos + cash sales − sangrias */
  expectedCash: () => number
  totalSales: () => number

  reset: () => void
}

const round = (n: number) => Math.round(n * 100) / 100
let moveSeq = 1000
let sessionSeq = 100

export const useCashStore = create<CashState>()(
  persist(
    (set, get) => ({
      session: CASH_SESSION,
      history: [],

      openSession(openingAmount, operator) {
        if (get().session?.status === 'open') return
        set({
          session: {
            id: ++sessionSeq,
            openingAmount: round(openingAmount),
            openedAt: new Date().toISOString(),
            closedAt: null,
            operator,
            movements: [],
            status: 'open',
            closingAmount: null,
          },
        })
      },
      closeSession(closingAmount) {
        const session = get().session
        if (!session || session.status !== 'open') return
        const closed: CashSession = {
          ...session,
          status: 'closed',
          closedAt: new Date().toISOString(),
          closingAmount: round(closingAmount),
        }
        set({ session: null, history: [closed, ...get().history] })
      },
      addMovement(type, amount, note) {
        const session = get().session
        if (!session || session.status !== 'open') return
        const movement: CashMovement = {
          id: ++moveSeq,
          type,
          amount: round(amount),
          note,
          createdAt: new Date().toISOString(),
        }
        set({ session: { ...session, movements: [...session.movements, movement] } })
      },
      recordSale(amount) {
        const session = get().session
        if (!session || session.status !== 'open') return
        const movement: CashMovement = {
          id: ++moveSeq,
          type: 'sale',
          amount: round(amount),
          note: '',
          createdAt: new Date().toISOString(),
        }
        set({ session: { ...session, movements: [...session.movements, movement] } })
      },

      expectedCash() {
        const session = get().session
        if (!session) return 0
        return round(
          session.openingAmount +
            session.movements.reduce((sum, m) => {
              if (m.type === 'sangria') return sum - m.amount
              return sum + m.amount // sale + suprimento add
            }, 0)
        )
      },
      totalSales() {
        const session = get().session
        if (!session) return 0
        return round(session.movements.filter((m) => m.type === 'sale').reduce((s, m) => s + m.amount, 0))
      },

      reset() {
        set({ session: CASH_SESSION, history: [] })
      },
    }),
    { name: 'po-cash' }
  )
)
