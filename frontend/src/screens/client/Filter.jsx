import { useLocation, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Screen from '../../components/Screen'
import Input from '../../components/Input'
import Card from '../../components/Card'
import { FiMapPin, FiDollarSign, FiSliders, FiImage, FiHome, FiDroplet, FiUsers, FiStar } from 'react-icons/fi'
import { useServiceStore } from '../../stores/services'

export default function Filter() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const initialCategory = params.get('category') || ''

  const { services, fetch, loading } = useServiceStore()
  const [loc, setLoc] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minRating, setMinRating] = useState('') // 0..5
  const [maxDistance, setMaxDistance] = useState('') // km
  const [userPos, setUserPos] = useState(null) // { lat, lng }
  const [sort, setSort] = useState('')
  // Filtros específicos por categoría
  const [houseType, setHouseType] = useState('') // 'normal' | 'campo'
  const [transaction, setTransaction] = useState('') // 'alquiler' | 'venta'
  const [waterType, setWaterType] = useState('') // 'buyon' | 'paquete'
  const [brand, setBrand] = useState('')
  const [people, setPeople] = useState('')

  useEffect(() => { fetch() }, [])
  const [showFilters, setShowFilters] = useState(false)

  function normalizePrice(p) {
    if (typeof p === 'number') return p
    const m = String(p || '').match(/\d+(?:[\.,]\d+)?/)
    return m ? Number(m[0].replace(',', '.')) : NaN
  }

  function avgRating(s) {
    if (typeof s?.rating === 'number') return s.rating
    const rs = Array.isArray(s?.reviews) ? s.reviews : []
    if (!rs.length) return 0
    const sum = rs.reduce((acc, r) => acc + (Number(r.stars) || 0), 0)
    return sum / rs.length
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    function toRad(d) { return d * Math.PI / 180 }
    const R = 6371
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

  let results = services
  if (initialCategory) {
    // Soporta categorías padre agrupando subcategorías via coincidencia parcial
    const catLC = initialCategory.toLowerCase()
    results = results.filter((s) => {
      const sc = String(s.category || '').toLowerCase()
      if (catLC === 'casas') {
        return sc.includes('casa')
      }
      if (catLC.includes('agua')) {
        return sc.includes('agua') || sc.includes('buyon') || sc.includes('paquete')
      }
      if (catLC === 'taxi') {
        return sc.includes('taxi') || sc.includes('transporte') || sc.includes('carro')
      }
      if (catLC.includes('paquete') || catLC.includes('turistic')) {
        return sc.includes('paquete') || sc.includes('turismo')
      }
      if (catLC.includes('restaurante')) {
        return sc.includes('restaurante') || sc.includes('comida')
      }
      if (catLC.includes('discoteca')) {
        return sc.includes('discoteca') || sc.includes('bar')
      }
      if (catLC.includes('hotel')) {
        return sc.includes('hotel')
      }
      if (catLC.includes('lugar')) {
        return sc.includes('lugar') || sc.includes('turismo') || sc.includes('paquete')
      }
      if (catLC.includes('zapato')) {
        return sc.includes('zapato') || sc.includes('calzado')
      }
      if (catLC.includes('ropa')) {
        return sc.includes('ropa') || sc.includes('prenda')
      }
      if (catLC.includes('decoracion') || catLC.includes('decoración') || catLC.includes('fiesta') || catLC.includes('inmueble')) {
        return sc.includes('decoracion') || sc.includes('decoración') || sc.includes('fiesta') || sc.includes('inmueble')
      }
      if (catLC.includes('servicio') || catLC.includes('individual')) {
        return sc.includes('servicio') || ['plomería','plomeria','electricidad','albañil','limpieza'].some(k => sc.includes(k))
      }
      // por defecto: coincidencia exacta
      return sc === catLC
    })
  }
  if (loc) {
    results = results.filter((s) => String(s.locationText || '').toLowerCase().includes(loc.toLowerCase()))
  }
  if (minPrice || maxPrice) {
    const mp = Number(maxPrice)
    const mi = Number(minPrice)
    results = results.filter((s) => {
      const sp = normalizePrice(s.price)
      if (isNaN(sp)) return false
      const okMax = maxPrice ? sp <= mp : true
      const okMin = minPrice ? sp >= mi : true
      return okMax && okMin
    })
  }
  if (minRating) {
    const mr = Number(minRating)
    results = results.filter((s) => avgRating(s) >= mr)
  }
  if (userPos && maxDistance) {
    const md = Number(maxDistance)
    results = results.filter((s) => {
      const lat = Number(s?.location?.lat)
      const lng = Number(s?.location?.lng)
      if (isNaN(lat) || isNaN(lng)) return false
      return haversineKm(userPos.lat, userPos.lng, lat, lng) <= md
    })
  }
  // Filtros especializados
  if (initialCategory && initialCategory.toLowerCase() === 'casas') {
    if (houseType) {
      const isCampo = houseType === 'campo'
      results = results.filter((s) => {
        const tags = [String(s.subType||'').toLowerCase(), String(s.title||'').toLowerCase(), String(s.description||'').toLowerCase()]
        return isCampo ? tags.some(t => t.includes('campo')) : tags.some(t => t.includes('normal') || t.includes('casa'))
      })
    }
    if (transaction) {
      const trLC = transaction.toLowerCase()
      results = results.filter((s) => {
        const t = String(s.transaction||'').toLowerCase()
        const text = `${String(s.title||'').toLowerCase()} ${String(s.description||'').toLowerCase()}`
        return t.includes(trLC) || text.includes(trLC)
      })
    }
  }
  if (initialCategory && initialCategory.toLowerCase().includes('agua')) {
    if (waterType) {
      const wt = waterType.toLowerCase()
      results = results.filter((s) => {
        const text = `${String(s.title||'').toLowerCase()} ${String(s.description||'').toLowerCase()} ${String(s.category||'').toLowerCase()}`
        return text.includes(wt)
      })
    }
    if (brand) {
      const b = brand.toLowerCase()
      results = results.filter((s) => String(s.brand||'').toLowerCase().includes(b) || String(s.title||'').toLowerCase().includes(b) || String(s.description||'').toLowerCase().includes(b))
    }
  }
  if (initialCategory && (initialCategory.toLowerCase().includes('paquete') || initialCategory.toLowerCase().includes('turistic'))) {
    if (people) {
      const p = Number(people)
      if (!isNaN(p)) {
        results = results.filter((s) => {
          const sp = Number(s.peopleCount)
          if (!isNaN(sp)) return sp >= p
          // heurística desde texto
          const m = String(s.description||'').match(/\b(\d{1,2})\s*(persona|personas)\b/i)
          return m ? Number(m[1]) >= p : true
        })
      }
    }
  }
  if (sort === 'precio_asc') {
    results = [...results].sort((a, b) => normalizePrice(a.price) - normalizePrice(b.price))
  } else if (sort === 'precio_desc') {
    results = [...results].sort((a, b) => normalizePrice(b.price) - normalizePrice(a.price))
  }
  return (
    <Screen title={initialCategory ? initialCategory : 'Resultados'} subtitle={!showFilters ? 'Toca “Filtros” para refinar' : undefined}>
      {/* Toggle discreto para filtros */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
        <button type="button" className="btn secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => setShowFilters(s=>!s)}>
          <FiSliders className="icon" /> {showFilters ? 'Ocultar filtros' : 'Filtros'}
        </button>
      </div>
      {showFilters && (
      <div className="stack filters-panel" style={{ background: 'var(--bg-muted)', padding: 12, borderRadius: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiMapPin className="icon" />
          <Input placeholder="Ubicación" value={loc} onChange={(e) => setLoc(e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiDollarSign className="icon" />
            <Input placeholder="Precio mín." type="number" inputMode="decimal" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiDollarSign className="icon" />
            <Input placeholder="Precio máx." type="number" inputMode="decimal" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
          </div>
        </div>
        {/* Distancia y rating */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiMapPin className="icon" />
              <input type="range" min="1" max="50" step="1" value={maxDistance || 0} onChange={(e) => setMaxDistance(e.target.value)} />
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>{maxDistance ? `${maxDistance} km` : 'Distancia'}</span>
            </div>
            <button className="btn secondary" onClick={() => {
              if (!navigator.geolocation) return
              navigator.geolocation.getCurrentPosition((pos) => {
                setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
              })
            }} style={{ width: 'auto' }}>Usar mi ubicación</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiStar className="icon" />
            <input type="range" min="0" max="5" step="0.5" value={minRating || 0} onChange={(e) => setMinRating(e.target.value)} />
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{minRating ? `≥ ${minRating}★` : 'Rating'}</span>
          </div>
        </div>
        {initialCategory && initialCategory.toLowerCase() === 'casas' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiHome className="icon" />
              <select className="input" value={houseType} onChange={(e) => setHouseType(e.target.value)}>
                <option value="">Tipo de casa</option>
                <option value="normal">Casa normal</option>
                <option value="campo">Casa de campo</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiHome className="icon" />
              <select className="input" value={transaction} onChange={(e) => setTransaction(e.target.value)}>
                <option value="">Transacción</option>
                <option value="alquiler">Alquiler</option>
                <option value="venta">Venta</option>
              </select>
            </div>
          </div>
        )}
        {initialCategory && initialCategory.toLowerCase().includes('agua') && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiDroplet className="icon" />
              <select className="input" value={waterType} onChange={(e) => setWaterType(e.target.value)}>
                <option value="">Tipo</option>
                <option value="buyon">Buyón</option>
                <option value="paquete">Paquete</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiDroplet className="icon" />
              <Input placeholder="Marca" value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
          </div>
        )}
        {initialCategory && (initialCategory.toLowerCase().includes('paquete') || initialCategory.toLowerCase().includes('turistic')) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiUsers className="icon" />
            <Input placeholder="Personas (mínimo)" type="number" inputMode="numeric" value={people} onChange={(e) => setPeople(e.target.value)} />
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiSliders className="icon" />
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Ordenar por</option>
            <option value="precio_asc">Precio: menor a mayor</option>
            <option value="precio_desc">Precio: mayor a menor</option>
          </select>
        </div>
        {/* Chips de filtros activos */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {loc && <button className="badge" onClick={() => setLoc('')} style={{ cursor: 'pointer' }}>Ubicación: {loc} ✕</button>}
          {minPrice && <button className="badge" onClick={() => setMinPrice('')} style={{ cursor: 'pointer' }}>≥ S/ {minPrice} ✕</button>}
          {maxPrice && <button className="badge" onClick={() => setMaxPrice('')} style={{ cursor: 'pointer' }}>≤ S/ {maxPrice} ✕</button>}
          {houseType && <button className="badge" onClick={() => setHouseType('')} style={{ cursor: 'pointer' }}>Casa: {houseType} ✕</button>}
          {transaction && <button className="badge" onClick={() => setTransaction('')} style={{ cursor: 'pointer' }}>Transacción: {transaction} ✕</button>}
          {waterType && <button className="badge" onClick={() => setWaterType('')} style={{ cursor: 'pointer' }}>Tipo agua: {waterType} ✕</button>}
          {brand && <button className="badge" onClick={() => setBrand('')} style={{ cursor: 'pointer' }}>Marca: {brand} ✕</button>}
          {people && <button className="badge" onClick={() => setPeople('')} style={{ cursor: 'pointer' }}>Personas: {people}+ ✕</button>}
          {minRating && <button className="badge" onClick={() => setMinRating('')} style={{ cursor: 'pointer' }}>Rating: ≥ {minRating}★ ✕</button>}
          {userPos && maxDistance && <button className="badge" onClick={() => { setMaxDistance(''); }} style={{ cursor: 'pointer' }}>Distancia: ≤ {maxDistance} km ✕</button>}
          {sort && <button className="badge" onClick={() => setSort('')} style={{ cursor: 'pointer' }}>Orden: {sort} ✕</button>}
          {(loc || minPrice || maxPrice || minRating || maxDistance || houseType || transaction || waterType || brand || people || sort) && (
            <button className="badge" onClick={() => { setLoc(''); setMinPrice(''); setMaxPrice(''); setMinRating(''); setMaxDistance(''); setHouseType(''); setTransaction(''); setWaterType(''); setBrand(''); setPeople(''); setSort(''); }} style={{ cursor: 'pointer', background: '#fee2e2', color: '#991b1b' }}>Limpiar todo ✕</button>
          )}
        </div>
      </div>
      )}

      {loading && <p className="subtitle">Cargando...</p>}
      {!loading && results.length === 0 && (
        <div className="card" style={{ textAlign: 'center', marginTop: 12 }}>
          <span>No hay resultados para los filtros actuales.</span>
        </div>
      )}

      <div className="list grid-services" style={{ marginTop: 12 }}>
        {results.map((s) => {
          const id = s.serviceId || s._id
          const img = (s.images && s.images[0]) || null
          const title = s.title || 'Servicio'
          const price = typeof s.price === 'number' ? `S/ ${s.price}` : s.price || ''
          const description = s.description || ''
          return (
            <Link key={id} to={`/service/${id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Card>
                {img ? (
                  <img src={img} alt={title} className="service-image" style={{ marginBottom: 8 }} />
                ) : (
                  <div className="service-image-placeholder" style={{ marginBottom: 8 }}>
                    <FiImage />
                    <span>Sin imagen</span>
                  </div>
                )}
                <strong>{title}</strong>
                {price && <p className="subtitle">{price}</p>}
                {description && <p className="subtitle" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{description}</p>}
              </Card>
            </Link>
          )
        })}
      </div>
    </Screen>
  )
}