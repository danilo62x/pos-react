import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PRODUCTS, CATEGORIES, SUPPLIERS, SALES } from '@/data/mock'
import type { Product, Category, Supplier, Sale, SaleItem, PaymentMethod } from '@/data/types'

export interface CartLine {
  productId: number
  name: string
  sku: string
  price: number
  qty: number
  stock: number
  unit: string
}

interface PosState {
  products: Product[]
  categories: Category[]
  suppliers: Supplier[]
  sales: Sale[]

  // sale-in-progress (persisted)
  cart: CartLine[]
  /** absolute discount applied to the whole sale */
  discount: number
  /** the last finalized sale, kept around to render the receipt */
  lastSale: Sale | null

  // ---- cart actions ----
  addToSale: (productId: number, qty?: number) => void
  removeFromSale: (productId: number) => void
  setQty: (productId: number, qty: number) => void
  setDiscount: (amount: number) => void
  clearSale: () => void
  cartSubtotal: () => number
  cartTotal: () => number
  cartCount: () => number
  finalizeSale: (payment: PaymentMethod, tendered: number, operator: string) => Sale

  // ---- inventory / catalog actions ----
  adjustStock: (productId: number, delta: number) => void
  setStock: (productId: number, value: number) => void
  addProduct: (p: Omit<Product, 'id' | 'image'>) => Product
  updateProduct: (id: number, patch: Partial<Product>) => void

  // ---- suppliers ----
  addSupplier: (s: Omit<Supplier, 'id'>) => Supplier
  updateSupplier: (id: number, patch: Partial<Supplier>) => void

  reset: () => void
}

const round = (n: number) => Math.round(n * 100) / 100

let prodSeq = 1000
let supSeq = 1000
let saleSeq = 9000

export const usePosStore = create<PosState>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,
      categories: CATEGORIES,
      suppliers: SUPPLIERS,
      sales: SALES,
      cart: [],
      discount: 0,
      lastSale: null,

      addToSale(productId, qty = 1) {
        const product = get().products.find((p) => p.id === productId)
        if (!product) return
        const cart = get().cart
        const existing = cart.find((l) => l.productId === productId)
        if (existing) {
          const next = Math.min(product.stock, existing.qty + qty)
          set({ cart: cart.map((l) => (l.productId === productId ? { ...l, qty: next } : l)) })
        } else {
          set({
            cart: [
              ...cart,
              {
                productId,
                name: product.name,
                sku: product.sku,
                price: product.price,
                qty: Math.min(product.stock, qty) || 1,
                stock: product.stock,
                unit: product.unit,
              },
            ],
          })
        }
      },
      removeFromSale(productId) {
        set({ cart: get().cart.filter((l) => l.productId !== productId) })
      },
      setQty(productId, qty) {
        set({
          cart: get().cart.map((l) =>
            l.productId === productId ? { ...l, qty: Math.max(1, Math.min(l.stock, qty)) } : l
          ),
        })
      },
      setDiscount(amount) {
        const max = get().cartSubtotal()
        set({ discount: Math.max(0, Math.min(max, round(amount))) })
      },
      clearSale() {
        set({ cart: [], discount: 0 })
      },
      cartSubtotal() {
        return round(get().cart.reduce((sum, l) => sum + l.price * l.qty, 0))
      },
      cartTotal() {
        return Math.max(0, round(get().cartSubtotal() - get().discount))
      },
      cartCount() {
        return get().cart.reduce((sum, l) => sum + l.qty, 0)
      },

      finalizeSale(payment, tendered, operator) {
        const cart = get().cart
        const subtotal = get().cartSubtotal()
        const discount = get().discount
        const total = get().cartTotal()
        const items: SaleItem[] = cart.map((l) => ({
          productId: l.productId,
          name: l.name,
          sku: l.sku,
          price: l.price,
          qty: l.qty,
        }))
        saleSeq += 1
        const change = payment === 'cash' ? Math.max(0, round(tendered - total)) : 0
        const sale: Sale = {
          id: saleSeq,
          code: `V-${String(saleSeq).padStart(6, '0')}`,
          items,
          subtotal,
          discount,
          total,
          payment,
          tendered: payment === 'cash' ? tendered : total,
          change,
          operator,
          status: 'completed',
          createdAt: new Date().toISOString(),
        }
        // decrement stock for each sold product
        const products = get().products.map((p) => {
          const line = cart.find((l) => l.productId === p.id)
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
        })
        set({
          sales: [sale, ...get().sales],
          products,
          cart: [],
          discount: 0,
          lastSale: sale,
        })
        return sale
      },

      adjustStock(productId, delta) {
        set({
          products: get().products.map((p) =>
            p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
          ),
        })
      },
      setStock(productId, value) {
        set({
          products: get().products.map((p) =>
            p.id === productId ? { ...p, stock: Math.max(0, Math.round(value)) } : p
          ),
        })
      },
      addProduct(p) {
        const id = ++prodSeq
        const _ri = ['1567958451986-2de427a4a0be','1556742049-0cfed4f6a45d','1556742044-3c52d6e88c62','1489987707025-afc232f7ea0f','1557804506-669a67965ba0','1556742393-d75f468bfcb0','1580913428735-bd3c269d6a82','1542838132-92c53300491e','1519085360753-af0119f7cbe7','1607082348824-0a96f2a4b9da','1518458028785-8fbcd101ebb9','1521207418485-99c705420785']
        const product: Product = { ...p, id, image: `https://images.unsplash.com/photo-${_ri[id % _ri.length]}?w=200&h=200&fit=crop&q=70&auto=format` }
        set({ products: [product, ...get().products] })
        return product
      },
      updateProduct(id, patch) {
        set({ products: get().products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },

      addSupplier(s) {
        const id = ++supSeq
        const supplier: Supplier = { ...s, id }
        set({ suppliers: [supplier, ...get().suppliers] })
        return supplier
      },
      updateSupplier(id, patch) {
        set({ suppliers: get().suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },

      reset() {
        set({
          products: PRODUCTS,
          categories: CATEGORIES,
          suppliers: SUPPLIERS,
          sales: SALES,
          cart: [],
          discount: 0,
          lastSale: null,
        })
      },
    }),
    {
      name: 'po-pos',
      // persist domain data + the in-progress sale (cart/discount)
      partialize: (s) => ({
        products: s.products,
        suppliers: s.suppliers,
        sales: s.sales,
        cart: s.cart,
        discount: s.discount,
      }),
    }
  )
)
