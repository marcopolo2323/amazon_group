import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { FiTool, FiImage, FiMapPin, FiHome, FiTag, FiStar, FiPlusCircle, FiX } from 'react-icons/fi'
import { useServiceStore } from '../../stores/services'

export default function ServiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { services, fetch } = useServiceStore()
  const [idx, setIdx] = useState(0)
  const [imgError, setImgError] = useState(false)
  const [showReviewModal, setShowReviewModal] = useState(false)

  useEffect(() => { fetch() }, [])
  const s = services.find((x) => (x.serviceId || x._id) === id)
  const sid = s?.serviceId || s?._id || id
  const imgs = s?.images || []
  const title = s?.title || 'Servicio'
  const price = typeof s?.price === 'number' ? `S/ ${s.price}` : s?.price || ''
  const description = s?.description || 'Descripción breve del servicio.'
  const locationText = s?.locationText || ''
  const lat = s?.location?.lat
  const lng = s?.location?.lng
  const subType = s?.subType || ''
  const transaction = s?.transaction || ''
  const type = s?.type || ''
  const brand = s?.brand || ''
  const category = s?.category || ''
  const rating = Number(s?.rating || 0)
  const reviews = Array.isArray(s?.reviews) ? s.reviews : []
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  function getCategoryIcon(cat) {
    const c = String(cat || '').toLowerCase()
    if (['hotel','hoteles','alojamiento','hospedaje'].some(k => c.includes(k))) return FiHome
    if (['herramienta','servicio','servicios','mantenimiento','reparación'].some(k => c.includes(k))) return FiTool
    if (['producto','venta','oferta','item'].some(k => c.includes(k))) return FiTag
    return FiTag
  }
  const CategoryIcon = getCategoryIcon(category)
  function contactSeller() {
    const email = s?.sellerEmail || s?.contactEmail || 'soporte@amazon-group.local'
    const subject = `Consulta sobre ${title}`
    const body = `Hola, estoy interesado en ${title}. ¿Está disponible?`
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.location.href = url
  }

  useEffect(() => { setImgError(false) }, [idx])

  function onScroll(e) {
    const el = e.currentTarget
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i !== idx) setIdx(i)
  }

  return (
    <Screen title={title}>
      <div className="service-detail">
      <div className="service-main">
      <Card>
        {/* Encabezado compacto sin duplicar título, mostrando categoría */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-start', marginBottom: 8 }}>
          <CategoryIcon className="icon" />
          {category && <span className="subtitle" style={{ marginLeft: 2 }}>{category}</span>}
        </div>
        {imgs.length > 0 ? (
          <div style={{ marginBottom: 8 }}>
            <div style={{ width: '100%', aspectRatio: '16/9', maxHeight: 360, background: '#f5f5f5', borderRadius: 10, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {!imgError ? (
                <img src={imgs[idx]} alt={`foto-${idx+1}`} crossOrigin="anonymous" referrerPolicy="no-referrer" onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
                  <FiImage />
                  <span>No se pudo cargar la imagen</span>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 6 }}>
              {imgs.map((_, i) => (
                <button key={i} onClick={() => setIdx(i)} className="badge" style={{ cursor: 'pointer', background: i === idx ? '#10b981' : '#e5e7eb', color: i === idx ? '#fff' : '#111827' }}>{i + 1}</button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)', marginBottom: 8 }}>
            <FiImage />
            <span>Sin imágenes</span>
          </div>
        )}
        <div style={{ marginTop: 8 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Descripción</div>
          <p style={{ lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{description}</p>
        </div>
        {price && <p className="subtitle">Precio: {price}</p>}
      </Card>
      {/* Más detalles */}
      {(locationText || subType || transaction || type || brand) && (
        <Card>
          <div className="stack">
            {locationText && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiMapPin className="icon" />
                <div>
                  <div style={{ fontWeight: 600 }}>Ubicación</div>
                  <div className="subtitle">{locationText}</div>
                </div>
              </div>
            )}
            {(subType || transaction) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiHome className="icon" />
                <div>
                  <div style={{ fontWeight: 600 }}>Propiedad</div>
                  <div className="subtitle">{[subType && (subType === 'campo' ? 'Casa de campo' : 'Casa normal'), transaction && (transaction === 'alquiler' ? 'Alquiler' : transaction === 'venta' ? 'Venta' : transaction)].filter(Boolean).join(' • ')}</div>
                </div>
              </div>
            )}
            {(type || brand) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiTag className="icon" />
                <div>
                  <div style={{ fontWeight: 600 }}>Detalle</div>
                  <div className="subtitle">{[type && (type === 'buyon' ? 'Buyón' : type), brand].filter(Boolean).join(' • ')}</div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
      {(lat && lng) || locationText ? (
        <Card>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Mapa</div>
          <div style={{ borderRadius: 10, overflow: 'hidden' }}>
            <iframe
              title="Ubicación del servicio"
              src={lat && lng
                ? `https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`
                : `https://www.google.com/maps?q=${encodeURIComponent(locationText)}&z=15&output=embed`}
              width="100%"
              height="280"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Card>
      ) : null}
      {/* Reseñas */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiStar className="icon" />
            <strong>Reseñas</strong>
          </div>
          <button className="icon-btn" title="Agregar reseña" onClick={() => setShowReviewModal(true)}>
            <FiPlusCircle />
          </button>
        </div>
        {reviews.length === 0 ? (
          <p className="subtitle">Aún no hay reseñas para este servicio.</p>
        ) : (
          <div className="stack">
            {reviews.slice(0, 3).map((r, i) => (
              <div key={i} className="card" style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <FiStar key={idx} style={{ color: idx < (Number(r.stars)||0) ? '#f59e0b' : '#e5e7eb' }} />
                  ))}
                  <span style={{ fontWeight: 600 }}>{r.author || 'Usuario'}</span>
                </div>
                <div className="subtitle" style={{ marginTop: 4 }}>{r.text || ''}</div>
                {Array.isArray(r.photos) && r.photos.length > 0 && (
                  <div className="review-photos">
                    {r.photos.slice(0,4).map((p, idx) => (
                      <img key={idx} src={p} alt={`foto-${idx+1}`} crossOrigin="anonymous" referrerPolicy="no-referrer" />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {rating ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <span className="badge" style={{ background: '#fde68a', color: '#92400e' }}>Calificación promedio: {rating.toFixed(1)} / 5</span>
          </div>
        ) : null}
      </Card>

      {/* Relacionados */}
      {services.filter((x) => (x.serviceId||x._id) !== sid && String(x.category||'').toLowerCase() === String(category||'').toLowerCase()).length > 0 && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <FiTag className="icon" />
            <strong>Servicios relacionados</strong>
          </div>
          <div className="grid cols-2">
            {services.filter((x) => (x.serviceId||x._id) !== sid && String(x.category||'').toLowerCase() === String(category||'').toLowerCase()).slice(0,4).map((rel) => {
              const rid = rel.serviceId || rel._id
              const rimg = rel.images?.[0]
              return (
                <div key={rid} className="card" style={{ textAlign: 'left' }} onClick={() => navigate(`/service/${rid}`)}>
                  {rimg ? (
                    <img src={rimg} alt={rel.title} className="service-image" />
                  ) : (
                    <div className="service-image-placeholder"><FiImage />Sin imagen</div>
                  )}
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{rel.title}</div>
                  {typeof rel.price === 'number' && <div className="subtitle">S/ {rel.price}</div>}
                </div>
              )
            })}
          </div>
        </Card>
      )}
      </div>{/* service-main */}
      <div className="service-actions stack" style={{ marginTop: 16 }}>
        <Button onClick={() => navigate('/checkout', { state: { serviceId: sid, affiliateId: s?.affiliateId, title, image: imgs[0], amount: typeof s?.price === 'number' ? s.price : Number(s?.price) || 0 } })}>Reservar / Comprar</Button>
        <Button variant="secondary" onClick={contactSeller}>Contactar vendedor</Button>
        {!token && (
          <p className="subtitle" style={{ textAlign: 'center' }}>Inicia sesión para continuar.</p>
        )}
      </div>
      </div>{/* service-detail */}
      {/* Modal para escribir reseña */}
      {showReviewModal && (
        <div className="modal-backdrop" onClick={() => setShowReviewModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong>Escribe una reseña</strong>
              <button className="icon-btn" onClick={() => setShowReviewModal(false)} aria-label="Cerrar">
                <FiX />
              </button>
            </div>
            <ReviewForm serviceId={sid} />
          </div>
        </div>
      )}
    </Screen>
  )
}
function ReviewForm({ serviceId }) {
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [photoInputs, setPhotoInputs] = useState([''])
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  const addPhotoInput = () => setPhotoInputs((arr) => [...arr, ''])
  const setPhotoAt = (idx, val) => setPhotoInputs((arr) => arr.map((v, i) => (i === idx ? val : v)))

  async function submit() {
    try {
      const payload = { stars, text: text.trim(), photos: photoInputs.filter((p) => p && p.length > 0) }
      const res = await fetch(`/api/services/${serviceId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('No se pudo enviar la reseña')
      window.alert('¡Gracias! Tu reseña fue enviada.')
      setStars(0); setText(''); setPhotoInputs([''])
    } catch (e) {
      console.error(e)
      window.alert('Error al enviar la reseña')
    }
  }

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {!token && (
        <p className="subtitle">Inicia sesión para publicar una reseña.</p>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 12 }}>Tu calificación:</span>
        {[1,2,3,4,5].map((s) => (
          <button key={s} className="btn" style={{ padding: '4px 8px', background: stars >= s ? 'var(--primary)' : '#e5e7eb', color: stars >= s ? '#fff' : '#111' }} onClick={() => setStars(s)}>
            {s}
          </button>
        ))}
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Cuéntanos tu experiencia" />
      <div>
        <div style={{ fontSize: 12, marginBottom: 4 }}>URLs de fotos (opcional)</div>
        {photoInputs.map((val, i) => (
          <input key={i} type="url" value={val} onChange={(e) => setPhotoAt(i, e.target.value)} placeholder="https://..." style={{ width: '100%', marginBottom: 6 }} />
        ))}
        <button className="btn" type="button" onClick={addPhotoInput} style={{ width: 'auto' }}>Agregar otra foto</button>
      </div>
      <button className="btn" disabled={!token || stars === 0 || text.trim().length < 5} onClick={submit}>
        Publicar reseña
      </button>
    </div>
  )
}