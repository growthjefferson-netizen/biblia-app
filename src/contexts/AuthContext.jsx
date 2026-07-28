// src/contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import {
  onAuthStateChanged, signInWithPopup, signInWithRedirect,
  signInWithCredential, reauthenticateWithCredential, GoogleAuthProvider,
  getRedirectResult, signOut, deleteUser, reauthenticateWithPopup,
} from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'
import { upsertUser, getUser, deleteAllUserData } from '@/lib/firestore'

const AuthContext = createContext(null)

// Rodando dentro do app nativo (Android/iOS via Capacitor)? O Google bloqueia
// login OAuth dentro de WebView embarcada, entao ali usamos o plugin nativo
// (@capacitor-firebase/authentication) em vez do popup/redirect da web.
const isNative = Capacitor.isNativePlatform()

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
    if (!isNative) {
      getRedirectResult(auth).catch((e) => console.error('[Auth] redirect:', e.code))
    }
  }, [])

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

  // Login nativo do Google (sem WebView/redirect): devolve a credencial do
  // Firebase pra sincronizar o SDK web (firebase/auth) com a sessao nativa.
  async function nativeGoogleCredential() {
    // useCredentialManager:false usa o fluxo classico (GoogleSignInClient) em
    // vez da API mais nova (Credential Manager), que só funciona se o
    // aparelho ja tiver uma conta Google configurada nas Configuracoes —
    // em emulador (ou celular sem conta adicionada) ela falha com
    // "No credentials available". O fluxo classico funciona em qualquer caso.
    const result = await FirebaseAuthentication.signInWithGoogle({ useCredentialManager: false })
    const idToken = result.credential?.idToken
    if (!idToken) throw new Error('Login com Google cancelado ou sem token.')
    return GoogleAuthProvider.credential(idToken)
  }

  async function loginWithGoogle() {
    if (isNative) {
      const credential = await nativeGoogleCredential()
      await signInWithCredential(auth, credential)
      return
    }
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (e) {
      if (e.code === 'auth/popup-blocked' || e.code === 'auth/cancelled-popup-request') {
        await signInWithRedirect(auth, googleProvider)
      } else {
        console.error('[Auth] login:', e.code, e.message)
        throw e
      }
    }
  }

  async function logout() {
    if (isNative) {
      try { await FirebaseAuthentication.signOut() } catch {}
    }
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
        if (isNative) {
          const credential = await nativeGoogleCredential()
          await reauthenticateWithCredential(current, credential)
        } else {
          await reauthenticateWithPopup(current, googleProvider)
        }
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
