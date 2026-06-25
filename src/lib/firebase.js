// src/lib/firebase.js
// ─────────────────────────────────────────────────────────────────
// INSTRUÇÕES DE CONFIGURAÇÃO:
//
// 1. Acesse https://console.firebase.google.com
// 2. Clique em "Adicionar projeto" → nomeie "biblia-cronologica"
// 3. Vá em Configurações do projeto → Adicionar app (ícone </> Web)
// 4. Copie o objeto firebaseConfig e cole aqui abaixo
// 5. No console Firebase, ative:
//    - Authentication → Google Sign-In
//    - Firestore Database → Criar banco (modo produção)
//    - Hosting (para deploy)
// ─────────────────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// TODO: Substitua com suas credenciais do Firebase Console
const firebaseConfig = {
  apiKey: "***REMOVED-FIREBASE-KEY***",
  authDomain: "biblia-cronologica-bd2ad.firebaseapp.com",
  projectId: "biblia-cronologica-bd2ad",
  storageBucket: "biblia-cronologica-bd2ad.firebasestorage.app",
  messagingSenderId: "703630507752",
  appId: "1:703630507752:web:789e146b1c94c126c1135d"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()

export default app
