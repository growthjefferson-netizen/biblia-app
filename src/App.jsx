import { useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { consumeBack } from '@/lib/backHandlerStack'
import BottomNav from '@/components/navigation/BottomNav'
import TodayPage from '@/pages/TodayPage'
import PlanPage from '@/pages/PlanPage'
import DonatePage from '@/pages/DonatePage'
import ProfilePage from '@/pages/ProfilePage'
import LoginPage from '@/pages/LoginPage'
import JournalPage from '@/pages/JournalPage'
import AboutPage from '@/pages/AboutPage'
import BiblePage from '@/pages/BiblePage'

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen" style={{ background:'var(--pd-bg)' }}>
      <div className="text-5xl mb-4 animate-pulse">🕊️</div>
      <p className="text-sm italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>Carregando a Palavra...</p>
    </div>
  )
}

// Botao voltar do Android: primeiro tenta fechar o modal/tela aberta no topo
// da pilha (backHandlerStack); se nao houver nenhum, volta pra Hoje; se ja
// estiver na Hoje, sai do app (comportamento nativo esperado no Android).
//
// O listener e registrado UMA UNICA VEZ, o mais cedo possivel (deps vazias),
// e le location/navigate por ref. Registrar de novo a cada troca de rota
// (como era antes, com [location, navigate] nas deps) abre uma janela onde
// o listener antigo ja foi removido mas o novo ainda nao confirmou registro
// do lado nativo — se o back for pressionado nesse instante, o Android cai
// no comportamento padrao (fecha o app) em vez de chamar este handler.
function useAndroidBackButton() {
  const navigate = useNavigate()
  const location = useLocation()
  const stateRef = useRef({ navigate, location })
  stateRef.current = { navigate, location }

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    let handle
    let cancelled = false
    CapacitorApp.addListener('backButton', () => {
      if (consumeBack()) return
      const { navigate, location } = stateRef.current
      if (location.pathname !== '/') navigate('/')
      else CapacitorApp.exitApp()
    }).then((h) => { if (cancelled) h.remove(); else handle = h })
    return () => { cancelled = true; handle && handle.remove() }
  }, [])
}

function AppShell() {
  const { loading, user } = useAuth()
  useAndroidBackButton()
  if (loading) return <LoadingScreen />

  // LOGIN OBRIGATORIO: sem usuario, so a tela de login (sem menu inferior)
  if (!user) return <LoginPage />

  return (
    <>
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/plano" element={<PlanPage />} />
        <Route path="/doar" element={<DonatePage />} />
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="/diario" element={<JournalPage />} />
        <Route path="/sobre" element={<AboutPage />} />
        <Route path="/biblia" element={<BiblePage />} />
      </Routes>
      <BottomNav />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  )
}
