import { useNavigate, useLocation } from 'react-router-dom'
import Screen from '../../components/Screen'
import Button from '../../components/Button'
import { FiSmartphone, FiCreditCard, FiDollarSign, FiCheck } from 'react-icons/fi'
import { useEffect, useMemo, useState } from 'react'
import { useOrderStore } from '../../stores/orders'
import Api from '../../lib/api'
import { useAuthStore } from '../../stores/auth'
import { useServiceStore } from '../../stores/services'
import { toast } from 'react-hot-toast'

export default function Payment() {
  const navigate = useNavigate()
  const location = useLocation()
  const { state } = location
  const [method, setMethod] = useState('mercado_pago')
  const createOrder = useOrderStore((s) => s.create)
  const params = new URLSearchParams(location.search)
  const serviceId = state?.serviceId || params.get('serviceId')
  const affiliateIdFromState = state?.affiliateId
  const token = useAuthStore.getState().token
  const { services, fetch: fetchServices } = useServiceStore()

  useEffect(() => { if (!services?.length) fetchServices() }, [])
  const svc = useMemo(() => {
    const id = serviceId
    if (!id) return null
    const byId = {}
    for (const s of services) {
      const sid = s.serviceId || s._id
      if (sid) byId[sid] = s
    }
    return byId[id] || null
  }, [services, serviceId])
  const affiliateId = affiliateIdFromState || svc?.affiliateId
  const amount = typeof state?.amount === 'number' ? state.amount : (typeof svc?.price === 'number' ? svc.price : 50)

  async function confirm() {
    try {
      const paymentStatus = method === 'mercado_pago' ? 'pending' : 'completed'
      if (method === 'mercado_pago') {
        if (!serviceId) {
          // faltan datos, regresar al detalle para recomponer estado
          toast.error('Falta el servicio para crear la preferencia. Regresando al detalle.')
          navigate(`/service/${svc?.serviceId || svc?._id || ''}`)
          return
        }
        const pref = await Api.createMercadoPagoPreference(token, { serviceId })
        const initPoint = pref?.sandbox_init_point || pref?.init_point || pref?.initPoint
        if (initPoint) {
          // Redirige en la MISMA pestaña para evitar bloqueos de popup
          window.location.href = initPoint
          return
        }
        toast.error('No se pudo iniciar Mercado Pago. Intenta nuevamente.')
        return
      }
      // Métodos offline: intentamos derivar affiliateId del servicio cuando no viene en state
      if (!serviceId || !affiliateId) {
        toast.error('Faltan datos del pedido. Regresando al detalle del servicio.')
        navigate(`/service/${svc?.serviceId || svc?._id || ''}`)
        return
      }
      const commission = Math.round(Number(amount || 0) * 0.05 * 100) / 100
      await createOrder({ serviceId, affiliateId, amount, commission, paymentMethod: method, paymentStatus })
      navigate('/order-confirmation')
    } catch (err) {
      const msg = err?.message || 'No se pudo iniciar el pago. Vuelve a intentarlo.'
      toast.error(msg)
    }
  }
  const methods = [
    { key: 'mercado_pago', label: 'Mercado Pago', desc: 'Checkout Pro (redirigido de forma segura)', color: '#009EE3', icon: FiCreditCard },
    { key: 'yape', label: 'Yape', desc: 'Pago rápido por app', color: '#7C3AED', icon: FiSmartphone },
    { key: 'plin', label: 'Plin', desc: 'Transferencia simple', color: '#059669', icon: FiSmartphone },
    { key: 'bank', label: 'Transferencia bancaria', desc: 'Abono directo', color: '#0EA5E9', icon: FiDollarSign },
  ]

  return (
    <Screen title="Pago" subtitle="Elige tu método preferido">
      <div className="stack" style={{ gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
          {methods.map(m => {
            const active = method === m.key
            const Icon = m.icon
            return (
              <button key={m.key} onClick={() => setMethod(m.key)} className="card" style={{
                textAlign: 'left', padding: 12, borderRadius: 12,
                border: `2px solid ${active ? m.color : 'var(--border)' }`,
                background: active ? '#fff' : '#f9fafb',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: m.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon className="icon" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <strong>{m.label}</strong>
                      {active && <span className="badge" style={{ background: m.color, color: '#fff' }}>Seleccionado</span>}
                    </div>
                    <div className="subtitle" style={{ marginTop: 2 }}>{m.desc}</div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
        {method === 'mercado_pago' && (
          <div className="card" style={{ background: '#E6F6FE', borderColor: '#009EE3' }}>
            <div className="subtitle">Serás redirigido a Mercado Pago (Checkout Pro) para completar el pago.</div>
          </div>
        )}
        {method === 'mercado_pago' && (!Number.isFinite(Number(svc?.price)) || Number(svc?.price) <= 0) && (
          <div className="card" style={{ background: '#FEF2F2', borderColor: '#EF4444' }}>
            <div className="subtitle">Este servicio no tiene un precio válido (0). Edita el servicio para fijar un precio numérico antes de pagar por Mercado Pago.</div>
          </div>
        )}
        <Button onClick={confirm} style={{ background: methods.find(m => m.key === method)?.color || undefined }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FiCheck className="icon" />Confirmar pago</span>
        </Button>
        <p className="subtitle" style={{ textAlign: 'center' }}>Total a pagar: S/ {Number(amount).toFixed(2)}</p>
      </div>
    </Screen>
  )
}