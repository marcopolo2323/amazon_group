import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { useCategoryStore } from '../../stores/categories'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import { FiTag } from 'react-icons/fi'

export default function CategoryList() {
  const { categories, fetch, loading } = useCategoryStore()
  useEffect(() => { fetch() }, [])
  const esCat = (name) => {
    const map = {
      'Plomería': ['Plumbing', 'Plomeria'],
      'Electricidad': ['Electricity', 'Electric', 'Electrical', 'Electricidad', 'Electrico', 'Eléctrico'],
      'Carpintería': ['Carpentry', 'Carpinteria'],
      'Limpieza': ['Cleaning', 'Limpieza'],
      'Pintura': ['Painting', 'Pintura'],
      'Jardinería': ['Gardening', 'Jardineria'],
      'Transporte': ['Transport', 'Transporte'],
      'Tecnología': ['Technology', 'Tech', 'Tecnologia'],
    }
    for (const [es, arr] of Object.entries(map)) {
      if (arr.includes(String(name))) return es
    }
    return String(name)
  }
  return (
    <Screen title="Categorías">
      {loading && <p className="subtitle">Cargando...</p>}
      {!loading && categories.length === 0 && <p className="subtitle">No hay categorías</p>}
      <div className="list grid-categories">
        {categories.map((c) => (
          <Link key={c._id || c.name} to={`/filter?category=${encodeURIComponent(c.name || c)}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Card size="sm">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <FiTag className="icon" />
                <div style={{ fontWeight: 600 }}>{esCat(c.name || c)}</div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </Screen>
  )
}