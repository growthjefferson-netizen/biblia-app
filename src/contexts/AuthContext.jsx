// src/contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin'
import {
  onAuthStateChanged, signInWithCredential, reauthenticateWithCredential,
  GoogleAuthProvider, signOut, deleteUser,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { upsertUser, getUser, deleteAllUserData } from '@/lib/firestore'

const AuthContext = createContext(null)

// Web Client ID do Firebase (console Firebase > Authentication > Google >
// Web SDK configuration) — e o que o Google Sign-In nativo usa pra emitir
// um idToken que o Firebase Auth aceita, mesmo o login acontecendo 100%
// dentro do app Android (nao existe WebView/popup aqui).
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
})

function localProfile(u) {
  return {
    uid: u.uid, name: u.displayName, email: u.email, photoURL: u.photoURL,
    currentDay: 1, streak: 0, longestStreak: 0, totalDaysRead: 0, lastReadDate: null,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setUser(fbUser)
        try {
          await upsertUser(fbUser)
          setProfile((await getUser(fbUser.uid)) || localProfile(fbUser))
        } catch (e) {
          console.error('[Auth] firestore:', e.code)
          setProfile(localProfile(fbUser))
        }
      } else {
        setUser(null); setProfile(null)
      }
      setLoading(false)
    })
  }, [])

  // Login nativo do Google: devolve a credencial do Firebase a partir do
  // idToken do Google Sign-In nativo, pra sincronizar com o firebase/auth.
  async function nativeGoogleCredential() {
    await GoogleSignin.hasPlayServices()
    const response = await GoogleSignin.signIn()
    if (!isSuccessResponse(response)) throw new Error('Login com Google cancelado.')
    const idToken = response.data.idToken
    if (!idToken) throw new Error('Login com Google sem token.')
    return GoogleAuthProvider.credential(idToken)
  }

  async function loginWithGoogle() {
    const credential = await nativeGoogleCredential()
    await signInWithCredential(auth, credential)
  }

  async function logout() {
    try { await GoogleSignin.signOut() } catch {}
    await signOut(auth)
  }

  // Exclusao de conta de verdade: apaga os dados no Firestore (grifos,
  // anotacoes, progresso, perfil) e so depois o usuario no Firebase Auth —
  // nessa ordem, porque as regras do Firestore exigem autenticacao valida
  // para o delete. Se a sessao estiver "velha", o Firebase Auth pede
  // reautenticacao antes de deletar; tratamos isso automaticamente.
  async function deleteAccount() {
    const current = auth.currentUser
    if (!current) return
    await deleteAllUserData(current.uid)
    try {
      await deleteUser(current)
    } catch (e) {
      if (e.code === 'auth/requires-recent-login') {
        const credential = await nativeGoogleCredential()
        await reauthenticateWithCredential(current, credential)
        await deleteUser(current)
      } else {
        throw e
      }
    }
  }

  function updateProfileLocally(updates) {
    setProfile((p) => ({ ...p, ...updates }))
  }

  async function refreshProfile() {
    if (user) {
      try { const p = await getUser(user.uid); if (p) setProfile(p) } catch {}
    }
  }

  return (
    <AuthContext.Provider value={{
      user, profile, loading,
      loginWithGoogle, logout, deleteAccount, updateProfileLocally, refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}
