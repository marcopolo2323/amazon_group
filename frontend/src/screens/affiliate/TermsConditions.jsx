import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { FiFileText } from 'react-icons/fi'

export default function TermsConditions() {
  const navigate = useNavigate()
  const [accepted, setAccepted] = useState(false)
  return (
    <Screen title="Términos y Condiciones">
      <Card style={{ textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <FiFileText className="icon" />
          <strong>Lee cuidadosamente</strong>
        </div>
        <p>• Comisión del 5% por cada venta/servicio.</p>
        <p>• Verificación de identidad (DNI) y documentos adicionales.</p>
        <p>• Pagos en línea con gateways compatibles.</p>
      </Card>
      <div className="stack" style={{ marginTop: 12 }}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          Acepto los términos y condiciones
        </label>
        <Button disabled={!accepted} onClick={() => navigate('/affiliate/documents')}>Aceptar</Button>
      </div>
    </Screen>
  )
}