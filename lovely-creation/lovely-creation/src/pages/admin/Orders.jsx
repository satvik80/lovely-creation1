import { useEffect, useState } from 'react'; import { supabase, inr } from '../../lib/supabase'
const ST = [['new', 'New Order'], ['confirmed', 'Confirmed'], ['processing', 'Processing'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']]
export default function Orders() {
  const [rows, setRows] = useState(null); const [q, setQ] = useState(''); const [open, setOpen] = useState(null)
  const load = () => supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  const setStatus = async (o, status) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order? Stock will be added back.')) return
    const { error } = await supabase.from('orders').update({ status }).eq('id', o.id); if (error) return alert(error.message)
    if (status === 'cancelled') for (const i of o.order_items) if (i.product_id) { const { data } = await supabase.from('products').select('stock').eq('id', i.product_id).maybeSingle()
      if (data) await supabase.from('products').update({ stock: data.stock + i.qty }).eq('id', i.product_id) }
    load() }
  const setPay = async (o, payment_status) => { const { error } = await supabase.from('orders').update({ payment_status }).eq('id', o.id); if (error) alert(error.message); load() }
  const shown = (rows || []).filter(o => !q || o.customer_name.toLowerCase().includes(q.toLowerCase()) || o.order_code.toLowerCase().includes(q.toLowerCase()))
  return <div><h2 className="mb-3 text-xl text-wine">Orders</h2><input className="input mb-4" placeholder="Search by customer name or order ID" value={q} onChange={e => setQ(e.target.value)}/>
    {!rows ? <div className="flex justify-center py-16"><div className="spinner"/></div> : shown.length === 0 ? <p className="py-16 text-center text-ink/60">No orders found.</p>
    : shown.map(o => <div key={o.id} className="mb-3 bg-white p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><b>{o.order_code}</b> <span className="text-ink/60">{new Date(o.created_at).toLocaleString('en-IN')}</span>
        <p>{o.customer_name} · <a className="text-wine underline" href={`tel:${o.phone}`}>{o.phone}</a></p></div><b className="text-wine">{inr(o.total)}</b></div>
      <div className="mt-2 flex flex-wrap gap-2"><select className="input w-auto" value={o.status} disabled={o.status === 'cancelled'} onChange={e => setStatus(o, e.target.value)}>{ST.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        <select className="input w-auto" value={o.payment_status} onChange={e => setPay(o, e.target.value)}><option value="pending">Payment: Pending</option><option value="paid">Payment: Received</option><option value="failed">Payment: Failed</option></select>
        <span className="self-center text-xs uppercase text-ink/60">{o.payment_method}</span>
        <a className="self-center text-xs text-green-700 underline" target="_blank" rel="noreferrer" href={`https://wa.me/91${o.phone}?text=${encodeURIComponent(`Hello ${o.customer_name}, your LOVELY CREATION order ${o.order_code} is ${ST.find(s => s[0] === o.status)[1]}.`)}`}>WhatsApp customer</a>
        <button className="ml-auto text-xs underline" onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? 'Hide details' : 'Details'}</button></div>
      {open === o.id && <div className="mt-3 border-t pt-3">{o.order_items.map(i => <p key={i.id}>{i.product_name} × {i.qty} {[i.size, i.colour].filter(Boolean).join(' / ')} — {inr(i.unit_price * i.qty)}</p>)}
        <p className="mt-2"><b>Deliver to:</b> {o.address}, {o.city} – {o.pincode}</p>{o.email && <p>Email: {o.email}</p>}{o.notes && <p>Notes: {o.notes}</p>}</div>}</div>)}</div>
}
