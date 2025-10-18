import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import slide1 from '../assets/onbording/slide1.svg'
import slide2 from '../assets/onbording/slide2.svg'
import slide3 from '../assets/onbording/slide3.svg'

export default function Onboarding() {
  const navigate = useNavigate()
  const slides = [
    { title: 'Servicios cercanos, al alcance de tu mano', desc: 'Encuentra profesionales, alojamientos y experiencias en tu ciudad y alrededores.', img: slide1 },
    { title: 'Compra o alquila fácil y seguro', desc: 'Explora propiedades, compara precios y contacta a afiliados verificados en minutos.', img: slide2 },
    { title: 'Reserva y paga cuando estés listo', desc: 'Organiza tus servicios y pedidos desde el móvil. Todo en un solo lugar.', img: slide3 },
  ]
  const [step, setStep] = useState(0)
  const next = () => setStep((s) => Math.min(s + 1, slides.length - 1))
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  const { title, desc, img } = slides[step]
  return (
    <div className="screen" style={{ display: 'grid', alignContent: 'center' }}>
      <h1 className="title" style={{ textAlign: 'center' }}>{title}</h1>
      <p className="subtitle" style={{ textAlign: 'center' }}>{desc}</p>

      <div className="card" style={{ minHeight: 180, display: 'grid', placeItems: 'center' }}>
        <img src={img} alt="onboarding" style={{ width: '100%', maxWidth: 480, borderRadius: 12 }} />
      </div>

      {/* Indicadores */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
        {slides.map((_, i) => (
          <span key={i} style={{ width: 8, height: 8, borderRadius: 999, background: i === step ? 'var(--primary)' : '#e5e7eb', display: 'inline-block' }} />
        ))}
      </div>

      {/* Controles */}
      <div className="stack" style={{ marginTop: 16 }}>
        {step > 0 && <button className="btn secondary" onClick={prev}>Atrás</button>}
        {step < slides.length - 1 ? (
          <button className="btn" onClick={next}>Siguiente</button>
        ) : (
          <button className="btn" onClick={() => navigate('/home')}>Comenzar</button>
        )}
      </div>
    </div>
  )
}