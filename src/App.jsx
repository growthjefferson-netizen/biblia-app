// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import BottomNav from '@/components/navigation/BottomNav'
import TodayPage from '@/pages/TodayPage'
import PlanPage from '@/pages/PlanPage'
import ProfilePage from '@/pages/ProfilePage'
import LoginPage from '@/pages/LoginPage'

function AppRoutes() {
  const { user, loading } = useAuth()

  // Aguarda checar se o usuário está logado
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: '#FDFBF7' }}>
        <div className="flex flex-col items-center gap-3">
          <span style={{ fontSize: 36 }}>🕊️</span>
          <p style={{ fontFamily: "'Lora', serif", color: '#6B7C63', fontSize: '0.9rem' }}>
            Carregando...
          </p>
        </div>
      </div>
    )
  }

  // Usuário não logado → vai para o login
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )
  }

  // Usuário logado → app normal
  return (
    <>
      <Routes>
        <Route path="/"       element={<TodayPage />} />
        <Route path="/plano"  element={<PlanPage />} />
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="*"       element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div
          style={{
            background: '#FDFBF7',
            minHeight: '100vh',
            maxWidth: 480,
            margin: '0 auto',
            position: 'relative',
          }}
        >
          <AppRoutes />
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
