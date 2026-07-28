import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { LangProvider } from './i18n'
import { AuthProvider, useAuth } from './auth'
import { Spinner } from './components/ui'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Wizard from './pages/Wizard'
import Cabinet from './pages/Cabinet'
import Services from './pages/Services'
import Dashboard from './pages/Dashboard'
import Agencies from './pages/Agencies'
import Calculator from './pages/Calculator'
import About from './pages/About'
import Registry from './pages/Registry'
import BusinessPlan from './pages/BusinessPlan'
import DocumentPage from './pages/Document'

// Защищённый маршрут: требует авторизацию (и опционально роли).
function Protected({ children, roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner label="…" />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/about" element={<About />} />
              <Route path="/registry" element={<Registry />} />
              <Route path="/register" element={<Protected><Wizard /></Protected>} />
              <Route path="/cabinet" element={<Protected><Cabinet /></Protected>} />
              <Route path="/services" element={<Protected><Services /></Protected>} />
              <Route path="/calculator" element={<Protected><Calculator /></Protected>} />
              <Route path="/business-plan/:enterpriseId" element={<Protected><BusinessPlan /></Protected>} />
              <Route path="/document/:appId/:kind" element={<Protected><DocumentPage /></Protected>} />
              <Route path="/dashboard" element={<Protected roles={['gov', 'operator']}><Dashboard /></Protected>} />
              <Route path="/agencies" element={<Protected roles={['gov', 'operator']}><Agencies /></Protected>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AuthProvider>
    </LangProvider>
  )
}
