// src/contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'
import { upsertUser, getUser } from '@/lib/firestore'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)          // dados do Firebase Auth
  const [profile, setProfile] = useState(null)    // dados do Firestore
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Garante que o perfil existe no Firestore
        await upsertUser(firebaseUser)
        const profileData = await getUser(firebaseUser.uid)
        setUser(firebaseUser)
        setProfile(profileData)
      } else {
        setUser(null)
        setProfile(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  // Atualiza o perfil local sem ir ao Firestore (otimista)
  const refreshProfile = async () => {
    if (!user) return
    const profileData = await getUser(user.uid)
    setProfile(profileData)
  }

  const updateProfileLocally = (updates) => {
    setProfile(prev => ({
      ...prev,
      ...(typeof updates === 'function' ? updates(prev) : updates),
    }))
  }

  async function loginWithGoogle() {
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      console.error('Erro no login:', err)
      throw err
    }
  }

  async function logout() {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      loginWithGoogle,
      logout,
      refreshProfile,
      updateProfileLocally,
      isPremium: profile?.isPremium ?? false,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
