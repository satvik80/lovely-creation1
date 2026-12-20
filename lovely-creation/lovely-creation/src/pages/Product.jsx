import { useEffect, useState } from 'react'; import { Link, useNavigate, useParams } from 'react-router-dom'; import { supabase, inr, price } from '../lib/supabase'
import { useStore } from '../lib/store.jsx'; import ProductCard from '../components/ProductCard'
export default function Product() {
  const { slug } = useParams(); const nav = useNavigate(); const { addToCart, settings } = useStore()
  const [p, setP] = useState(undefined); const [rel, setRel] = useState([]); const [size, setSize] = useState(''); const [colour, setColour] = useState(''); const [pic, setPic] = useState(0); const [added, setAdded] = useState(false)
  useEffect(() => { setP(undefined); setPic(0); setSize(''); setColour('')
    supabase.from('products').select('*, categories(slug,name,kind)').eq('slug', slug).eq('is_published', true).maybeSingle().then(({ data }) => {
      setP(data); if (data) { document.title = `${data.name} | LOVELY CREATION`
        const rv = JSON.parse(localStorage.getItem('lc_recent') || '[]').filter(x => x !== data.id); localStorage.setItem('lc_recent', JSON.stringify([data.id, ...rv].slice(0, 8)))
        supabase.from('products').select('*').eq('category_id', data.category_id).eq('is_published', true).neq('id', data.id).limit(4).then(r => setRel(r.data || [])) } }) }, [slug])
  if (p === undefined) return <div className="flex justify-center py-32"><div className="spinner"/></div>
  if (!p) return <p className="py-32 text-center">Product not found. <Link className="text-wine underline" to="/">Go home</Link></p>
  const need = (p.sizes.length && !size) ? 'Please choose a size' : (p.colours.length && !colour) ? 'Please choose a colour' : ''
  const [err, setErr] = [need && added === 'err' ? need : '', setAdded]
  const go = buy => { if (need) return setAdded('err'); addToCart(p, size, colour); buy ? nav('/cart') : setAdded(true) }
  const chip = (v, cur, set) => <button key={v} onClick={() => set(v)} className={`border px-3 py-1.5 text-sm ${cur === v ? 'border-wine bg-wine text-white' : 'border-gold/50'}`}>{v}</button>
  const wa = (settings.whatsapp_number || '').replace(/\D/g, '')
  return <main className="mx-auto max-w-6xl px-4 py-10">
    <div className="grid gap-8 md:grid-cols-2">
      <div><div className="aspect-[3/4] bg-blush">{p.images[pic] && <img src={p.images[pic]} alt={p.name} className="h-full w-full object-cover"/>}</div>
        <div className="mt-2 flex gap-2">{p.images.map((u, i) => <img key={u} src={u} alt="" onClick={() => setPic(i)} className={`h-16 w-16 cursor-pointer object-cover ${i === pic ? 'ring-2 ring-wine' : ''}`}/>)}</div></div>
      <div><p className="text-xs tracking-widest text-gold">{p.categories?.name?.toUpperCase()}</p><h1 className="mt-1 text-3xl text-wine">{p.name}</h1>
        <p className="mt-3 text-2xl">{inr(price(p))}{p.sale_price != null && <span className="ml-3 text-base text-ink/50 line-through">{inr(p.price)}</span>}</p>
        <p className="mt-4 whitespace-pre-line text-ink/80">{p.description}</p>
        {p.sizes.length > 0 && <div className="mt-5"><p className="mb-2 text-sm font-medium">Size</p><div className="flex flex-wrap gap-2">{p.sizes.map(s => chip(s, size, setSize))}</div></div>}
        {p.colours.length > 0 && <div className="mt-5"><p className="mb-2 text-sm font-medium">Colour</p><div className="flex flex-wrap gap-2">{p.colours.map(s => chip(s, colour, setColour))}</div></div>}
        {err && <p className="mt-3 text-sm text-red-700">{err}</p>}
        {p.stock === 0 ? <p className="mt-6 font-medium text-red-700">Sold out</p> : <>
          {p.stock <= 5 && <p className="mt-4 text-sm text-wine">Only {p.stock} left</p>}
          <div className="mt-6 flex gap-3"><button className="btn-line flex-1" onClick={() => go(false)}>{added === true ? 'ADDED ✓' : 'ADD TO CART'}</button><button className="btn-wine flex-1" onClick={() => go(true)}>BUY NOW</button></div></>}
        {wa && <a className="mt-4 inline-block text-sm text-green-700 underline" target="_blank" rel="noreferrer"
          href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi, is "${p.name}" available? ${location.href}`)}`}>Ask about this product on WhatsApp</a>}
      </div></div>
    {rel.length > 0 && <section className="mt-16"><h2 className="mb-6 text-2xl text-wine">You may also like</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{rel.map(r => <ProductCard key={r.id} p={r}/>)}</div></section>}
  </main>
}
