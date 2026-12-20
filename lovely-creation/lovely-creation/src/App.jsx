import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'; import { useState } from 'react'; import { useStore } from './lib/store.jsx'
import Home from './pages/Home'; import Shop from './pages/Shop'; import Product from './pages/Product'; import Cart from './pages/Cart'
import Intro from './components/Intro'; import AdminApp from './pages/admin/AdminApp'; import OrderSuccess from './pages/OrderSuccess'; import Contact from './pages/Contact'
const links = [['/', 'Home'], ['/clothing', "Women's Clothing"], ['/jewellery', 'Artificial Jewellery'], ['/new', 'New Arrivals'], ['/best', 'Best Sellers'], ['/contact', 'Contact Us']]
function Storefront() {
  const { count, settings, wish } = useStore(); const [open, setOpen] = useState(false); 
  const wa = (settings.whatsapp_number || '').replace(/\D/g, '')
  const url = u => u && (/^https?:/.test(u) ? u : 'https://' + u); const ig = url(settings.instagram_url), rv = url(settings.google_review_url)
  return <div className="min-h-screen"><Intro/>
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <button className="text-2xl md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <Link to="/" className="text-center font-serif text-xl font-bold tracking-widest text-wine md:text-2xl">LOVELY CREATION</Link>
        <nav className="hidden gap-6 text-sm md:flex">{links.map(([to, t]) => <NavLink key={to} to={to} end className={({ isActive }) => isActive ? 'text-wine font-medium' : 'hover:text-wine'}>{t}</NavLink>)}</nav>
        <div className="flex items-center gap-4 text-xl">
          <Link to="/clothing?wish=1" aria-label="Wishlist" className="relative">♡{wish.length > 0 && <b className="absolute -right-2 -top-1 text-[10px] text-wine">{wish.length}</b>}</Link>
          <Link to="/cart" aria-label="Cart" className="relative">🛍{count > 0 && <b className="absolute -right-3 -top-2 rounded-full bg-wine px-1.5 text-[10px] text-white">{count}</b>}</Link>
        </div>
      </div>
      {open && <nav className="flex flex-col gap-3 border-t border-gold/20 px-4 py-4 text-sm md:hidden">
        {links.map(([to, t]) => <Link key={to} to={to} onClick={() => setOpen(false)}>{t}</Link>)}</nav>}
    </header>
    <Routes>
      <Route path="/" element={<Home/>}/><Route path="/clothing" element={<Shop kind="clothing" title="Women's Clothing"/>}/>
      <Route path="/jewellery" element={<Shop kind="jewellery" title="Artificial Jewellery"/>}/>
      <Route path="/new" element={<Shop mode="new" title="New Arrivals"/>}/><Route path="/best" element={<Shop mode="best" title="Best Sellers"/>}/>
      <Route path="/product/:slug" element={<Product/>}/><Route path="/cart" element={<Cart/>}/>
      <Route path="/order-success" element={<OrderSuccess/>}/><Route path="/contact" element={<Contact/>}/>
      <Route path="*" element={<div className="p-20 text-center">Page not found. <Link className="text-wine underline" to="/">Go home</Link></div>}/>
    </Routes>
    <footer className="mt-20 bg-wine px-4 py-10 text-center text-sm text-white/90">
      <p className="font-serif text-xl tracking-widest">LOVELY CREATION</p><p className="mt-2">Saraswati Nagar, Gwalior, Madhya Pradesh</p>
      {(ig || rv) && <div className="mt-6"><p className="font-serif text-lg">Love shopping with us?</p>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {ig && <a href={ig} target="_blank" rel="noreferrer" className="border border-gold px-5 py-2.5 text-sm hover:bg-gold hover:text-white">Follow us on Instagram</a>}
          {rv && <a href={rv} target="_blank" rel="noreferrer" className="bg-gold px-5 py-2.5 text-sm text-white hover:bg-white hover:text-wine">★ Leave a Google Review</a>}</div></div>}
      <p className="mt-4 text-white/60">© {new Date().getFullYear()} LOVELY CREATION</p>
    </footer>
    {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent('Hello LOVELY CREATION, I need help with...')}`} target="_blank" rel="noreferrer"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-2xl text-white shadow-lg" aria-label="WhatsApp">💬</a>}
  </div>
}

export default function App() { return useLocation().pathname.startsWith('/admin') ? <AdminApp/> : <Storefront/> }
