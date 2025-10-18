import { useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import { useServiceStore } from '../../stores/services'
import { useCategoryStore } from '../../stores/categories'
import { useAuthStore } from '../../stores/auth'
import Screen from '../../components/Screen'
import Input from '../../components/Input'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Api from '../../lib/api'
import { FiBriefcase, FiTag, FiDollarSign, FiFileText, FiMapPin, FiImage, FiPlus, FiX } from 'react-icons/fi'

export default function AddService() {
  const navigate = useNavigate()
  const location = useLocation()
  const { add } = useServiceStore()
  const { categories, fetch } = useCategoryStore()
  const { user, token } = useAuthStore()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [locationQuery, setLocationQuery] = useState('')
  const fileInputRef = useRef(null)
  const carouselRef = useRef(null)
  // Campos dinámicos por categoría
  const [houseSubType, setHouseSubType] = useState('') // normal | campo
  const [transaction, setTransaction] = useState('') // alquiler | venta
  const [waterType, setWaterType] = useState('') // buyon | paquete
  const [brand, setBrand] = useState('')
  // leer categoría desde query
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const cat = params.get('category')
    if (cat) setCategory(cat)
  }, [location.search])

  const esCat = (name) => {
    const map = {
      'Plomería': ['Plumbing', 'Plomeria'],
      'Electricidad': ['Electricity', 'Electric', 'Electrical', 'Electricidad', 'Electrico', 'Eléctrico'],
      'Carpintería': ['Carpentry', 'Carpinteria'],
      'Limpieza': ['Cleaning', 'Limpieza'],
      'Pintura': ['Painting', 'Pintura'],
      'Jardinería': ['Gardening', 'Jardineria'],
      'Transporte': ['Transport', 'Transporte'],
      'Tecnología': ['Technology', 'Tech', 'Tecnologia'],
    }
    for (const [es, arr] of Object.entries(map)) {
      if (arr.includes(String(name))) return es
    }
    return String(name)
  }

  useEffect(() => { fetch() }, [])

  async function handleFilesSelected(e) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    try {
      const urls = []
      for (const f of files) {
        const { url } = await Api.uploadImage(token, f)
        urls.push(url)
      }
      setImages(prev => [...prev, ...urls])
    } catch (err) {
      alert(err.message || 'Error al subir imagen')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  useEffect(() => {
    const el = carouselRef.current
    if (el) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
    }
  }, [images.length])

  return (
    <Screen title="Añadir Servicio">
      <div className="aff-add-grid">
      <div className="aff-add-main">
      {/* Imágenes como carrusel horizontal con botón X */}
      <Card>
        <div className="stack">
          <input ref={fileInputRef} style={{ display: 'none' }} type="file" accept="image/*" multiple onChange={handleFilesSelected} />
          <div ref={carouselRef} style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            <div className="card sm" role="button" onClick={() => fileInputRef.current?.click()}
              style={{ flex: '0 0 auto', width: 96, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <FiPlus className="icon" />
            </div>
            {images.map((url, idx) => (
              <div key={url} className="card sm" style={{ position: 'relative', flex: '0 0 auto', width: 96, height: 72, overflow: 'hidden' }}>
                <img src={url} crossOrigin="anonymous" alt="preview" onError={(e) => { e.currentTarget.style.opacity = 0.3 }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                <button type="button" aria-label="Quitar" title="Quitar" onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,0.55)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <FiX size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Inputs y detalles */}
      <Card>
        <div className="stack">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiBriefcase className="icon" />
            <Input label="Título" placeholder="Ej: Reparación de grifo" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiTag className="icon" />
            <div style={{ width: '100%' }}>
              <label className="label" style={{ fontSize: 14 }}>Categoría</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Selecciona una categoría</option>
                {(() => {
                  const popular = ['Casas','Agua','Paquetes turísticos','Taxi','Hoteles','Lugares','Restaurantes','Discotecas','Zapatos','Ropa','Decoración para fiestas']
                  const all = [...popular]
                  for (const c of (categories || [])) {
                    const name = (c?.name || c || '').toString()
                    if (!name) continue
                    if (!all.some(v => v.toLowerCase() === name.toLowerCase())) all.push(name)
                  }
                  return all.map((name) => (
                    <option key={name} value={name}>{esCat(name)}</option>
                  ))
                })()}
              </select>
            </div>
          </div>

          {/* Campos dinámicos: Casas */}
          {String(category).toLowerCase().includes('casa') && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8, alignItems: 'start' }}>
              <div style={{ minWidth: 0 }}>
                <label className="label" style={{ fontSize: 14 }}>Tipo de casa</label>
                <div className="card" style={{ display: 'flex', gap: 12, padding: 8, alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, lineHeight: 1 }}>
                    <input type="checkbox" checked={houseSubType === 'normal'} onChange={() => setHouseSubType(houseSubType === 'normal' ? '' : 'normal')} />
                    <span>Casa normal</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, lineHeight: 1 }}>
                    <input type="checkbox" checked={houseSubType === 'campo'} onChange={() => setHouseSubType(houseSubType === 'campo' ? '' : 'campo')} />
                    <span>Casa de campo</span>
                  </label>
                </div>
              </div>
              <div style={{ minWidth: 0 }}>
                <label className="label" style={{ fontSize: 14 }}>Transacción</label>
                <select className="input" style={{ width: '100%' }} value={transaction} onChange={(e) => setTransaction(e.target.value)}>
                  <option value="">Selecciona</option>
                  <option value="alquiler">Alquiler</option>
                  <option value="venta">Venta</option>
                </select>
              </div>
            </div>
          )}

          {/* Campos dinámicos: Agua */}
          {String(category).toLowerCase().includes('agua') && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, alignItems: 'end' }}>
              <div style={{ minWidth: 0 }}>
                <label className="label" style={{ fontSize: 14 }}>Tipo</label>
                <select className="input" style={{ width: '100%' }} value={waterType} onChange={(e) => setWaterType(e.target.value)}>
                  <option value="">Selecciona</option>
                  <option value="buyon">Buyón</option>
                  <option value="paquete">Paquete</option>
                </select>
              </div>
              <div style={{ minWidth: 0 }}>
                <label className="label" style={{ fontSize: 14 }}>Marca</label>
                <input className="input" style={{ width: '100%' }} placeholder="Ej: San Luis" value={brand} onChange={(e) => setBrand(e.target.value)} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiDollarSign className="icon" />
            <Input label="Precio (S/)" type="number" inputMode="decimal" placeholder="Ej: 50" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>

          {null}

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <FiFileText className="icon" />
            <div style={{ width: '100%' }}>
              <label className="label" style={{ fontSize: 14 }}>Descripción</label>
              <textarea className="input" rows={4} placeholder="Describe tu servicio, materiales, tiempo estimado, etc." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
        </div>
      </Card>

      {/* Ubicación y mapa al final */}
      <Card>
        <div className="stack">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <FiMapPin className="icon" />
            <div style={{ width: '100%' }}>
              <label className="label" style={{ fontSize: 14 }}>Ubicación</label>
              <input className="input" placeholder="Ej: Av. Arequipa 123, Lima" value={locationQuery} onChange={(e) => setLocationQuery(e.target.value)} />
              <div className="map-embed" style={{ marginTop: 8 }}>
                <iframe title="map" src={locationQuery ? `https://www.google.com/maps?q=${encodeURIComponent(locationQuery)}&output=embed` : `https://www.google.com/maps?q=Peru&output=embed`} allowFullScreen="" loading="lazy"></iframe>
              </div>
            </div>
          </div>
        </div>
      </Card>
      {/* Acción móvil */}
      <div className="mobile-only">
        <Button disabled={uploading || loading || !token || !title || !category || !price} onClick={async () => {
          setLoading(true)
          try {
            const payload = {
              affiliateId: user?.userId,
              title: title.trim(),
              category,
              price: Number(price),
              description: description?.trim() || undefined,
              status: 'active',
              images,
              locationText: locationQuery || undefined,
              // Campos opcionales
              subType: houseSubType || undefined,
              transaction: transaction || undefined,
              type: waterType || undefined,
              brand: brand || undefined,
            }
            await add(payload)
            navigate('/affiliate/dashboard')
          } catch (e) {
            // toast en store
          } finally {
            setLoading(false)
          }
        }}>Guardar</Button>
      </div>
      </div>{/* aff-add-main */}

      {/* Aside escritorio */}
      <aside className="aff-add-aside desktop-only">
        <Card>
          <div className="stack">
            <div style={{ fontWeight: 600 }}>Resumen</div>
            <div className="subtitle">Completa los campos y guarda tu servicio.</div>
            <Button disabled={uploading || loading || !token || !title || !category || !price} onClick={async () => {
              setLoading(true)
              try {
                const payload = {
                  affiliateId: user?.userId,
                  title: title.trim(),
                  category,
                  price: Number(price),
                  description: description?.trim() || undefined,
                  status: 'active',
                  images,
                  locationText: locationQuery || undefined,
                  subType: houseSubType || undefined,
                  transaction: transaction || undefined,
                  type: waterType || undefined,
                  brand: brand || undefined,
                }
                await add(payload)
                navigate('/affiliate/dashboard')
              } catch (e) {
                // toast en store
              } finally {
                setLoading(false)
              }
            }}>Guardar</Button>
          </div>
        </Card>
      </aside>
      </div>{/* aff-add-grid */}
    </Screen>
  )
}