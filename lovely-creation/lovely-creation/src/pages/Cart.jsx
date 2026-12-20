import { useState } from 'react'; import { Link, useNavigate } from 'react-router-dom'; import { supabase, inr, price, img } from '../lib/supabase'; import { useStore } from '../lib/store.jsx'
export default function Cart() {
  const { cart, setCart, setQty, remove, settings } = useStore(); const nav = useNavigate()
  const [step, setStep] = useState('cart'); const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const [c, setC] = useState({ name: '', phone: '', email: '', address: '', city: 'Gwalior', pincode: '', notes: '' }); const [pay, setPay] = useState('cod')
  const total = cart.reduce((s, i) => s + price(i.product) * i.qty, 0); const set = k => e => setC({ ...c, [k]: e.target.value })
  if (!cart.length) return <main className="py-28 text-center"><p className="text-6xl">🛍</p><h1 className="mt-4 text-2xl text-wine">Your cart is empty</h1>
    <Link to="/clothing" className="btn-wine mt-6">Start Shopping</Link></main>
  const place = async e => { e.preventDefault(); setBusy(true); setErr('')
    const { data, error } = await supabase.rpc('place_order', { p_customer: c, p_payment: pay,
      p_items: cart.map(i => ({ product_id: i.product.id, qty: i.qty, size: i.size || null, colour: i.colour || null })) })
    setBusy(false); if (error) return setErr(error.message)
    setCart([]); nav('/order-success', { state: { ...data, name: c.name, pay, upi: settings.upi_id } }) }
  return <main className="mx-auto max-w-5xl px-4 py-10"><h1 className="text-3xl text-wine">{step === 'cart' ? 'Shopping Cart' : 'Checkout'}</h1>
    <div className="mt-6 grid gap-8 md:grid-cols-5"><div className="md:col-span-3">
      {step === 'cart' ? cart.map(i => <div key={i.product.id + i.size + i.colour} className="flex gap-4 border-b border-gold/30 py-4">
        <div className="h-24 w-20 shrink-0 bg-blush">{img(i.product) && <img src={img(i.product)} alt="" className="h-full w-full object-cover"/>}</div>
        <div className="flex-1 text-sm"><p className="font-medium">{i.product.name}</p><p className="text-ink/60">{[i.size, i.colour].filter(Boolean).join(' · ')}</p><p className="text-wine">{inr(price(i.product))}</p>
          <div className="mt-2 flex items-center gap-3"><button className="h-7 w-7 border" onClick={() => setQty(i, i.qty - 1)}>−</button>{i.qty}<button className="h-7 w-7 border" onClick={() => setQty(i, i.qty + 1)}>+</button>
            <button className="ml-4 text-xs underline" onClick={() => remove(i)}>Remove</button></div></div></div>)
      : <form id="co" onSubmit={place} className="grid gap-3">
        <input required className="input" placeholder="Full name" value={c.name} onChange={set('name')}/>
        <input required className="input" placeholder="Mobile number (10 digits)" inputMode="numeric" pattern="[6-9][0-9]{9}" value={c.phone} onChange={set('phone')}/>
        <input type="email" className="input" placeholder="Email (optional)" value={c.email} onChange={set('email')}/>
        <textarea required minLength={8} className="input" rows={3} placeholder="Complete delivery address" value={c.address} onChange={set('address')}/>
        <div className="grid grid-cols-2 gap-3"><input required className="input" placeholder="City" value={c.city} onChange={set('city')}/>
          <input required className="input" placeholder="PIN code" inputMode="numeric" pattern="[0-9]{6}" value={c.pincode} onChange={set('pincode')}/></div>
        <textarea className="input" rows={2} placeholder="Order notes (optional)" value={c.notes} onChange={set('notes')}/>
        <div className="mt-2 text-sm font-medium">Payment</div>
        {[['cod', 'Cash on Delivery'], ['upi', 'UPI (pay, then shop confirms)']].map(([v, t]) => <label key={v} className="flex gap-2 text-sm"><input type="radio" checked={pay === v} onChange={() => setPay(v)}/>{t}</label>)}
        {err && <p className="text-sm text-red-700">{err}</p>}</form>}
    </div>
    <aside className="h-fit border border-gold/40 bg-white p-5 md:col-span-2"><h2 className="text-xl">Order Summary</h2>
      {cart.map(i => <p key={i.product.id + i.size + i.colour} className="mt-2 flex justify-between text-sm"><span>{i.product.name} × {i.qty}</span><span>{inr(price(i.product) * i.qty)}</span></p>)}
      <p className="mt-4 flex justify-between border-t pt-3 font-medium"><span>Total</span><span className="text-wine">{inr(total)}</span></p>
      <p className="mt-1 text-xs text-ink/60">Final amount is confirmed by the shop when the order is placed.</p>
      {step === 'cart' ? <button className="btn-wine mt-4 w-full" onClick={() => setStep('checkout')}>PROCEED TO CHECKOUT</button>
        : <><button form="co" disabled={busy} className="btn-wine mt-4 w-full">{busy ? 'PLACING ORDER…' : 'PLACE ORDER'}</button>
          <button className="mt-2 w-full text-sm underline" onClick={() => setStep('cart')}>Back to cart</button></>}
    </aside></div></main>
}
