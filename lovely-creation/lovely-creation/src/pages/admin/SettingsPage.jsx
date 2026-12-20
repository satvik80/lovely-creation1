import { useEffect, useState } from 'react'; import { supabase } from '../../lib/supabase'
const F = [['phone', 'Shop phone number'], ['whatsapp_number', 'WhatsApp number with country code (e.g. 91XXXXXXXXXX)'], ['upi_id', 'UPI ID for payments'], ['instagram_url', 'Instagram page link (e.g. https://instagram.com/yourshop)'], ['google_review_url', 'Google review link (from Google Business Profile > Ask for reviews)'],
  ['opening_hours', 'Opening hours (e.g. Mon–Sat 10 AM – 9 PM)'], ['address', 'Shop address'], ['maps_embed_url', 'Google Maps embed link (Maps > Share > Embed a map > copy the src="…" link)']]
export default function SettingsPage() {
  const [v, setV] = useState(null); const [msg, setMsg] = useState('')
  useEffect(() => { supabase.from('store_settings').select('*').then(({ data }) => setV(Object.fromEntries((data || []).map(r => [r.key, r.value])))) }, [])
  const save = async e => { e.preventDefault(); const { error } = await supabase.from('store_settings').upsert(F.map(([k]) => ({ key: k, value: v[k] || '' })))
    setMsg(error ? error.message : 'Saved ✓') }
  if (!v) return <div className="flex justify-center py-16"><div className="spinner"/></div>
  return <form onSubmit={save} className="mx-auto max-w-xl space-y-3 bg-white p-5"><h2 className="text-xl text-wine">Shop Details</h2>
    {F.map(([k, t]) => <label key={k} className="block text-sm">{t}<input className="input" value={v[k] || ''} onChange={e => setV({ ...v, [k]: e.target.value })}/></label>)}
    <button className="btn-wine">SAVE</button>{msg && <p className="text-sm">{msg}</p>}</form>
}
