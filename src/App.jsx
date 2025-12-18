import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { ErrandProvider } from './context/ErrandContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Reviews from './pages/Reviews'
import Settings from './pages/Settings'
import Workspace from './pages/Workspace'
import ErrandRoom from './pages/ErrandRoom'
import AuditLog from './pages/AuditLog'
import './App.css'

function AppRoutes() {
  const { user } = useAuth()

  const renderDashboardRoute = () => {
    if (user?.role === 'admin') {
      return <Dashboard />
    }
    return <Navigate to="/workspace" replace />
  }

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />

        <Route path="/*" element={
          <ProtectedRoute>
            <NotificationProvider>
              <ErrandProvider>
                <Layout>
                  <Routes>
                    <Route path="/" element={renderDashboardRoute()} />
                    <Route path="/workspace" element={<Workspace />} />
                    <Route path="/reviews" element={<Reviews />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/audit-log" element={<AuditLog />} />
                    <Route path="/errands/:errandId" element={<ErrandRoom />} />
                    {/* Redirect legacy routes */}
                    <Route path="/my-errands" element={<Navigate to="/workspace" replace />} />
                    <Route path="/open-tasks" element={<Navigate to="/workspace" replace />} />
                    <Route path="*" element={<Navigate to={user?.role === 'admin' ? '/' : '/workspace'} replace />} />
                  </Routes>
                </Layout>
              </ErrandProvider>
            </NotificationProvider>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App

