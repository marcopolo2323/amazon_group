import { useEffect, useMemo } from 'react'
import { useOrderStore } from '../../stores/orders'
import { useServiceStore } from '../../stores/services'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { Link } from 'react-router-dom'
import { FiClock, FiCheckCircle, FiAlertCircle, FiCreditCard, FiTag } from 'react-icons/fi'

export default function MyOrders() {
  const { orders, fetch: fetchOrders, loading } = useOrderStore()
  const { services, fetch: fetchServices } = useServiceStore()

  useEffect(() => { fetchOrders(); fetchServices() }, [])

  const byId = useMemo(() => {
    const m = {}
    for (const s of services) {
      const id = s.serviceId || s._id
      if (id) m[id] = s
    }
    return m
  }, [services])

  const statusIcon = (status) => {
    if (status === 'completed') return <FiCheckCircle className="icon" />
    if (status === 'failed') return <FiAlertCircle className="icon" />
    return <FiClock className="icon" />
  }
  const statusClass = (status) => {
    if (status === 'completed') return 'badge success'
    if (status === 'failed') return 'badge error'
    return 'badge warning'
  }
  const statusLabel = (status) => {
    if (status === 'completed') return 'Completado'
    if (status === 'failed') return 'Fallido'
    return 'Pendiente'
  }
  const methodLabel = (m) => {
    if (m === 'yape') return 'Yape'
    if (m === 'plin') return 'Plin'
    if (m === 'mercado_pago') return 'Mercado Pago'
    if (m === 'bank') return 'Transferencia'
    return 'Pago'
  }

  const sorted = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <Screen title="Mis pedidos">
      {loading && <p className="subtitle">Cargando...</p>}
      {!loading && sorted.length === 0 && <p className="subtitle">No hay pedidos</p>}

      <div className="stack">
        {sorted.map((o) => {
          const svc = byId[o.serviceId]
          const title = svc?.title || 'Servicio'
          const img = svc?.images?.[0] || null
          const amount = typeof o.amount === 'number' ? `S/ ${o.amount.toFixed(2)}` : (o.amount || '')
          const to = o.serviceId ? `/service/${o.serviceId}` : undefined
          return (
            <Card key={o.orderId}>
              <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', gap: 10, alignItems: 'center' }}>
                <Link to={to || '#'} style={{ textDecoration: 'none', color: 'inherit', pointerEvents: to ? 'auto' : 'none' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 8, overflow: 'hidden', background: 'var(--bg-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {img ? (
                      <img src={img} alt={title} crossOrigin="anonymous" referrerPolicy="no-referrer" onError={(e)=>{e.currentTarget.style.display='none'}} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <FiTag className="icon" />
                    )}
                  </div>
                </Link>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <Link to={to || '#'} style={{ textDecoration: 'none', color: 'inherit', pointerEvents: to ? 'auto' : 'none' }}>
                      <div style={{ fontWeight: 600, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{title}</div>
                    </Link>
                    <div className={statusClass(o.paymentStatus)} style={{ flexShrink: 0 }}>{statusLabel(o.paymentStatus)}</div>
                  </div>
                  <div className="subtitle" style={{ fontSize: 12, marginTop: 4 }}>
                    {methodLabel(o.paymentMethod)}{amount ? ` • ${amount}` : ''}
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Link to={`/orders/${o.orderId}/invoice`} className="badge" style={{ textDecoration: 'none' }}>Ver comprobante</Link>
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </Screen>
  )
}