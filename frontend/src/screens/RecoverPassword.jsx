import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen from '../components/Screen'
import Input from '../components/Input'
import Button from '../components/Button'
import Api from '../lib/api'
import { toast } from 'react-hot-toast'

export default function RecoverPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  async function sendCode() {
    try {
      setLoading(true)
      await Api.requestPasswordReset(email)
      toast.success('Si el correo existe, se envió un código')
      setSent(true)
    } catch (e) {
      // toast handled in api
    } finally { setLoading(false) }
  }
  async function reset() {
    try {
      setLoading(true)
      await Api.resetPassword(email, code, password)
      toast.success('Contraseña actualizada. Inicia sesión')
      navigate('/login')
    } catch (e) {
    } finally { setLoading(false) }
  }
  return (
    <Screen title="Recupera tu contraseña">
      {!sent ? (
        <div className="stack">
          <Input placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button loading={loading} onClick={sendCode}>Enviar código</Button>
          <small className="subtitle" style={{ textAlign: 'center' }}>
            Si no recibes el correo, intenta reenviar y verifica tu carpeta de spam.
          </small>
        </div>
      ) : (
        <div className="stack">
          <Input placeholder="Código" value={code} onChange={(e) => setCode(e.target.value)} />
          <Input placeholder="Nueva contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button loading={loading} onClick={reset}>Restablecer contraseña</Button>
          <Button variant="ghost" disabled={loading} onClick={sendCode}>Reenviar código</Button>
          {import.meta.env.DEV && (
            <small className="subtitle" style={{ textAlign: 'center' }}>
              En desarrollo, el código se imprime en la consola del servidor si SMTP no está configurado.
            </small>
          )}
        </div>
      )}
    </Screen>
  )
}