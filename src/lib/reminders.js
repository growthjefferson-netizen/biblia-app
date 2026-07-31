// src/lib/reminders.js
// Lembrete diario: notificacao local agendada no sistema pra tocar todo dia
// as 6h, confiavel, nao depende do app estar aberto.

import * as Notifications from 'expo-notifications'

const DAILY_NOTIFICATION_ID = 'daily-reminder'
const CHANNEL_ID = 'daily-reminder'

async function ensurePermission() {
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  const requested = await Notifications.requestPermissionsAsync()
  return requested.granted
}

export async function enableDailyReminder() {
  const granted = await ensurePermission()
  if (!granted) return { ok: false, reason: 'Permissão de notificação negada.' }

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Lembrete diário',
    importance: Notifications.AndroidImportance.DEFAULT,
  })

  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIFICATION_ID).catch(() => {})

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_NOTIFICATION_ID,
    content: {
      title: 'Hora da Palavra 🕊️',
      body: 'Sua leitura de hoje está esperando. Que a Palavra te governe hoje.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      channelId: CHANNEL_ID,
      hour: 6,
      minute: 0,
    },
  })
  return { ok: true }
}

export async function disableDailyReminder() {
  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIFICATION_ID).catch(() => {})
}
