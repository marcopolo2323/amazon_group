import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Screen from '../components/Screen'
import Card from '../components/Card'
import { FiHome, FiMapPin, FiTruck, FiCoffee, FiMusic, FiShoppingBag, FiBriefcase, FiTag, FiGift, FiDroplet, FiLogIn } from 'react-icons/fi'
import slide1 from '../assets/onbording/slide1.svg'
import slide2 from '../assets/onbording/slide2.svg'
import slide3 from '../assets/onbording/slide3.svg'

export default function Home() {
  const items = [
    { label: 'Casas', path: '/filter?category=Casas', Icon: FiHome },
    { label: 'Agua', path: '/filter?category=Agua', Icon: FiDroplet },
    { label: 'Taxis', path: '/filter?category=Taxi', Icon: FiTruck },
    { label: 'Hoteles', path: '/filter?category=Hoteles', Icon: FiHome },
    { label: 'Lugares Turisticos', path: '/filter?category=Lugares', Icon: FiMapPin },
    { label: 'Restaurantes', path: '/filter?category=Restaurantes', Icon: FiCoffee },
    { label: 'Discotecas', path: '/filter?category=Discotecas', Icon: FiMusic },
    { label: 'Decoración para fiestas', path: '/filter?category=Decoración para fiestas', Icon: FiGift },
    { label: 'Zapatos', path: '/filter?category=Zapatos', Icon: FiShoppingBag },
    { label: 'Ropa', path: '/filter?category=Ropa', Icon: FiTag },
    { label: 'Servicios', path: '/categories', Icon: FiBriefcase },
  ]
  // Banner/Hero rotativo con CTA por categoría
  const slides = [
    { title: 'Servicios cercanos', desc: 'Profesionales y experiencias en tu ciudad', img: slide1, cta: { label: 'Explorar', href: '/filter' } },
    { title: 'Casas y alquileres', desc: 'Encuentra tu próximo hogar', img: slide2, cta: { label: 'Ver casas', href: '/filter?category=Casas' } },
    { title: 'Viajes y turismo', desc: 'Paquetes para tu próxima aventura', img: slide3, cta: { label: 'Ver paquetes', href: '/filter?category=Paquetes%20tur%C3%ADsticos' } },
  ]
  const [heroStep, setHeroStep] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setHeroStep((s) => (s + 1) % slides.length), 5000)
    return () => clearInterval(id)
  }, [])
  return (
    <Screen title="Explora categorías">
      <div style={{ position: 'relative' }}>
        <Link to="/login" className="icon-btn" title="Iniciar sesión" style={{ position: 'absolute', top: 8, right: 8 }}>
          <FiLogIn />
        </Link>
        {/* Banner/Hero rotativo */}
        <div className="home-hero card" style={{ display: 'grid', gap: 12, alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>{slides[heroStep].title}</h2>
            <p className="subtitle" style={{ marginBottom: 8 }}>{slides[heroStep].desc}</p>
            <Link to={slides[heroStep].cta.href} className="btn" style={{ width: 'auto' }}>{slides[heroStep].cta.label}</Link>
          </div>
          <div className="hero-media" style={{ display: 'grid', placeItems: 'center' }}>
            <img src={slides[heroStep].img} alt="banner" style={{ width: '100%', maxWidth: 480, borderRadius: 12 }} />
          </div>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
            {slides.map((_, i) => (
              <span key={i} style={{ width: 8, height: 8, borderRadius: 999, background: i === heroStep ? 'var(--primary)' : '#e5e7eb', display: 'inline-block' }} />
            ))}
          </div>
        </div>
        <div className="icon-grid">
          {items.map(({ label, path, Icon }) => (
            <Link key={label} to={path} className="icon-item">
              <Card size="sm" style={{ width: '100%' }}>
                <Icon className="icon" />
                <div style={{ fontSize: 12 }}>{label}</div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </Screen>
  )
}