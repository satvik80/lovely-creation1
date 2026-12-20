import { useEffect, useMemo, useState } from 'react'; import { useSearchParams } from 'react-router-dom'; import { supabase, price } from '../lib/supabase'
import ProductCard from '../components/ProductCard'; import { useStore } from '../lib/store.jsx'
export default function Shop({ kind, mode, title }) {
  const [items, setItems] = useState(null); const [cats, setCats] = useState([]); const { wish } = useStore()
  const [sp, setSp] = useSearchParams(); const [f, setF] = useState({ q: '', size: '', colour: '', max: '', sort: 'new' })
  const cat = sp.get('cat') || ''; const onlyWish = sp.get('wish') === '1'
  useEffect(() => { setItems(null)
    supabase.from('products').select('*, categories(slug,name,kind)').eq('is_published', true).order('created_at', { ascending: false }).then(({ data }) => setItems(data || []))
    supabase.from('categories').select('*').order('sort').then(({ data }) => setCats(data || [])) }, [])
  const base = useMemo(() => (items || []).filter(p => (kind ? p.categories?.kind === kind : true) && (mode === 'best' ? p.is_best_seller : true)
    && (onlyWish ? wish.includes(p.id) : true)), [items, kind, mode, onlyWish, wish])
  const sizes = [...new Set(base.flatMap(p => p.sizes))], colours = [...new Set(base.flatMap(p => p.colours))]
  const shown = base.filter(p => (!cat || p.categories?.slug === cat) && (!f.size || p.sizes.includes(f.size)) && (!f.colour || p.colours.includes(f.colour))
    && (!f.max || price(p) <= +f.max) && (!f.q || p.name.toLowerCase().includes(f.q.toLowerCase())))
    .sort((a, b) => f.sort === 'low' ? price(a) - price(b) : f.sort === 'high' ? price(b) - price(a) : 0)
  const set = k => e => setF({ ...f, [k]: e.target.value })
  return <main className="mx-auto max-w-7xl px-4 py-10">
    <h1 className="text-3xl text-wine md:text-4xl">{onlyWish ? 'My Wishlist' : title}</h1>
    <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-6">
      <input className="input col-span-2" placeholder="Search products" value={f.q} onChange={set('q')}/>
      {kind && <select className="input" value={cat} onChange={e => setSp(e.target.value ? { cat: e.target.value } : {})}><option value="">All categories</option>
        {cats.filter(c => c.kind === kind).map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>}
      {sizes.length > 0 && <select className="input" value={f.size} onChange={set('size')}><option value="">Any size</option>{sizes.map(s => <option key={s}>{s}</option>)}</select>}
      <select className="input" value={f.colour} onChange={set('colour')}><option value="">Any colour</option>{colours.map(s => <option key={s}>{s}</option>)}</select>
      <select className="input" value={f.max} onChange={set('max')}><option value="">Any price</option>{[500, 1000, 2000, 5000].map(n => <option key={n} value={n}>Under ₹{n}</option>)}</select>
      <select className="input" value={f.sort} onChange={set('sort')}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
    </div>
    {!items ? <div className="flex justify-center py-24"><div className="spinner"/></div>
      : shown.length === 0 ? <p className="py-24 text-center text-ink/60">No products found.</p>
      : <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{(mode === 'new' ? shown.slice(0, 24) : shown).map(p => <ProductCard key={p.id} p={p}/>)}</div>}
  </main>
}
