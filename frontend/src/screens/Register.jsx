import { useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../stores/auth'
import Screen from '../components/Screen'
import Input from '../components/Input'
import Button from '../components/Button'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuthStore()
  const googleLogin = useAuthStore((s) => s.googleLogin)
  const [role, setRole] = useState('client')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const googleRef = useRef(null)

  // Botón oficial de Google para registro/inicio
  useEffect(() => {
    const cid = import.meta.env.VITE_GOOGLE_CLIENT_ID
    function render() {
      if (!window.google || !cid || !googleRef.current) return
      try {
        window.google.accounts.id.initialize({
          client_id: cid,
          callback: async ({ credential }) => {
            try {
              const data = await googleLogin(credential)
              // Google crea usuario con rol 'client' por defecto
              if (data?.user?.role === 'affiliate') return navigate('/affiliate/dashboard')
              if (data?.user?.role === 'admin') return navigate('/admin/dashboard')
              // tras registro/login con Google, redirige al Home
              navigate('/home')
            } catch (_) {}
          },
        })
        window.google.accounts.id.renderButton(googleRef.current, { theme: 'outline', size: 'large', shape: 'pill', width: 320 })
      } catch (e) {}
    }
    const t = setInterval(() => {
      if (window.google) { clearInterval(t); render() }
    }, 300)
    return () => clearInterval(t)
  }, [googleLogin, navigate])
  return (
    <Screen title="Crear cuenta" subtitle="Regístrate para empezar a usar el sistema" maxWidth={560}>
      <div className="stack">
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="client">Cliente</option>
          <option value="affiliate">Afiliado</option>
        </select>
        <Input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button loading={loading} onClick={async () => {
          setLoading(true)
          try {
            await register({ role, name, email, password })
            if (role === 'affiliate') navigate('/affiliate/signup')
            else navigate('/login')
          } catch (e) {
            // handled via toast
          } finally {
            setLoading(false)
          }
        }}>Registrarme</Button>
        <div style={{ textAlign: 'center', color: 'var(--muted)' }}>o</div>
        <div ref={googleRef} style={{ display: 'flex', justifyContent: 'center' }} />
        {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <div className="card" style={{ marginTop: 8 }}>
            <small className="subtitle">Configura VITE_GOOGLE_CLIENT_ID para activar el registro con Google.</small>
          </div>
        )}
        <div className="card" style={{ marginTop: 8 }}>
          <small className="subtitle">Si deseas ser afiliado y te registras con Google, podrás completar tu inscripción desde el menú Afiliado.</small>
        </div>
      </div>
    </Screen>
  )
}