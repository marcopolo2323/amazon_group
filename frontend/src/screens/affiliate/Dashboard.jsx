import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useServiceStore } from '../../stores/services'
import { useCategoryStore } from '../../stores/categories'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { FiDollarSign, FiBriefcase, FiShoppingBag, FiX, FiTag, FiCheckCircle, FiXCircle, FiHome } from 'react-icons/fi'

export default function AffiliateDashboard() {
  const { services, fetch } = useServiceStore()
  const { categories, fetch: fetchCategories } = useCategoryStore()
  const [showPicker, setShowPicker] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('')
  const [status, setStatus] = useState('')
  const navigate = useNavigate()
  useEffect(() => { fetch(); fetchCategories() }, [])
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 600)
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const popularCats = ['Casas','Agua','Paquetes turísticos','Taxi','Hoteles','Lugares','Restaurantes','Discotecas','Zapatos','Ropa','Decoración para fiestas']
  const allCats = (() => {
    const base = [...popularCats]
    for (const c of (categories || [])) {
      const name = (c?.name || c || '').toString()
      if (!name) continue
      const lc = name.toLowerCase()
      if (!base.some((v) => v.toLowerCase() === lc)) base.push(name)
    }
    return base
  })()
  return (
    <Screen title="Dashboard Afiliado">
      <div className="stack">
        {/* Acceso rápido para explorar servicios del marketplace */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Link to="/home" className="icon-btn" aria-label="Ir a Inicio" title="Explorar servicios">
            <FiHome />
          </Link>
        </div>
        <div className="aff-stats" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8, width: '100%' }}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiDollarSign className="icon" /> Ganancias
              </div>
              <div className="metric">S/ 1500</div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiBriefcase className="icon" /> Servicios
              </div>
              <div className="metric">{services.length}</div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiShoppingBag className="icon" /> Pedidos activos
              </div>
              <div className="metric">2</div>
            </div>
          </Card>
        </div>
        <button className="btn" style={{ textAlign: 'center', width: '100%' }} onClick={() => setShowPicker(true)}>Añadir Servicio</button>
        <Link to="/affiliate/earnings" className="btn secondary" style={{ textAlign: 'center', width: '100%', display: 'inline-block' }}>Ver Ganancias</Link>

        {/* Tabla de servicios */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <FiBriefcase className="icon" />
            <strong>Mis servicios</strong>
          </div>
          {/* Controles de búsqueda/orden */}
          <div className="aff-controls" style={{ marginBottom: 8 }}>
            <input className="input" placeholder="Buscar por título o categoría" value={search}
              onChange={(e) => setSearch(e.target.value)} />
            <select className="input" value={sort}
              onChange={(e) => setSort(e.target.value)}>
              <option value="">Ordenar</option>
              <option value="precio_asc">Precio: menor a mayor</option>
              <option value="precio_desc">Precio: mayor a menor</option>
            </select>
            <select className="input" value={status}
              onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>
            <button className="btn secondary" onClick={() => exportCsv(services)} style={{ whiteSpace: 'nowrap' }}>Exportar CSV</button>
          </div>
          {services.length === 0 ? (
            <p className="subtitle">Aún no tienes servicios registrados.</p>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              {services
                .filter((s) => {
                  const q = search.trim().toLowerCase()
                  if (!q) return true
                  return String(s.title||'').toLowerCase().includes(q) || String(s.category||'').toLowerCase().includes(q)
                })
                .filter((s) => {
                  if (!status) return true
                  const currentStatus = String(s.status||'').toLowerCase() || 'active'
                  return currentStatus === status
                })
                .sort((a,b) => {
                  if (sort === 'precio_asc') return (Number(a.price)||0) - (Number(b.price)||0)
                  if (sort === 'precio_desc') return (Number(b.price)||0) - (Number(a.price)||0)
                  return 0
                })
                .map((s) => {
                const currentStatus = s.status || 'active'
                const isActive = String(currentStatus).toLowerCase() === 'active'
                const priceText = typeof s.price === 'number' ? `S/ ${s.price}` : s.price
                return (
                  <div key={s.serviceId || s._id || s.title} className="card" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <strong style={{ fontSize: 14 }}>{s.title}</strong>
                      <span style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6, color: isActive ? 'var(--success, #16a34a)' : 'var(--danger, #dc2626)' }}>
                        {isActive ? <FiCheckCircle /> : <FiXCircle />} {isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 13, flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <FiTag /> {s.category}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <FiDollarSign /> {priceText}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
      {showPicker && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={() => setShowPicker(false)}>
          <div className="card" style={{ width: 'min(960px, 92vw)', maxHeight: '78vh', overflow: 'auto', padding: 12 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}>Selecciona categoría</strong>
              <button aria-label="Cerrar" onClick={() => setShowPicker(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 4 }}>
                <FiX />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
              {allCats.map((label) => (
                <button key={label} onClick={() => { setShowPicker(false); navigate(`/affiliate/services/add?category=${encodeURIComponent(label)}`) }}
                  style={{ padding: '10px 8px', border: '1px solid var(--border)', borderRadius: 10, background: '#fff', cursor: 'pointer', fontSize: 12 }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Screen>
  )
}

function exportCsv(rows = []) {
  const headers = ['Titulo','Categoria','Precio','Estado']
  const body = (rows || []).map((s) => [
    (s.title || '').toString().replace(/\n/g,' '),
    (s.category || '').toString().replace(/\n/g,' '),
    typeof s.price === 'number' ? String(s.price) : (s.price || '').toString(),
    (s.status || 'active').toString()
  ])
  const csv = [headers, ...body].map((r) => r.map((cell) => `"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'servicios.csv'
  a.click()
  URL.revokeObjectURL(url)
}