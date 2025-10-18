import { useNavigate } from 'react-router-dom'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { FiUpload, FiFileText } from 'react-icons/fi'

export default function DocumentUpload() {
  const navigate = useNavigate()
  return (
    <Screen title="Subir documentos" subtitle="Adjunta tu DNI y documentos adicionales.">
      <div className="stack">
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiUpload className="icon" /> DNI (frente y dorso) — Arrastra o selecciona archivo
          </div>
        </Card>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiFileText className="icon" /> Documento de propiedad (opcional)
          </div>
        </Card>
        <Button onClick={() => navigate('/affiliate/dashboard')}>Enviar</Button>
      </div>
    </Screen>
  )
}