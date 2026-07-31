// src/lib/firestore.js
// Camada de servico do Firestore. Toda leitura/escrita passa por aqui.

import {
  doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, getDocs, writeBatch,
  serverTimestamp, increment,
} from 'firebase/firestore'
import { db } from './firebase'
import { TOTAL_DAYS } from '@/data/readingPlan'
import { localDateISO, localYesterdayISO } from './date'

// Sanitiza texto do usuario (remove tags HTML — defesa contra XSS)
function sanitize(text) {
  if (typeof text !== 'string') return ''
  return text.replace(/<[^>]*>/g, '').slice(0, 5000)
}

export async function upsertUser(user) {
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      name: user.displayName || 'Irmao(a)',
      email: user.email || '',
      photoURL: user.photoURL || '',
      currentDay: 1,
      streak: 0,
      longestStreak: 0,
      totalDaysRead: 0,
      lastReadDate: null,
      joinedAt: serverTimestamp(),
    })
  } else {
    await updateDoc(ref, {
      name: user.displayName || snap.data().name,
      photoURL: user.photoURL || snap.data().photoURL || '',
      lastSeenAt: serverTimestamp(),
    })
  }
}

export async function getUser(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

export async function toggleHighlight(uid, day, verseRef, isOn) {
  const ref = doc(db, 'users', uid, 'highlights', `${day}_${verseRef}`)
  await setDoc(ref, {
    day, verseRef, active: isOn, updatedAt: serverTimestamp(),
  })
}

export async function saveAnnotation(uid, day, verseRef, text) {
  const ref = doc(db, 'users', uid, 'annotations', `${day}_${verseRef}`)
  await setDoc(ref, {
    day, verseRef, text: sanitize(text), updatedAt: serverTimestamp(),
  }, { merge: true })
}

export async function getDayInteractions(uid, day) {
  const [hlSnap, anSnap] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'highlights')),
    getDocs(collection(db, 'users', uid, 'annotations')),
  ])
  const highlights = {}
  hlSnap.forEach((d) => {
    const v = d.data()
    if (v.day === day && v.active) highlights[v.verseRef] = true
  })
  const annotations = {}
  anSnap.forEach((d) => {
    const v = d.data()
    if (v.day === day && v.text) annotations[v.verseRef] = v.text
  })
  return { highlights, annotations }
}

// Grifos/anotacoes de UM capitulo especifico, buscando pelo prefixo do
// verseRef (nao pelo campo "day") — funciona tanto para versos lidos no
// plano quanto na Biblia Completa (leitura livre, sem dia associado).
export async function getChapterInteractions(uid, abbrev, chapter) {
  const prefix = `${abbrev}${chapter}_`
  const [hlSnap, anSnap] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'highlights')),
    getDocs(collection(db, 'users', uid, 'annotations')),
  ])
  const highlights = {}
  hlSnap.forEach((d) => {
    const v = d.data()
    if (v.active && v.verseRef?.startsWith(prefix)) highlights[v.verseRef] = true
  })
  const annotations = {}
  anSnap.forEach((d) => {
    const v = d.data()
    if (v.text && v.verseRef?.startsWith(prefix)) annotations[v.verseRef] = v.text
  })
  return { highlights, annotations }
}

// Reune TODOS os grifos e anotacoes do usuario, junto com a data real em que
// cada dia foi concluido — a base do Diario Espiritual.
export async function getJournalEntries(uid) {
  const [hlSnap, anSnap, prSnap] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'highlights')),
    getDocs(collection(db, 'users', uid, 'annotations')),
    getDocs(collection(db, 'users', uid, 'progress')),
  ])

  const completedDates = {}
  prSnap.forEach((d) => { completedDates[d.data().day] = d.data().date || null })

  // Chave "{day}_{verseRef}" -> entrada combinada (um verso pode ter grifo, anotacao, ou os dois)
  const byKey = {}
  function entryFor(day, verseRef) {
    const key = `${day}_${verseRef}`
    if (!byKey[key]) byKey[key] = { day, verseRef, highlighted: false, note: null, date: completedDates[day] || null }
    return byKey[key]
  }

  hlSnap.forEach((d) => {
    const v = d.data()
    if (v.active) entryFor(v.day, v.verseRef).highlighted = true
  })
  anSnap.forEach((d) => {
    const v = d.data()
    if (v.text) entryFor(v.day, v.verseRef).note = v.text
  })

  return Object.values(byKey).sort((a, b) => b.day - a.day)
}

export async function getCompletedDays(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'progress'))
  const days = {}
  snap.forEach((d) => { days[d.data().day] = true })
  return days
}

// Datas civis (YYYY-MM-DD) em que o usuario concluiu alguma leitura — base
// da mini sequencia semanal (habito-tracker) da Home.
export async function getCompletedDates(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'progress'))
  const dates = {}
  snap.forEach((d) => { if (d.data().date) dates[d.data().date] = true })
  return dates
}

// Verifica se UM dia especifico ja foi concluido (persistencia do estado)
export async function isDayCompleted(uid, day) {
  const ref = doc(db, 'users', uid, 'progress', String(day))
  const snap = await getDoc(ref)
  return snap.exists()
}

export async function completeDay(uid, day) {
  const userRef = doc(db, 'users', uid)
  const snap = await getDoc(userRef)
  const data = snap.data()
  const today = localDateISO()
  if (data.lastReadDate === today) return { alreadyDone: true }

  const yesterday = localYesterdayISO()
  const continuing = data.lastReadDate === yesterday
  const newStreak = continuing ? (data.streak || 0) + 1 : 1
  const newLongest = Math.max(newStreak, data.longestStreak || 0)
  const nextDay = Math.min(day + 1, TOTAL_DAYS)

  const batch = writeBatch(db)
  batch.set(doc(db, 'users', uid, 'progress', String(day)), {
    day, completedAt: serverTimestamp(), date: today,
  })
  batch.update(userRef, {
    streak: newStreak,
    longestStreak: newLongest,
    totalDaysRead: increment(1),
    lastReadDate: today,
    lastCompletedDay: day,
    currentDay: nextDay,
  })
  await batch.commit()
  return { newStreak, newLongest, nextDay, lastCompletedDay: day, lastReadDate: today }
}

// Apaga todos os documentos de uma subcolecao do usuario, em lotes de ate
// 450 (limite do Firestore e 500 por batch — fica uma margem de seguranca).
async function deleteSubcollection(uid, name) {
  const snap = await getDocs(collection(db, 'users', uid, name))
  const docs = snap.docs
  for (let i = 0; i < docs.length; i += 450) {
    const batch = writeBatch(db)
    docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
}

// Exclusao de conta de verdade: apaga grifos, anotacoes, progresso e o
// perfil do usuario no Firestore. Precisa rodar ANTES de apagar o usuario
// no Firebase Auth (as regras exigem request.auth valido para o delete).
export async function deleteAllUserData(uid) {
  await deleteSubcollection(uid, 'highlights')
  await deleteSubcollection(uid, 'annotations')
  await deleteSubcollection(uid, 'progress')
  await deleteDoc(doc(db, 'users', uid))
}
