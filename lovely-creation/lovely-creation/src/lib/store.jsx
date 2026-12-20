import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'
const Ctx = createContext(); export const useStore = () => useContext(Ctx)
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => load('lc_cart', []))
  const [wish, setWish] = useState(() => load('lc_wish', []))
  const [settings, setSettings] = useState({})
  useEffect(() => localStorage.setItem('lc_cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('lc_wish', JSON.stringify(wish)), [wish])
  useEffect(() => { supabase.from('store_settings').select('*').then(({ data }) =>
    setSettings(Object.fromEntries((data || []).map(r => [r.key, r.value])))) }, [])
  const key = i => `${i.product.id}|${i.size || ''}|${i.colour || ''}`
  const addToCart = (product, size, colour, qty = 1) => setCart(c => {
    const n = { product, size, colour, qty }; const f = c.find(x => key(x) === key(n))
    return f ? c.map(x => key(x) === key(n) ? { ...x, qty: Math.min(20, x.qty + qty) } : x) : [...c, n] })
  const setQty = (i, qty) => setCart(c => c.map(x => key(x) === key(i) ? { ...x, qty: Math.max(1, Math.min(20, qty)) } : x))
  const remove = i => setCart(c => c.filter(x => key(x) !== key(i)))
  const toggleWish = id => setWish(w => w.includes(id) ? w.filter(x => x !== id) : [...w, id])
  const count = cart.reduce((s, i) => s + i.qty, 0)
  return <Ctx.Provider value={{ cart, setCart, addToCart, setQty, remove, wish, toggleWish, settings, count, key }}>{children}</Ctx.Provider>
}
