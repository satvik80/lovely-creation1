import { useEffect, useState } from 'react'; import { Link } from 'react-router-dom'; import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'; import { useStore } from '../lib/store.jsx'
function Row({ title, items, to }) {
  if (!items.length) return null
  return <section className="mx-auto mt-16 max-w-7xl px-4"><div className="mb-6 flex items-end justify-between">
    <h2 className="text-2xl text-wine md:text-3xl">{title}</h2><Link to={to} className="text-sm text-gold underline">View all</Link></div>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map(p => <ProductCard key={p.id} p={p}/>)}</div></section>
}
export default function Home() {
  const [all, setAll] = useState(null); const { settings } = useStore()
  useEffect(() => { supabase.from('products').select('*, categories(slug,name,kind)').eq('is_published', true).order('created_at', { ascending: false })
    .then(({ data }) => setAll(data || [])) }, [])
  if (!all) return <div className="flex justify-center py-32"><div className="spinner"/></div>
  const k = x => all.filter(p => p.categories?.kind === x)
  return <main>
    <section className="bg-gradient-to-br from-blush via-cream to-blush px-4 py-20 text-center md:py-32">
      <p className="text-xs tracking-[.4em] text-gold">GWALIOR'S BOUTIQUE</p>
      <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold text-wine md:text-6xl">STYLE THAT DEFINES YOU</h1>
      <p className="mx-auto mt-4 max-w-xl text-ink/70">Discover beautiful fashion and jewellery that makes every moment special.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/clothing" className="btn-wine">SHOP WOMEN'S FASHION</Link><Link to="/jewellery" className="btn-line">EXPLORE JEWELLERY</Link></div>
    </section>
    <Row title="New Arrivals" items={all.slice(0, 4)} to="/new"/>
    <Row title="Trending Clothing" items={k('clothing').filter(p => p.is_featured).slice(0, 4)} to="/clothing"/>
    <Row title="Best-Selling Jewellery" items={k('jewellery').filter(p => p.is_best_seller).slice(0, 4)} to="/jewellery"/>
    <section className="mx-auto mt-16 grid max-w-7xl gap-4 px-4 md:grid-cols-3">
      {[['Kurtis & Suits', '/clothing?cat=kurtis'], ['Sarees', '/clothing?cat=sarees'], ['Bridal Jewellery', '/jewellery?cat=bridal-jewellery']].map(([t, to]) =>
        <Link key={t} to={to} className="flex h-40 items-center justify-center border border-gold/50 bg-blush font-serif text-2xl text-wine transition hover:bg-wine hover:text-white">{t}</Link>)}
    </section>
    <section className="mx-auto mt-16 max-w-3xl px-4 text-center"><h2 className="text-2xl text-wine">Visit Our Store</h2>
      <p className="mt-2">{settings.address || 'Saraswati Nagar, Gwalior, Madhya Pradesh, India'}</p>
      {settings.opening_hours && <p className="text-ink/70">{settings.opening_hours}</p>}<Link to="/contact" className="btn-line mt-4">Contact &amp; Map</Link></section>
  </main>
}
