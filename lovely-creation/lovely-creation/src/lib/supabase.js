import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export const price = p => p.sale_price ?? p.price
export const inr = n => '₹' + Number(n).toLocaleString('en-IN')
export const img = p => p.images?.[0]
