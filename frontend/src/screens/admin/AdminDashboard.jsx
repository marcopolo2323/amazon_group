import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { FiUsers, FiDollarSign, FiShoppingBag } from 'react-icons/fi'
import { useAffiliateStore } from '../../stores/affiliates'
import { useOrderStore } from '../../stores/orders'

export default function AdminDashboard() {
  const { affiliates, fetch: fetchAffiliates, loading: loadingAff } = useAffiliateStore()
  const { orders, fetch: fetchOrders, loading: loadingOrd } = useOrderStore()

  useEffect(() => {
    fetchAffiliates()
    fetchOrders()
  }, [fetchAffiliates, fetchOrders])

  const pendingAffiliates = affiliates.filter((a) => (a.status || '').toLowerCase() === 'pending').length
  const activeOrders = orders.filter((o) => (o.status || '').toLowerCase() === 'active' || (o.status || '').toLowerCase() === 'in_progress').length
  const totalCommissions = orders.reduce((sum, o) => sum + (Number(o.commission) || 0), 0)
  return (
    <Screen title="Admin Dashboard">
      <div className="admin-stats">
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiUsers className="icon" /> Afiliados pendientes
            </div>
            <div style={{ fontWeight: 700 }}>{loadingAff ? '...' : `${pendingAffiliates} por aprobar`}</div>
          </div>
        </Card>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiDollarSign className="icon" /> Comisiones totales
            </div>
            <div>{loadingOrd ? '...' : `S/ ${totalCommissions.toFixed(2)}`}</div>
          </div>
        </Card>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiShoppingBag className="icon" /> Pedidos activos
            </div>
            <div>{loadingOrd ? '...' : `${activeOrders} en progreso`}</div>
          </div>
        </Card>
      </div>
      <div className="stack" style={{ marginTop: 12 }}>
        <Link to="/admin/affiliates" className="btn" style={{ textAlign: 'center' }}>Gestionar Afiliados</Link>
      </div>
    </Screen>
  )
}