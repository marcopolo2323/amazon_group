import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useAuthStore } from '../stores/auth'
import Screen from '../components/Screen'
import Input from '../components/Input'
import Button from '../components/Button'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuthStore()
  const googleLogin = useAuthStore((s) => s.googleLogin)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const googleRef = useRef(null)
  async function doLogin() {
    setLoading(true)
    try {
      const data = await login(email, password)
      const from = location.state?.from?.pathname
      if (from) return navigate(from, { replace: true })
      if (data?.user?.role === 'admin') return navigate('/admin/dashboard')
      if (data?.user?.role === 'affiliate') return navigate('/affiliate/dashboard')
      navigate('/home')
    } catch (e) {
      // handled via toast
    } finally {
      setLoading(false)
    }
  }

  // Renderiza el botón oficial de Google si la librería está disponible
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
              const from = location.state?.from?.pathname
              if (from) return navigate(from, { replace: true })
              if (data?.user?.role === 'admin') return navigate('/admin/dashboard')
              if (data?.user?.role === 'affiliate') return navigate('/affiliate/dashboard')
              navigate('/home')
            } catch (_) {}
          },
        })
        window.google.accounts.id.renderButton(googleRef.current, { theme: 'outline', size: 'large', shape: 'pill', width: 320 })
      } catch (e) {
        // ignore
      }
    }
    // intenta cada 300ms hasta que cargue la librería
    const t = setInterval(() => {
      if (window.google) {
        clearInterval(t)
        render()
      }
    }, 300)
    return () => clearInterval(t)
  }, [googleLogin, navigate, location.state])
  return (
    <Screen title="Iniciar sesión" subtitle="Accede a tu cuenta para continuar" maxWidth={560}>
      <div className="stack">
        <Input placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') doLogin() }} />
        <Button loading={loading} onClick={doLogin}>Ingresar</Button>
        <div style={{ textAlign: 'center', color: 'var(--muted)' }}>o</div>
        <div ref={googleRef} style={{ display: 'flex', justifyContent: 'center' }} />
        {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <div className="card" style={{ marginTop: 8 }}>
            <small className="subtitle">Configura VITE_GOOGLE_CLIENT_ID para activar el botón de Google.</small>
          </div>
        )}
        <Link to="/recover" style={{ color: 'var(--primary-dark)', textAlign: 'center' }}>¿Olvidaste tu contraseña?</Link>
      </div>
      <div style={{ marginTop: 16, textAlign: 'center' }}>
        ¿No tienes cuenta? <Link to="/register" style={{ color: 'var(--primary-dark)' }}>Regístrate</Link>
      </div>
    </Screen>
  )
}