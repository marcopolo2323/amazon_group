import { Routes, Route, Link, Navigate, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import logo from './assets/logo.png'
import './App.css'
import { Toaster } from 'react-hot-toast'
import RequireAuth from './routes/RequireAuth'
import BottomTabs from './components/BottomTabs'
import { FiHome, FiBriefcase, FiPlusCircle, FiUser, FiShoppingBag } from 'react-icons/fi'
import { useAuthStore } from './stores/auth'

// Base screens
import Splash from './screens/Splash'
import Onboarding from './screens/Onboarding'
import Login from './screens/Login'
import Register from './screens/Register'
import RecoverPassword from './screens/RecoverPassword'
import Home from './screens/Home'

// Client screens
import CategoryList from './screens/client/CategoryList'
import CategoryServices from './screens/client/CategoryServices'
import ServiceDetail from './screens/client/ServiceDetail'
import Filter from './screens/client/Filter'
import Checkout from './screens/client/Checkout'
import Payment from './screens/client/Payment'
import OrderConfirmation from './screens/client/OrderConfirmation'
import Invoice from './screens/client/Invoice'
import Profile from './screens/client/Profile'
import MyOrders from './screens/client/MyOrders'
import EditProfile from './screens/client/EditProfile'

// Affiliate screens
import AffiliateSignup from './screens/affiliate/AffiliateSignup'
import DocumentUpload from './screens/affiliate/DocumentUpload'
import TermsConditions from './screens/affiliate/TermsConditions'
import AffiliateDashboard from './screens/affiliate/Dashboard'
import AddService from './screens/affiliate/AddService'
import EditService from './screens/affiliate/EditService'
import Earnings from './screens/affiliate/Earnings'
import AffiliateProfile from './screens/affiliate/Profile'

// Admin screens (desktop preferred)
import AdminDashboard from './screens/admin/AdminDashboard'
import AdminAffiliates from './screens/admin/AdminAffiliates'

function DesktopNav() {
  const role = useAuthStore((s) => s.user?.role)
  const items = [
    { to: '/home', label: 'Inicio' },
    { to: '/my-orders', label: 'Pedidos' },
    { to: role === 'affiliate' ? '/affiliate/profile' : '/profile', label: 'Perfil' },
  ]
  return (
    <div className="desktop-nav">
      <div className="desktop-nav-inner">
        <Link to="/home" className="desktop-brand" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src={logo} alt="Amazon Group" className="desktop-logo" />
          <span>Amazon Group</span>
        </Link>
        <div className="desktop-links">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} className={({ isActive }) => `desktop-link${isActive ? ' active' : ''}`}>{it.label}</NavLink>
          ))}
        </div>
      </div>
    </div>
  )
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 992 : false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 992px)')
    const handler = (e) => setIsDesktop(e.matches)
    handler(mq)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isDesktop
}

function App() {
  const location = useLocation()
  const isDesktop = useIsDesktop()
  const hideNavOn = [
    '/',
    '/onboarding',
    '/login',
    '/register',
    '/recover',
    '/affiliate/signup',
    '/affiliate/documents',
    '/affiliate/terms',
  ]
  const hideNav = isDesktop && hideNavOn.some((p) => location.pathname === p || location.pathname.startsWith(p))
  return (
    <div className={`app${hideNav ? ' no-desktop-nav' : ''}`}>
      {!hideNav && isDesktop && <DesktopNav />}
      <Toaster position="top-center" />
      <Routes>
        {/* Base */}
        <Route path="/" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recover" element={<RecoverPassword />} />
        <Route path="/home" element={<><Home />{!isDesktop && <BottomTabs />}</>} />

        {/* Client */}
        <Route path="/categories" element={<><CategoryList />{!isDesktop && <BottomTabs />}</>} />
        <Route path="/categories/:name" element={<><CategoryServices />{!isDesktop && <BottomTabs />}</>} />
        <Route path="/service/:id" element={<><ServiceDetail />{!isDesktop && <BottomTabs />}</>} />
        <Route path="/filter" element={<><Filter />{!isDesktop && <BottomTabs />}</>} />
        <Route path="/checkout" element={<RequireAuth roles={["client","affiliate"]}><Checkout /></RequireAuth>} />
        <Route path="/payment" element={<RequireAuth roles={["client","affiliate"]}><Payment /></RequireAuth>} />
        <Route path="/order-confirmation" element={<RequireAuth roles={["client","affiliate"]}><OrderConfirmation /></RequireAuth>} />
        <Route path="/orders/:id/invoice" element={<RequireAuth roles={["client","affiliate"]}><Invoice /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth roles={["client"]}><><Profile />{!isDesktop && <BottomTabs />}</></RequireAuth>} />
        <Route path="/my-orders" element={<RequireAuth roles={["client","affiliate"]}><><MyOrders />{!isDesktop && <BottomTabs />}</></RequireAuth>} />
        <Route path="/edit-profile" element={<RequireAuth roles={["client","affiliate"]}><EditProfile /></RequireAuth>} />

        {/* Affiliate */}
        <Route
          path="/affiliate/signup"
          element={
            <RequireAuth roles={["affiliate"]}>
              <AffiliateSignup />
            </RequireAuth>
          }
        />
        <Route path="/affiliate/documents" element={<DocumentUpload />} />
        <Route path="/affiliate/terms" element={<TermsConditions />} />
        <Route
          path="/affiliate/dashboard"
          element={
            <RequireAuth roles={["affiliate"]}>
              <>
                <AffiliateDashboard />
                {!isDesktop && (
                  <BottomTabs items={[
                    { to: '/affiliate/dashboard', label: 'Inicio', Icon: FiHome },
                    { to: '/home', label: 'Explorar', Icon: FiShoppingBag },
                    { to: '/affiliate/services/add', label: 'Nuevo', Icon: FiPlusCircle },
                    { to: '/affiliate/profile', label: 'Perfil', Icon: FiUser },
                  ]} />
                )}
              </>
            </RequireAuth>
          }
        />
        <Route
          path="/affiliate/services/add"
          element={
            <RequireAuth roles={["affiliate"]}>
              <>
                <AddService />
                {!isDesktop && (
                  <BottomTabs items={[
                    { to: '/affiliate/dashboard', label: 'Inicio', Icon: FiHome },
                    { to: '/home', label: 'Explorar', Icon: FiShoppingBag },
                    { to: '/affiliate/services/add', label: 'Nuevo', Icon: FiPlusCircle },
                    { to: '/affiliate/profile', label: 'Perfil', Icon: FiUser },
                  ]} />
                )}
              </>
            </RequireAuth>
          }
        />
        <Route
          path="/affiliate/services/:id/edit"
          element={
            <RequireAuth roles={["affiliate"]}>
              <EditService />
            </RequireAuth>
          }
        />
        <Route
          path="/affiliate/earnings"
          element={
            <RequireAuth roles={["affiliate"]}>
              <>
                <Earnings />
                {!isDesktop && (
                  <BottomTabs items={[
                    { to: '/affiliate/dashboard', label: 'Inicio', Icon: FiHome },
                    { to: '/home', label: 'Explorar', Icon: FiShoppingBag },
                    { to: '/affiliate/services/add', label: 'Nuevo', Icon: FiPlusCircle },
                    { to: '/affiliate/profile', label: 'Perfil', Icon: FiUser },
                  ]} />
                )}
              </>
            </RequireAuth>
          }
        />

        <Route
          path="/affiliate/profile"
          element={
            <RequireAuth roles={["affiliate"]}>
              <>
                <AffiliateProfile />
                {!isDesktop && (
                  <BottomTabs items={[
                    { to: '/affiliate/dashboard', label: 'Inicio', Icon: FiHome },
                    { to: '/home', label: 'Explorar', Icon: FiShoppingBag },
                    { to: '/affiliate/services/add', label: 'Nuevo', Icon: FiPlusCircle },
                    { to: '/affiliate/profile', label: 'Perfil', Icon: FiUser },
                  ]} />
                )}
              </>
            </RequireAuth>
          }
        />

        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/affiliates"
          element={
            <RequireAuth roles={["admin"]}>
              <AdminAffiliates />
            </RequireAuth>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
