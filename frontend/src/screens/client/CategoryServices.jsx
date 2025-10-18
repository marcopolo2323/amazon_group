import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { useServiceStore } from '../../stores/services'
import { FiTag, FiImage } from 'react-icons/fi'

export default function CategoryServices() {
  const { name } = useParams()
  const { services, fetch, loading } = useServiceStore()
  useEffect(() => { fetch() }, [])

  const filtered = services.filter((s) => String(s.category).toLowerCase() === String(name).toLowerCase())

  return (
    <Screen title={`Categoría: ${decodeURIComponent(name)}`} subtitle="Servicios y productos disponibles">
      {loading && <p className="subtitle">Cargando...</p>}
      {!loading && filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <FiTag className="icon" />
            <span>No hay servicios en esta categoría.</span>
          </div>
        </div>
      )}
      <div className="list grid-services">
        {filtered.map((s) => {
          const id = s.serviceId || s._id
          const img = (s.images && s.images[0]) || null
          const title = s.title || 'Servicio'
          const price = typeof s.price === 'number' ? `S/ ${s.price}` : s.price || ''
          const description = s.description || ''
          return (
            <Link key={id} to={`/service/${id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Card>
                <div style={{ width: '100%', marginBottom: 8 }}>
                  {img ? (
                    <img
                      src={img}
                      alt={title}
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      onError={(e) => { e.currentTarget.style.display = 'none'; const n = e.currentTarget.nextElementSibling; if (n) n.style.display = 'flex' }}
                      className="service-image"
                    />
                  ) : null}
                  <div style={{ display: img ? 'none' : 'flex' }} className="service-image-placeholder">
                    <FiImage />
                    <span>Sin imagen</span>
                  </div>
                </div>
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