// src/lib/reminders.js
// Lembrete diario, gratuito, sem servidor.
//
// No app NATIVO (Android/iOS via Capacitor): notificacao local de verdade,
// agendada no sistema operacional pra tocar todo dia as 6h — confiavel,
// nao depende do navegador nem do app estar aberto.
//
// No navegador/PWA: registramos uma "sincronizacao periodica" (Periodic
// Background Sync). O sistema acorda o service worker de tempos em tempos;
// na primeira oportunidade a partir das 6h da manha, ele dispara a
// notificacao "Hora da Palavra" (uma vez por dia).
//
// Limitacoes honestas do modo PWA:
// - Funciona em Android/Chrome com o app INSTALADO na tela inicial.
// - O horario nao e exato (o sistema decide quando acordar o app,
//   geralmente algumas vezes ao dia). A notificacao vem na primeira
//   janela apos as 6h.
// - iPhone/Safari nao suporta isso em PWA.

import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { localDateISO } from './date'

const isNative = Capacitor.isNativePlatform()
const DAILY_NOTIFICATION_ID = 1001

export function reminderSupport() {
  if (isNative) return { possible: true, hasNotifications: true, hasSW: true }
  const hasNotifications = 'Notification' in window
  const hasSW = 'serviceWorker' in navigator
  // periodicSync so existe em Chromium com PWA instalado
  const possible = hasNotifications && hasSW
  return { possible, hasNotifications, hasSW }
}

async function enableNativeDailyReminder() {
  const { display } = await LocalNotifications.checkPermissions()
  let granted = display === 'granted'
  if (!granted) {
    const res = await LocalNotifications.requestPermissions()
    granted = res.display === 'granted'
  }
  if (!granted) return { ok: false, reason: 'Permissão de notificação negada.' }

  await LocalNotifications.schedule({
    notifications: [{
      id: DAILY_NOTIFICATION_ID,
      title: 'Hora da Palavra 🕊️',
      body: 'Sua leitura de hoje está esperando. Que a Palavra te governe hoje.',
      schedule: { on: { hour: 6, minute: 0 }, repeats: true, allowWhileIdle: true },
    }],
  })
  return { ok: true, mode: 'native' }
}

export async function enableDailyReminder() {
  if (isNative) return enableNativeDailyReminder()

  const sup = reminderSupport()
  if (!sup.possible) {
    return { ok: false, reason: 'Este navegador não suporta lembretes.' }
  }

  // 1. Permissao de notificacao
  let perm = Notification.permission
  if (perm === 'default') perm = await Notification.requestPermission()
  if (perm !== 'granted') {
    return { ok: false, reason: 'Permissão de notificação negada.' }
  }

  // 2. Registra a sincronizacao periodica no service worker
  try {
    const reg = await navigator.serviceWorker.ready
    if ('periodicSync' in reg) {
      // Pede para o sistema acordar o app pelo menos 2x ao dia
      await reg.periodicSync.register('pd-daily-reminder', {
        minInterval: 12 * 60 * 60 * 1000,
      })
      return { ok: true, mode: 'periodic' }
    }
    // Fallback: sem periodicSync, ao menos notifica quando o app abre apos as 6h
    return { ok: true, mode: 'on-open' }
  } catch (e) {
    // Alguns navegadores exigem permissao extra ou PWA instalado
    return { ok: true, mode: 'on-open' }
  }
}

// Fallback "ao abrir": se hoje ainda nao lembrou e ja passou das 6h,
// mostra a notificacao quando o app e aberto. Chamar no boot do app.
// So se aplica ao modo PWA/navegador — no app nativo o lembrete e uma
// notificacao agendada de verdade no sistema, nao precisa desse fallback.
export async function maybeNotifyOnOpen() {
  try {
    if (isNative) return
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const today = localDateISO()
    const KEY = 'pd-last-reminder'
    if (localStorage.getItem(KEY) === today) return
    if (new Date().getHours() < 6) return
    localStorage.setItem(KEY, today)
    const reg = await navigator.serviceWorker?.ready
    const title = 'Hora da Palavra 🕊️'
    const opts = {
      body: 'Sua leitura de hoje está esperando. Que a Palavra te governe hoje.',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: 'pd-daily',
    }
    if (reg?.showNotification) reg.showNotification(title, opts)
    else new Notification(title, opts)
  } catch {}
}
