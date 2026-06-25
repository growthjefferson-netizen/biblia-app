// src/lib/firestore.js
// Camada de serviço — todas as operações com o banco de dados ficam aqui.
// Componentes NUNCA chamam o Firestore diretamente. Sempre passam por aqui.

import {
  doc, getDoc, setDoc, updateDoc,
  collection, getDocs, writeBatch,
  serverTimestamp, increment
} from 'firebase/firestore'
import { db } from './firebase'

// ─── USUÁRIO ───────────────────────────────────────────────────────

/**
 * Cria ou atualiza o perfil do usuário no Firestore.
 * Chamado automaticamente após o login.
 */
export async function upsertUser(user) {
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    // Primeiro login: cria perfil completo
    await setDoc(ref, {
      uid: user.uid,
      name: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      isPremium: false,
      currentDay: 1,           // Dia do plano cronológico (1–365)
      streak: 0,               // Ofensiva atual
      longestStreak: 0,        // Recorde
      totalDaysRead: 0,
      lastReadDate: null,
      joinedAt: serverTimestamp(),
    })
  } else {
    // Logins seguintes: atualiza apenas campos voláteis
    await updateDoc(ref, {
      name: user.displayName,
      photoURL: user.photoURL,
      lastSeenAt: serverTimestamp(),
    })
  }
}

/**
 * Busca o perfil completo do usuário.
 */
export async function getUser(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

// ─── GRIFOS E ANOTAÇÕES ───────────────────────────────────────────

/**
 * Salva ou remove o grifo de um versículo.
 * Path: users/{uid}/highlights/{day}_{verseNum}
 */
export async function toggleHighlight(uid, day, verseNum, isHighlighted) {
  const ref = doc(db, 'users', uid, 'highlights', `${day}_${verseNum}`)
  if (isHighlighted) {
    await setDoc(ref, { day, verseNum, createdAt: serverTimestamp() })
  } else {
    // Usa updateDoc com campo deletado para manter histórico mínimo
    await setDoc(ref, { day, verseNum, deleted: true, deletedAt: serverTimestamp() })
  }
}

/**
 * Salva a anotação de um versículo.
 * Path: users/{uid}/annotations/{day}_{verseNum}
 */
export async function saveAnnotation(uid, day, verseNum, text) {
  const ref = doc(db, 'users', uid, 'annotations', `${day}_${verseNum}`)
  await setDoc(ref, {
    day,
    verseNum,
    text,
    updatedAt: serverTimestamp(),
  }, { merge: true })
}

/**
 * Busca todos os grifos e anotações de um dia específico.
 */
export async function getDayInteractions(uid, day) {
  const [hlSnap, anSnap] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'highlights')),
    getDocs(collection(db, 'users', uid, 'annotations')),
  ])

  const highlights = {}
  hlSnap.forEach(d => {
    const data = d.data()
    if (data.day === day && !data.deleted) highlights[data.verseNum] = true
  })

  const annotations = {}
  anSnap.forEach(d => {
    const data = d.data()
    if (data.day === day) annotations[data.verseNum] = data.text
  })

  return { highlights, annotations }
}

// ─── OFENSIVA (STREAK) ────────────────────────────────────────────

/**
 * Marca o dia como concluído e atualiza a ofensiva.
 * Lógica: se o último dia lido foi ontem → streak++, senão reinicia.
 */
export async function completeDay(uid, day) {
  const userRef = doc(db, 'users', uid)
  const snap = await getDoc(userRef)
  const data = snap.data()

  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
  const lastRead = data.lastReadDate

  // Já leu hoje? Não faz nada
  if (lastRead === today) return { alreadyDone: true }

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const continuing = lastRead === yesterday

  const newStreak = continuing ? (data.streak || 0) + 1 : 1
  const newLongest = Math.max(newStreak, data.longestStreak || 0)
  const nextDay = Math.min(day + 1, 365)

  // Salva progresso do dia
  const progressRef = doc(db, 'users', uid, 'progress', String(day))
  const batch = writeBatch(db)

  batch.set(progressRef, {
    day,
    completedAt: serverTimestamp(),
    date: today,
  })

  batch.update(userRef, {
    streak: newStreak,
    longestStreak: newLongest,
    totalDaysRead: increment(1),
    lastReadDate: today,
    currentDay: nextDay,
  })

  await batch.commit()

  return { newStreak, newLongest, nextDay, lastReadDate: today }
}
