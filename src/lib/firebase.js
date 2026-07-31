// src/lib/firebase.js
// Inicializacao do Firebase com seguranca:
// - Credenciais via variaveis de ambiente (EXPO_PUBLIC_*, carregadas do .env pelo Expo), nao no codigo-fonte
// - Auth com persistencia nativa (AsyncStorage) — sem isso a sessao nao sobrevive a um restart do app
//
// App Check (reCAPTCHA v3) do app web foi removido: nao existe equivalente
// web nessa API para React Native. Se quisermos abuso-protection depois,
// e via @react-native-firebase/app-check (Play Integrity), nao esta URI.
//
// Firestore SEM cache offline persistente: o `persistentLocalCache` do SDK
// JS depende de IndexedDB, que nao existe em React Native (so cai pra
// memoria, com um warning). Nao e um problema pratico aqui — a Biblia e os
// devocionais ja sao 100% locais (src/data), so os dados do usuario
// (grifos/anotacoes/progresso) dependem de rede, e ja dependiam antes.

import { initializeApp } from 'firebase/app'
import { initializeAuth, getReactNativePersistence, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import AsyncStorage from '@react-native-async-storage/async-storage'

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
})
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export const db = getFirestore(app)

export default app
