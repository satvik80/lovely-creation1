import { useStore } from '../lib/store.jsx'
export default function Contact() {
  const { settings: s } = useStore(); const wa = (s.whatsapp_number || '').replace(/\D/g, '')
  return <main className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl text-wine">Contact Us</h1>
    <div className="mt-6 space-y-2"><p><b>LOVELY CREATION</b></p><p>{s.address}</p>
      {s.opening_hours && <p>Hours: {s.opening_hours}</p>}
      {s.phone && <p>Phone: <a className="text-wine underline" href={`tel:${s.phone}`}>{s.phone}</a></p>}
      {wa && <p><a className="text-wine underline" target="_blank" rel="noreferrer" href={`https://wa.me/${wa}`}>Chat on WhatsApp</a></p>}
      {s.instagram_url && <p><a className="text-wine underline" target="_blank" rel="noreferrer" href={s.instagram_url}>Instagram</a></p>}
      {!s.phone && !wa && <p className="text-sm text-ink/60">Contact details are being updated.</p>}</div>
    {s.maps_embed_url && <iframe title="Map" src={s.maps_embed_url} loading="lazy" className="mt-6 h-80 w-full border-0"/>}</main>
}
