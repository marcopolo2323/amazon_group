import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../../stores/auth'
import Api from '../../lib/api'
import { FiUser, FiMail, FiBriefcase, FiEdit2, FiLogOut, FiCamera, FiCheckCircle, FiAlertCircle, FiShield } from 'react-icons/fi'

export default function AffiliateProfile() {
  const { user, token, logout } = useAuthStore()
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
      // opcional: mostrar toast si existe
    } finally {
      e.target.value = ''
    }
  }

  return (
    <Screen title="Perfil Afiliado">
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
        {/* CTA visible para ir al Dashboard */}
        <div style={{ marginTop: 8 }}>
          <Button variant="secondary" onClick={() => window.location.assign('/affiliate/dashboard')}>Ir al Dashboard</Button>
        </div>
        <div style={{ position: 'absolute', top: 0, right: 0, display: 'flex', gap: 6 }}>
          <button aria-label="Editar perfil" onClick={() => setEditing((v) => !v)}
            style={{ border: '1px solid var(--border)', background: '#fff', borderRadius: 8, padding: 6, cursor: 'pointer' }}>
            <FiEdit2 />
          </button>
          <button aria-label="Cerrar sesión" onClick={logout}
            style={{ border: '1px solid var(--border)', background: '#fff', borderRadius: 8, padding: 6, cursor: 'pointer' }}>
            <FiLogOut />
          </button>
        </div>
      </div>
      <div className="stack" style={{ marginTop: 12 }}>
        {/* Verificación y progreso */}
        <Card>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiShield className="icon" />
              <strong>Estado de verificación</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {user?.emailVerified ? <FiCheckCircle style={{ color: '#16a34a' }} /> : <FiAlertCircle style={{ color: '#dc2626' }} />}
                <span>Email {user?.emailVerified ? 'verificado' : 'pendiente'}</span>
              </div>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {user?.kycVerified ? <FiCheckCircle style={{ color: '#16a34a' }} /> : <FiAlertCircle style={{ color: '#dc2626' }} />}
                <span>Documentos {user?.kycVerified ? 'validados' : 'pendientes'}</span>
              </div>
            </div>
            {/* Barra de progreso según campos completados */}
            {(() => {
              const fields = [user?.avatar, user?.name, user?.email, user?.phone, user?.bio]
              const done = fields.filter(Boolean).length
              const pct = Math.round((done / fields.length) * 100)
              return (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span>Completa tu perfil</span>
                    <span>{pct}%</span>
                  </div>
                  <div style={{ height: 8, background: '#e5e7eb', borderRadius: 999 }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)', borderRadius: 999 }} />
                  </div>
                  {!user?.kycVerified && (
                    <div style={{ marginTop: 8 }}>
                      <Button variant="secondary" onClick={() => window.location.assign('/affiliate/documents')}>Subir documentos para verificación</Button>
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        </Card>
        <Card>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiBriefcase className="icon" />
              <span>Rol: {user?.role || 'affiliate'}</span>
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
                <textarea className="input" rows={3} placeholder="Cuéntanos sobre tu experiencia" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <Button onClick={handleSave}>Guardar cambios</Button>
            </div>
          </Card>
        )}
      </div>
    </Screen>
  )
}