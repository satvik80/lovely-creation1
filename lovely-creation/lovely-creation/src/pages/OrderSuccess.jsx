import { Link, useLocation } from 'react-router-dom'; import { inr } from '../lib/supabase'; import { useStore } from '../lib/store.jsx'
export default function OrderSuccess() {
  const { state } = useLocation(); const wa = (useStore().settings.whatsapp_number || '').replace(/\D/g, '')
  if (!state?.order_code) return <p className="py-32 text-center">No recent order. <Link className="text-wine underline" to="/">Go home</Link></p>
  return <main className="mx-auto max-w-lg px-4 py-20 text-center">
    <div className="pop mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-wine text-4xl text-white">✓</div>
    <h1 className="mt-6 text-3xl text-wine">Thank you, {state.name}!</h1><p className="mt-2">Your order has been placed.</p>
    <p className="mt-4 text-sm text-ink/60">Order ID</p><p className="font-serif text-2xl tracking-widest">{state.order_code}</p>
    <p className="mt-2">Total: <b>{inr(state.total)}</b></p>
    {state.pay === 'upi' && <p className="mt-4 text-sm">{state.upi ? <>Please pay by UPI to <b>{state.upi}</b> and share the screenshot with the shop, quoting your Order ID. Your payment is marked received only after the shop checks it.</> : 'The shop will contact you with UPI payment details.'}</p>}
    {state.pay === 'cod' && <p className="mt-4 text-sm">Please keep the amount ready for Cash on Delivery.</p>}
    <p className="mt-2 text-sm text-ink/60">Please save your Order ID. The shop will contact you on your mobile number.</p>
    {wa && <a target="_blank" rel="noreferrer" className="btn-line mt-6" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello LOVELY CREATION, I placed order ${state.order_code} (${inr(state.total)}).`)}`}>Message the shop on WhatsApp</a>}<br/><Link to="/" className="btn-wine mt-4">Continue Shopping</Link></main>
}
