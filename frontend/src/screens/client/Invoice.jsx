import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { FiPrinter } from 'react-icons/fi'
import Api from '../../lib/api'
import { useAuthStore } from '../../stores/auth'
import { useServiceStore } from '../../stores/services'

export default function Invoice() {
  const { id } = useParams()
  const token = useAuthStore.getState().token
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const { services, fetch: fetchServices } = useServiceStore()

  useEffect(() => { if (!services?.length) fetchServices() }, [])
  useEffect(() => {
    let mounted = true
    setLoading(true)
    Api.getOrderInvoice(token, id)
      .then((res) => { if (mounted) setData(res) })
      .catch(() => { if (mounted) setData(null) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [id])

  const order = data?.order
  const service = useMemo(() => {
    const fromApi = data?.service
    if (fromApi) return fromApi
    const byId = {}
    for (const s of services) { const sid = s.serviceId || s._id; if (sid) byId[sid] = s }
    const sid = order?.serviceId
    return sid ? byId[sid] : null
  }, [data, services])

  const title = service?.title || 'Servicio'
  const img = service?.images?.[0] || null
  const subtotal = data?.totals?.subtotal ?? order?.amount ?? 0
  const commission = data?.totals?.commission ?? 0
  const total = data?.totals?.total ?? subtotal
  const dateStr = order?.createdAt ? new Date(order.createdAt).toLocaleString('es-PE') : ''

  return (
    <Screen title="Comprobante" subtitle={order ? `Pedido ${order.orderId}` : ''}>
      {loading && <p className="subtitle">Cargando comprobante...</p>}
      {!loading && !order && <p className="subtitle">No se encontró el comprobante</p>}
      {!loading && order && (
        <div className="stack" style={{ gap: 12 }}>
          <Card>
            <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: 12 }}>
              <div style={{ width: 64, height: 64, borderRadius: 8, overflow: 'hidden', background: 'var(--bg-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {img ? (
                  <img src={img} alt={title} crossOrigin="anonymous" referrerPolicy="no-referrer" onError={(e)=>{e.currentTarget.style.display='none'}} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : null}
              </div>
              <div>
                <strong>{title}</strong>
                <div className="subtitle" style={{ marginTop: 4 }}>Fecha: {dateStr}</div>
                <div className="subtitle">Método: {order.paymentMethod}</div>
                <div className="subtitle">Estado: {order.paymentStatus}</div>
              </div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
              <div>Subtotal</div><div>S/ {Number(subtotal).toFixed(2)}</div>
              <div>Comisión plataforma</div><div>S/ {Number(commission).toFixed(2)}</div>
              <div style={{ fontWeight: 600 }}>Total</div><div style={{ fontWeight: 600 }}>S/ {Number(total).toFixed(2)}</div>
            </div>
          </Card>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={() => window.print()}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FiPrinter className="icon" />Imprimir/Guardar PDF</span></Button>
            <Link to="/my-orders" style={{ alignSelf: 'center' }}>Volver</Link>
          </div>
        </div>
      )}
    </Screen>
  )
}