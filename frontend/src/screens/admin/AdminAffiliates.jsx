import { useEffect, useMemo, useState } from 'react'
import { useAffiliateStore } from '../../stores/affiliates'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { FiUserCheck, FiUserX } from 'react-icons/fi'

export default function AdminAffiliates() {
  const { affiliates, fetch, loading, approve, reject } = useAffiliateStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return affiliates.filter((a) => {
      const matchText = !q || `${a?.dni || ''} ${a?.name || ''} ${a?.email || ''}`.toLowerCase().includes(q)
      const st = (a?.status || '').toLowerCase()
      const matchStatus = !status || st === status
      return matchText && matchStatus
    })
  }, [affiliates, query, status])

  const exportCsv = (rows) => {
    const header = ['dni','name','email','status']
    const csv = [header.join(',')].concat(rows.map((r) => [r?.dni||'', r?.name||'', r?.email||'', r?.status||''].map((v) => String(v).replace(/,/g, ' ')).join(','))).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'afiliados.csv'
    a.click()
    URL.revokeObjectURL(url)
  }
  useEffect(() => { fetch() }, [])
  return (
    <Screen title="Afiliados">
      {loading && <p className="subtitle">Cargando...</p>}
      {!loading && affiliates.length === 0 && <p className="subtitle">No hay afiliados</p>}
      <div className="admin-controls" style={{ marginBottom: 8 }}>
        <input className="input" placeholder="Buscar por DNI, nombre o email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos</option>
          <option value="pending">Pendientes</option>
          <option value="approved">Aprobados</option>
          <option value="rejected">Rechazados</option>
        </select>
        <button className="btn secondary" onClick={() => exportCsv(filtered)} style={{ whiteSpace: 'nowrap' }}>Exportar CSV</button>
      </div>
      <div className="stack">
        {filtered.map((a) => (
          <Card key={a._id || a.affiliateId}>
            <div className="admin-row">
              <div>
                <div style={{ fontWeight: 600 }}>{a.dni}</div>
                <div className="subtitle">{a.name || a.email}</div>
              </div>
              <div style={{ color: '#6b7280' }}>{a.status}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button onClick={() => approve(a._id || a.affiliateId)}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><FiUserCheck className="icon" /> Aprobar</span>
                </Button>
                <Button variant="secondary" onClick={() => reject(a._id || a.affiliateId)}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><FiUserX className="icon" /> Rechazar</span>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Screen>
  )
}