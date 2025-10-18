import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../../stores/auth'
import Api from '../../lib/api'
import { FiUser, FiMail, FiBriefcase, FiEdit2, FiLogOut, FiCamera } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'

export default function Profile() {
  const { user, token, logout } = useAuthStore()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [bio, setBio] = useState(user?.bio || '')
  const avatarInputRef = useRef(null)
  const [avatarError, setAvatarError] = useState(false)

  useEffect(() => {
    setName(user?.name || '')
    setEmail(user?.email || '')
    setPhone(user?.phone || '')
    setBio(user?.bio || '')
  }, [user])

  const handleSave = async () => {
    const payload = { name: name?.trim(), email: email?.trim(), phone: phone?.trim(), bio: bio?.trim() }
    const updated = await Api.updateMe(token, payload)
    useAuthStore.setState({ user: updated })
    setEditing(false)
  }

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const { url } = await Api.uploadImage(token, file)
      const updated = await Api.updateMe(token, { avatar: url })
      useAuthStore.setState({ user: updated })
      setAvatarError(false)
    } catch (err) {
      // noop
    } finally {
      e.target.value = ''
    }
  }

  return (
    <Screen title="Mi perfil">
      <div style={{ position: 'relative' }}>
        <div className="aff-profile-header">
          <div className="aff-avatar" style={{ position: 'relative', overflow: 'hidden' }}>
            {user?.avatar && !avatarError ? (
              <img
                src={user.avatar}
                alt="avatar"
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
                <FiUser />
              </div>
            )}
            {editing && (
              <button type="button" onClick={() => avatarInputRef.current?.click()} title="Cambiar foto"
                style={{ position: 'absolute', right: 6, bottom: 6, border: 'none', borderRadius: 18, width: 32, height: 32, background: 'rgba(0,0,0,0.6)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <FiCamera />
              </button>
            )}
            <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarSelect} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700 }}>{user?.name || '—'}</div>
            <div style={{ color: 'var(--muted)', fontSize: 14 }}>{user?.email || '—'}</div>
          </div>
        </div>
        <div style={{ position: 'absolute', top: 0, right: 0, display: 'flex', gap: 6 }}>
          <button aria-label="Editar perfil" onClick={() => setEditing((v) => !v)}
            style={{ border: '1px solid var(--border)', background: '#fff', borderRadius: 8, padding: 6, cursor: 'pointer' }}>
            <FiEdit2 />
          </button>
          <button
            aria-label="Cerrar sesión"
            onClick={() => { logout(); navigate('/login', { replace: true }) }}
            style={{ border: '1px solid var(--border)', background: '#fff', borderRadius: 8, padding: 6, cursor: 'pointer' }}>
            <FiLogOut />
          </button>
        </div>
      </div>

      <div className="stack" style={{ marginTop: 12 }}>
        <Card>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiBriefcase className="icon" />
              <span>Rol: {user?.role || 'client'}</span>
            </div>
          </div>
        </Card>
        {editing && (
          <Card>
            <div className="stack">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiUser className="icon" />
                <Input label="Nombre" placeholder="Tu nombre" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiMail className="icon" />
                <Input label="Email" type="email" placeholder="tu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Input label="Teléfono" placeholder="Ej: +51 999 999 999" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <div>
                <label className="label" style={{ fontSize: 14 }}>Descripción</label>
                <textarea className="input" rows={3} placeholder="Cuéntanos sobre ti" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <Button onClick={handleSave}>Guardar cambios</Button>
            </div>
          </Card>
        )}

        <Link to="/my-orders" className="btn secondary" style={{ textAlign: 'center' }}>Mis pedidos</Link>
      </div>
    </Screen>
  )
}