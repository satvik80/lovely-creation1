import { useEffect, useState } from 'react'; import { Link } from 'react-router-dom'; import { supabase, inr } from '../../lib/supabase'
export default function Overview() {
  const [d, setD] = useState(null)
  useEffect(() => { (async () => {
    const [p, o, it] = await Promise.all([supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }), supabase.from('order_items').select('product_name, qty, orders(status)')])
    const orders = o.data || [], live = orders.filter(x => x.status !== 'cancelled'), tally = {}
    ;(it.data || []).filter(x => x.orders?.status !== 'cancelled').forEach(x => tally[x.product_name] = (tally[x.product_name] || 0) + x.qty)
    setD({ products: p.count || 0, orders: orders.length, sales: live.reduce((s, x) => s + +x.total, 0), pending: orders.filter(x => x.status === 'new').length,
      recent: orders.slice(0, 5), best: Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 5) }) })() }, [])
  if (!d) return <div className="flex justify-center py-20"><div className="spinner"/></div>
  const Card = ({ t, v }) => <div className="border border-gold/40 bg-white p-4"><p className="text-xs text-ink/60">{t}</p><p className="mt-1 font-serif text-2xl text-wine">{v}</p></div>
  return <div><div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Card t="Total Products" v={d.products}/><Card t="Total Orders" v={d.orders}/>
    <Card t="Total Sales (excl. cancelled)" v={inr(d.sales)}/><Card t="New / Pending Orders" v={d.pending}/></div>
    <div className="mt-6 grid gap-6 md:grid-cols-2">
      <section className="bg-white p-4"><h2 className="mb-2 text-lg">Recent Orders</h2>{d.recent.length === 0 && <p className="text-sm text-ink/60">No orders yet.</p>}
        {d.recent.map(o => <p key={o.id} className="flex justify-between border-b py-2 text-sm"><span>{o.order_code} · {o.customer_name}</span><span>{inr(o.total)}</span></p>)}
        <Link to="/admin/orders" className="mt-2 inline-block text-sm text-wine underline">All orders</Link></section>
      <section className="bg-white p-4"><h2 className="mb-2 text-lg">Best-Selling Products</h2>{d.best.length === 0 && <p className="text-sm text-ink/60">No sales yet.</p>}
        {d.best.map(([n, q]) => <p key={n} className="flex justify-between border-b py-2 text-sm"><span>{n}</span><span>{q} sold</span></p>)}</section></div></div>
}
