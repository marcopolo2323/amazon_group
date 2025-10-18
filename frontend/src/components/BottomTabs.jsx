import { NavLink } from 'react-router-dom'
import { FiHome, FiShoppingBag, FiUser } from 'react-icons/fi'
import { useAuthStore } from '../stores/auth'

export default function BottomTabs({ items }) {
  const role = useAuthStore((s) => s.user?.role)
  const defaultItems = role === 'affiliate'
    ? [
        { to: '/home', label: 'Inicio', Icon: FiHome },
        { to: '/my-orders', label: 'Pedidos', Icon: FiShoppingBag },
        { to: '/affiliate/profile', label: 'Perfil', Icon: FiUser },
      ]
    : [
        { to: '/home', label: 'Inicio', Icon: FiHome },
        { to: '/my-orders', label: 'Pedidos', Icon: FiShoppingBag },
        { to: '/profile', label: 'Perfil', Icon: FiUser },
      ]
  const list = items || defaultItems
  return (
    <div className="tabbar">
      {list.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
          {Icon ? <Icon className="tab-icon" /> : null}
          <span className="tab-label">{label}</span>
        </NavLink>
      ))}
    </div>
  )
}