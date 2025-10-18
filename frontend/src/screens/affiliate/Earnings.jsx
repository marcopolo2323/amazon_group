import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { FiDollarSign, FiTrendingUp, FiCalendar } from 'react-icons/fi'
import { useState, useMemo } from 'react'

export default function Earnings() {
  const [filterMonth, setFilterMonth] = useState('')
  const items = [
    { month: 'Enero', amount: 450 },
    { month: 'Febrero', amount: 600 },
    { month: 'Marzo', amount: 450 },
  ]
  const filtered = useMemo(() => {
    if (!filterMonth) return items
    return items.filter((i) => String(i.month).toLowerCase() === String(filterMonth).toLowerCase())
  }, [filterMonth])
  const total = filtered.reduce((s, i) => s + i.amount, 0)
  const last = filtered[filtered.length - 1]?.amount || 0
  const avg = filtered.length ? Math.round(total / filtered.length) : 0

  return (
    <Screen title="Ganancias">
      <div className="stack">
        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiDollarSign className="icon" /> Total
              </div>
              <div className="metric">S/ {total}</div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiTrendingUp className="icon" /> Promedio
              </div>
              <div className="metric">S/ {avg}</div>
            </div>
          </Card>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiCalendar className="icon" /> Último mes
              </div>
              <div className="metric">S/ {last}</div>
            </div>
          </Card>
        </div>

        {/* Filtros y exportación */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
          <select className="input" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
            <option value="">Todos los meses</option>
            {items.map((i) => (
              <option key={i.month} value={i.month}>{i.month}</option>
            ))}
          </select>
          <button className="btn secondary" onClick={() => exportEarningsCsv(filtered)}>Exportar CSV</button>
        </div>

        {/* Historial mensual */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <FiCalendar className="icon" />
            <strong>Historial mensual</strong>
          </div>
          <div className="stack">
            {filtered.map((i) => (
              <div key={i.month} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>{i.month}</div>
                <div style={{ color: 'var(--primary-dark)', fontWeight: 700 }}>S/ {i.amount}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Screen>
  )
}

function exportEarningsCsv(rows = []) {
  const headers = ['Mes','Monto']
  const body = (rows || []).map((r) => [r.month, r.amount])
  const csv = [headers, ...body].map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'ganancias.csv'
  a.click()
  URL.revokeObjectURL(url)
}