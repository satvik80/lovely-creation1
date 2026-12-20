import { Link } from 'react-router-dom'; import { inr, price, img } from '../lib/supabase'; import { useStore } from '../lib/store.jsx'
export default function ProductCard({ p }) {
  const { wish, toggleWish } = useStore(); const isNew = Date.now() - new Date(p.created_at) < 14 * 864e5
  return <div className="group relative">
    <Link to={`/product/${p.slug}`}>
      <div className="aspect-[3/4] overflow-hidden bg-blush">
        {img(p) ? <img src={img(p)} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
          : <div className="flex h-full items-center justify-center font-serif text-wine/40">LC</div>}
      </div>
      <h3 className="mt-3 text-base">{p.name}</h3>
      <p className="text-sm"><span className="font-medium text-wine">{inr(price(p))}</span>
        {p.sale_price != null && <span className="ml-2 text-ink/50 line-through">{inr(p.price)}</span>}</p>
    </Link>
    <div className="absolute left-2 top-2 flex flex-col gap-1 text-[10px] font-semibold tracking-wider">
      {p.sale_price != null && <span className="bg-wine px-2 py-1 text-white">SALE</span>}
      {isNew && <span className="bg-gold px-2 py-1 text-white">NEW</span>}
      {p.stock === 0 && <span className="bg-ink px-2 py-1 text-white">SOLD OUT</span>}
    </div>
    <button aria-label="Wishlist" onClick={() => toggleWish(p.id)} className="absolute right-2 top-2 h-8 w-8 rounded-full bg-white/90 text-lg text-wine">
      {wish.includes(p.id) ? '♥' : '♡'}</button>
  </div>
}
