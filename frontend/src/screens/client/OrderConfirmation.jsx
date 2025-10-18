import { Link } from 'react-router-dom'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { FiCheckCircle } from 'react-icons/fi'

export default function OrderConfirmation() {
  return (
    <Screen title="¡Pedido realizado!" subtitle="Gracias por tu compra / reserva.">
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
          <FiCheckCircle className="icon" />
          <strong>Tu orden fue registrada correctamente</strong>
        </div>
      </Card>
      <div className="stack" style={{ marginTop: 16 }}>
        <Link to="/my-orders" className="btn" style={{ textAlign: 'center' }}>Ver mis pedidos</Link>
        <Link to="/home" className="btn secondary" style={{ textAlign: 'center' }}>Volver al inicio</Link>
      </div>
    </Screen>
  )
}