import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import logoNegro from '../assets/logo_negro.jpg'

export default function Splash() {
  const navigate = useNavigate()
  useEffect(() => {
    const id = setTimeout(() => navigate('/onboarding'), 1200)
    return () => clearTimeout(id)
  }, [navigate])
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: '#000', display: 'grid', placeItems: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <img src={logoNegro} alt="Amazon Group" style={{ width: '65%', maxWidth: 340, borderRadius: 12 }} />
        <div style={{ width: 32, height: 32, borderRadius: 16, border: '3px solid #e5e7eb', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite', margin: '16px auto' }} />
      </div>
    </div>
  )
}

// simple keyframes
const style = document.createElement('style')
style.innerHTML = '@keyframes spin {from{transform:rotate(0)} to{transform:rotate(360deg)}}'
document.head.appendChild(style)