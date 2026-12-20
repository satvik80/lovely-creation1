import { useEffect, useState } from 'react'; import { NavLink, Navigate, Route, Routes } from 'react-router-dom'; import { supabase } from '../../lib/supabase'
import Overview from './Overview'; import Products from './Products'; import Orders from './Orders'; import SettingsPage from './SettingsPage'
function Login({ onDone }) {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const go = async e => { e.preventDefault(); setBusy(true); setErr('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
    if (error) { setBusy(false); return setErr(error.message) }
    await onDone(data.session); setBusy(false) }
  return <div className="flex min-h-screen items-center justify-center bg-blush px-4"><form onSubmit={go} className="w-full max-w-sm space-y-4 bg-white p-8 shadow">
    <h1 className="text-center text-2xl text-wine">Owner Login</h1><p className="text-center text-xs tracking-widest text-gold">LOVELY CREATION</p>
    <input className="input" type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}/>
    <input className="input" type="password" required placeholder="Password" value={pw} onChange={e => setPw(e.target.value)}/>
    {err && <p className="text-sm text-red-700">{err}</p>}<button disabled={busy} className="btn-wine w-full">{busy ? 'Please wait…' : 'LOGIN'}</button></form></div>
}
export default function AdminApp() {
  const [state, setState] = useState('loading') // loading | out | denied | error | ok
  const [why, setWhy] = useState('')
  const check = async session => {
    if (!session) return setState('out')
    const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle()
    if (error) { setWhy(error.message); return setState('error') }
    setState(data ? 'ok' : 'denied') }
  useEffect(() => { supabase.auth.getSession().then(({ data }) => check(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_OUT') setTimeout(() => setState('out'), 0) }); return () => sub.subscription.unsubscribe() }, [])
  if (state === 'loading') return <div className="flex min-h-screen items-center justify-center"><div className="spinner"/></div>
  if (state === 'out') return <Login onDone={check}/>
  if (state === 'error') return <div className="p-16 text-center"><p>Could not check owner access: {why}</p><button className="btn-wine mt-4" onClick={() => supabase.auth.signOut()}>Log out</button></div>
  if (state === 'denied') return <div className="p-16 text-center"><p>This account is not an owner account. Add this email to admin_users in Supabase.</p><button className="btn-wine mt-4" onClick={() => supabase.auth.signOut()}>Log out</button></div>
  const tab = ({ isActive }) => `px-4 py-3 text-sm ${isActive ? 'border-b-2 border-wine font-medium text-wine' : 'text-ink/70'}`
  return <div className="min-h-screen bg-cream"><header className="bg-white shadow-sm"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-3">
    <b className="font-serif text-wine">LOVELY CREATION · Owner</b><div className="flex gap-4 text-sm"><a href="/" className="underline">View shop</a>
      <button className="underline" onClick={() => supabase.auth.signOut()}>Log out</button></div></div>
    <nav className="mx-auto flex max-w-6xl overflow-x-auto px-2"><NavLink end to="/admin" className={tab}>Overview</NavLink><NavLink to="/admin/products" className={tab}>Products</NavLink>
      <NavLink to="/admin/orders" className={tab}>Orders</NavLink><NavLink to="/admin/settings" className={tab}>Shop Details</NavLink></nav></header>
    <div className="mx-auto max-w-6xl px-4 py-6"><Routes><Route path="/admin" element={<Overview/>}/><Route path="/admin/products" element={<Products/>}/>
      <Route path="/admin/orders" element={<Orders/>}/><Route path="/admin/settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/admin" replace/>}/></Routes></div></div>
}
