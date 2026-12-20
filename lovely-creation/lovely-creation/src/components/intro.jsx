import { useEffect, useState } from 'react'
const seen = () => { try { return sessionStorage.getItem('lc_intro') } catch { return '1' } }
const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const Word = ({ text, start, size }) => <div className={`flex justify-center ${size}`}>{text.split('').map((c, i) =>
  <span key={i} className="lc-letter" style={{ animationDelay: `${start + i * 0.07}s` }}>{c}</span>)}</div>
export default function Intro() {
  const [phase, setPhase] = useState(() => (seen() || reduce() ? 'done' : 'show'))
  useEffect(() => { if (phase === 'done') return
    try { sessionStorage.setItem('lc_intro', '1') } catch {}
    const a = setTimeout(() => setPhase('leave'), 3600), b = setTimeout(() => setPhase('done'), 4500)
    return () => { clearTimeout(a); clearTimeout(b) } }, [])
  if (phase === 'done') return null
  const skip = () => { setPhase('leave'); setTimeout(() => setPhase('done'), 900) }
  return <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-wine text-gold ${phase === 'leave' ? 'lc-leave' : ''}`}>
    <style>{`
      @keyframes lcDraw{from{stroke-dashoffset:300}to{stroke-dashoffset:0}}
      @keyframes lcUp{from{opacity:0;transform:translateY(24px) scale(.9)}to{opacity:1;transform:none}}
      @keyframes lcFade{from{opacity:0}to{opacity:1}}
      @keyframes lcLine{from{width:0}to{width:min(70vw,260px)}}
      @keyframes lcTwinkle{0%,100%{opacity:0;transform:scale(0)}50%{opacity:1;transform:scale(1)}}
      @keyframes lcLeave{to{transform:translateY(-100%)}}
      .lc-letter{opacity:0;animation:lcUp .7s ease-out forwards}
      .lc-ring{stroke-dasharray:300;stroke-dashoffset:300;animation:lcDraw 1.4s ease-out .1s forwards}
      .lc-mono{opacity:0;animation:lcFade .8s ease-out 1s forwards}
      .lc-line{height:1px;background:#B8924A;width:0;animation:lcLine 1s ease-out 1.9s forwards}
      .lc-tag{opacity:0;animation:lcFade 1s ease-out 2.4s forwards}
      .lc-star{position:absolute;width:6px;height:6px;border-radius:9999px;background:#E9CF9B;opacity:0;animation:lcTwinkle 2.2s ease-in-out infinite}
      .lc-leave{animation:lcLeave .9s cubic-bezier(.7,0,.3,1) forwards}`}</style>
    {[[12, 18, 0], [80, 22, .6], [22, 70, 1.1], [72, 76, .3], [50, 10, 1.5], [90, 55, .9], [8, 48, 1.8]].map(([x, y, d], i) =>
      <span key={i} className="lc-star" style={{ left: x + '%', top: y + '%', animationDelay: d + 's' }}/>)}
    <svg width="96" height="96" viewBox="0 0 100 100" className="mb-6"><circle className="lc-ring" cx="50" cy="50" r="46" fill="none" stroke="#B8924A" strokeWidth="1.5"/>
      <text className="lc-mono" x="50" y="60" textAnchor="middle" fontSize="30" fill="#B8924A" fontFamily="Playfair Display, serif">LC</text></svg>
    <Word text="LOVELY" start={0.5} size="font-serif text-4xl tracking-[.25em] sm:text-6xl"/>
    <Word text="CREATION" start={1.0} size="mt-1 font-serif text-3xl tracking-[.3em] text-white sm:text-5xl"/>
    <div className="lc-line mt-6"/>
    <p className="lc-tag mt-4 px-6 text-center text-[11px] tracking-[.35em] text-blush sm:text-xs">STYLE THAT DEFINES YOU</p>
    <button onClick={skip} className="absolute bottom-6 right-6 text-xs tracking-widest text-white/60 underline">SKIP</button>
  </div>
}
