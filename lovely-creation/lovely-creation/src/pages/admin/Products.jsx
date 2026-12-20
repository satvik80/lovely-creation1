import { useEffect, useState } from 'react'; import { supabase, inr } from '../../lib/supabase'
const empty = { name: '', description: '', category_id: '', price: '', sale_price: '', sizes: '', colours: '', stock: 0, is_featured: false, is_best_seller: false, is_published: true, images: [] }
const list = s => s.split(',').map(x => x.trim()).filter(Boolean)
const slugify = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 6)
const shrink = file => new Promise(res => { const im = new Image(); im.onload = () => { const r = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas')
  c.width = im.width * r; c.height = im.height * r; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(b => res(b), 'image/jpeg', 0.82) }; im.src = URL.createObjectURL(file) })
export default function Products() {
  const [rows, setRows] = useState(null); const [cats, setCats] = useState([]); const [f, setF] = useState(null); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  const load = async () => { const [p, c] = await Promise.all([supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }), supabase.from('categories').select('*').order('kind').order('sort')])
    setRows(p.data || []); setCats(c.data || []) }
  useEffect(() => { load() }, [])
  const edit = p => setF(p ? { ...p, sale_price: p.sale_price ?? '', sizes: p.sizes.join(', '), colours: p.colours.join(', ') } : { ...empty })
  const up = async e => { setBusy(true); setMsg(''); const urls = []
    for (const file of e.target.files) { const blob = await shrink(file), path = `${crypto.randomUUID()}.jpg`
      const { error } = await supabase.storage.from('product-images').upload(path, blob, { contentType: 'image/jpeg' })
      if (error) { setMsg('Upload failed: ' + error.message); break } urls.push(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl) }
    setF(x => ({ ...x, images: [...x.images, ...urls] })); setBusy(false); e.target.value = '' }
  const save = async e => { e.preventDefault(); setBusy(true); setMsg('')
    const row = { name: f.name.trim(), description: f.description, category_id: f.category_id, price: +f.price, sale_price: f.sale_price === '' ? null : +f.sale_price,
      sizes: list(f.sizes), colours: list(f.colours), stock: parseInt(f.stock) || 0, is_featured: f.is_featured, is_best_seller: f.is_best_seller, is_published: f.is_published, images: f.images }
    const { error } = f.id ? await supabase.from('products').update(row).eq('id', f.id) : await supabase.from('products').insert({ ...row, slug: slugify(row.name) })
    setBusy(false); if (error) return setMsg(error.message); setF(null); load() }
  const toggle = async p => { await supabase.from('products').update({ is_published: !p.is_published }).eq('id', p.id); load() }
  const del = async p => { if (!window.confirm(`Delete "${p.name}" permanently? Old orders will keep its name.`)) return
    const { error } = await supabase.from('products').delete().eq('id', p.id); if (error) alert(error.message); load() }
  const s = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  if (f) return <form onSubmit={save} className="mx-auto max-w-2xl space-y-3 bg-white p-5"><h2 className="text-xl text-wine">{f.id ? 'Edit Product' : 'Add New Product'}</h2>
    <label className="block text-sm">Category<select required className="input" value={f.category_id} onChange={s('category_id')}><option value="">Select…</option>
      {cats.map(c => <option key={c.id} value={c.id}>{c.kind === 'clothing' ? 'Clothing' : 'Jewellery'} – {c.name}</option>)}</select></label>
    <label className="block text-sm">Product name<input required className="input" value={f.name} onChange={s('name')}/></label>
    <label className="block text-sm">Description<textarea rows={4} className="input" value={f.description} onChange={s('description')}/></label>
    <div className="grid grid-cols-3 gap-3"><label className="text-sm">Price ₹<input required type="number" min="0" className="input" value={f.price} onChange={s('price')}/></label>
      <label className="text-sm">Discounted ₹<input type="number" min="0" className="input" value={f.sale_price} onChange={s('sale_price')}/></label>
      <label className="text-sm">Stock<input required type="number" min="0" className="input" value={f.stock} onChange={s('stock')}/></label></div>
    <label className="block text-sm">Sizes (comma separated, e.g. S, M, L, XL)<input className="input" value={f.sizes} onChange={s('sizes')}/></label>
    <label className="block text-sm">Colours (comma separated, e.g. Red, Black)<input className="input" value={f.colours} onChange={s('colours')}/></label>
    <div className="text-sm">Photos (from phone or computer)<input type="file" accept="image/*" multiple onChange={up} className="mt-1 block"/>
      <div className="mt-2 flex flex-wrap gap-2">{f.images.map((u, i) => <div key={u} className="relative"><img src={u} alt="" className="h-20 w-16 object-cover"/>
        <button type="button" onClick={() => setF({ ...f, images: f.images.filter(x => x !== u) })} className="absolute right-0 top-0 bg-black/70 px-1 text-white">×</button>{i === 0 && <span className="absolute bottom-0 left-0 bg-gold px-1 text-[9px] text-white">MAIN</span>}</div>)}</div></div>
    <div className="flex flex-wrap gap-4 text-sm"><label><input type="checkbox" checked={f.is_featured} onChange={s('is_featured')}/> Featured / Trending</label>
      <label><input type="checkbox" checked={f.is_best_seller} onChange={s('is_best_seller')}/> Best seller</label><label><input type="checkbox" checked={f.is_published} onChange={s('is_published')}/> Show on website</label></div>
    {msg && <p className="text-sm text-red-700">{msg}</p>}
    <div className="flex gap-3"><button disabled={busy} className="btn-wine">{busy ? 'Please wait…' : 'SAVE PRODUCT'}</button><button type="button" className="btn-line" onClick={() => setF(null)}>Cancel</button></div></form>
  return <div><div className="mb-4 flex items-center justify-between"><h2 className="text-xl text-wine">Products</h2><button className="btn-wine" onClick={() => edit(null)}>+ ADD PRODUCT</button></div>
    {!rows ? <div className="flex justify-center py-16"><div className="spinner"/></div> : rows.length === 0 ? <p className="py-16 text-center text-ink/60">No products yet. Click “Add Product” to start.</p>
    : <div className="space-y-2">{rows.map(p => <div key={p.id} className="flex items-center gap-3 bg-white p-3">
      <div className="h-16 w-12 shrink-0 bg-blush">{p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover"/>}</div>
      <div className="min-w-0 flex-1 text-sm"><p className="truncate font-medium">{p.name}</p><p className="text-ink/60">{p.categories?.name} · {inr(p.sale_price ?? p.price)} · Stock {p.stock}</p>
        {!p.is_published && <span className="text-xs text-red-700">Hidden</span>}</div>
      <div className="flex flex-col gap-1 text-xs sm:flex-row sm:gap-3"><button className="underline" onClick={() => edit(p)}>Edit</button><button className="underline" onClick={() => toggle(p)}>{p.is_published ? 'Hide' : 'Publish'}</button>
        <button className="text-red-700 underline" onClick={() => del(p)}>Delete</button></div></div>)}</div>}</div>
}
