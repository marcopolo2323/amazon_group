import { useNavigate, useLocation } from 'react-router-dom'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { FiShoppingCart, FiShield, FiLock, FiPhone } from 'react-icons/fi'

export default function Checkout() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const title = state?.title || 'Servicio'
  const total = typeof state?.amount === 'number' ? state.amount : 50
  const image = state?.image
  return (
    <Screen title="Checkout" subtitle="Revisa tu información">
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 8 }}>
          <FiShoppingCart className="icon" />
          <strong>Resumen del pedido</strong>
        </div>
        {image ? (
          <img src={image} alt={title} style={{ width: '100%', borderRadius: 8, marginBottom: 8, objectFit: 'cover', maxHeight: 220 }} />
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700 }}>Servicio</div>
            <div className="subtitle">{title}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700 }}>Total</div>
            <div className="subtitle">S/ {Number(total).toFixed(2)}</div>
          </div>
        </div>
      </Card>
      {/* Confianza y seguridad */}
      <Card>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiShield className="icon" /> Pago seguro con Mercado Pago
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiLock className="icon" /> Tus datos están protegidos
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiPhone className="icon" /> Soporte ante cualquier inconveniente
          </div>
        </div>
      </Card>
      <div className="stack" style={{ marginTop: 16 }}>
        <Button onClick={() => {
          const serviceId = state?.serviceId
          const qs = serviceId ? `?serviceId=${encodeURIComponent(serviceId)}` : ''
          navigate(`/payment${qs}`, { state })
        }}>Pagar</Button>
      </div>
      {/* Garantía de pago confiable */}
      <div className="card" style={{ marginTop: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Garantía de pago seguro</div>
        <p className="subtitle">
          Tus pagos están protegidos: pasarelas certificadas, encriptación y reembolsos claros.
        </p>
        <ul style={{ marginTop: 6, paddingLeft: 18 }}>
          <li>Protección contra fraude y disputas</li>
          <li>Encriptación extremo a extremo (SSL)</li>
          <li>Soporte humano y resolución ágil</li>
        </ul>
      </div>
    </Screen>
  )
}