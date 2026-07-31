import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Circle } from 'react-native-svg'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useStreak } from '@/hooks/useStreak'
import { fonts } from '@/theme/tokens'
import { getPlanDay, TOTAL_DAYS } from '@/data/readingPlan'
import { getDevotionalForDay } from '@/data/devotionals'
import { getEncouragementVerse } from '@/data/encouragementVerses'
import { getReachedMilestones } from '@/data/milestones'
import { localDateISO } from '@/lib/date'
import { getCompletedDates } from '@/lib/firestore'
import BottomNav from '@/components/navigation/BottomNav'

const R = 26
const CIRC = 2 * Math.PI * R
const WEEKDAY_LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

function getGreeting() {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Bom dia'
  if (h >= 12 && h < 18) return 'Boa tarde'
  return 'Boa noite'
}

const QUICK_LINKS = [
  { href: '/diario', icon: 'book-outline', label: 'Diário' },
  { href: '/plano', icon: 'calendar-outline', label: 'Plano' },
  { href: '/doar', icon: 'heart-outline', label: 'Apoiar' },
]

export default function TodayScreen() {
  const { user, profile, loading } = useAuth()
  const { colors } = useTheme()
  const router = useRouter()
  const streak = useStreak()
  const [completedDates, setCompletedDates] = useState({})

  useEffect(() => {
    if (user) getCompletedDates(user.uid).then(setCompletedDates).catch(() => {})
  }, [user])

  if (!loading && !user) return <Redirect href="/login" />
  if (loading || !profile) {
    return <View style={[styles.wrap, { backgroundColor: colors.bg }]} />
  }

  // "Um dia por dia real": se ja concluiu uma leitura hoje (data real), continua
  // mostrando ESSE dia como concluido ate amanha — nao avanca pro proximo dia
  // no mesmo dia civil, mesmo que o Firestore ja tenha incrementado currentDay.
  const todayISO = localDateISO()
  const doneToday = profile.lastReadDate === todayISO
  const day = doneToday ? (profile.lastCompletedDay || profile.currentDay || 1) : (profile.currentDay || 1)
  const planDay = getPlanDay(day)
  const devotional = getDevotionalForDay(day)
  const firstPassage = planDay.passages[0]
  const encouragement = getEncouragementVerse(day)
  const firstName = (user?.displayName || profile.name || 'irmão(ã)').split(' ')[0]
  const pct = Math.min(100, Math.round((day / TOTAL_DAYS) * 100))
  const milestones = getReachedMilestones(streak.streak)

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const iso = localDateISO(d)
    return { iso, done: !!completedDates[iso], isToday: iso === todayISO, letter: WEEKDAY_LETTERS[d.getDay()] }
  })

  const nextDays = [1, 2, 3]
    .map((offset) => day + offset)
    .filter((d) => d <= TOTAL_DAYS)
    .map((d) => ({ day: d, ...getPlanDay(d) }))

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <LinearGradient
          colors={[colors.greenDeep, '#1F6349']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.dayNum, { fontFamily: fonts.mono }]}>
                DIA {String(day).padStart(3, '0')} / {TOTAL_DAYS}
              </Text>
              <Text style={[styles.greeting, { fontFamily: fonts.bodySemiBold }]}>
                {getGreeting()}, {firstName} 🕊️
              </Text>
            </View>
            <View style={styles.ringWrap}>
              <Svg width={60} height={60} viewBox="0 0 60 60">
                <Circle cx="30" cy="30" r={R} stroke="rgba(255,255,255,0.18)" strokeWidth="5" fill="none" />
                <Circle
                  cx="30" cy="30" r={R} stroke="#F3F0E8" strokeWidth="5" fill="none"
                  strokeDasharray={`${CIRC}`} strokeDashoffset={`${CIRC * (1 - pct / 100)}`}
                  strokeLinecap="round" rotation="-90" origin="30,30"
                />
              </Svg>
              <View style={styles.ringLabel}>
                <Text style={{ color: '#F3F0E8', fontFamily: fonts.bodySemiBold, fontSize: 12 }}>{pct}%</Text>
              </View>
            </View>
          </View>

          <View style={styles.streakRow}>
            <Text style={[styles.streakNum, { fontFamily: fonts.display }]}>{streak.streak}</Text>
            <Text style={[styles.streakLabel, { fontFamily: fonts.bodyMedium }]}>
              {streak.emoji} dias seguidos{'\n'}{streak.message}
            </Text>
          </View>

          <View style={styles.weekRow}>
            {weekDays.map((d) => (
              <View key={d.iso} style={styles.weekCell}>
                <View
                  style={[
                    styles.weekDot,
                    { backgroundColor: d.done ? '#F3F0E8' : 'rgba(255,255,255,0.16)' },
                    d.isToday && { borderWidth: 2, borderColor: '#F3F0E8' },
                  ]}
                >
                  {d.done && <Ionicons name="checkmark" size={12} color={colors.greenDeep} />}
                </View>
                <Text style={styles.weekLetter}>{d.letter}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.quickRow}>
          {QUICK_LINKS.map((q) => (
            <Pressable
              key={q.href}
              onPress={() => router.push(q.href)}
              style={({ pressed }) => [styles.quickBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
            >
              <Ionicons name={q.icon} size={18} color={colors.greenBright} />
              <Text style={{ color: colors.ink, fontFamily: fonts.bodyMedium, fontSize: 12 }}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.body}>
          {milestones.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgeRow}>
              {milestones.map((m) => (
                <View key={m.step} style={[styles.badge, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={{ fontSize: 16 }}>{m.emoji}</Text>
                  <Text style={{ color: colors.ink, fontFamily: fonts.bodyMedium, fontSize: 11.5 }}>{m.step} dias</Text>
                </View>
              ))}
            </ScrollView>
          )}

          <Pressable
            onPress={() => router.push(`/devocional?day=${day}`)}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: colors.greenTint }]}>
              <Text style={{ color: colors.greenBright }}>✦</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.kicker, { color: colors.greenBright, fontFamily: fonts.mono }]}>
                DEVOCIONAL · {devotional.author.toUpperCase()}
              </Text>
              <Text style={[styles.cardTitle, { color: colors.ink, fontFamily: fonts.display }]}>
                {devotional.title}
              </Text>
              <Text style={[styles.cardText, { color: colors.stone, fontFamily: fonts.body }]} numberOfLines={3}>
                {devotional.body}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push(`/leitura?day=${day}`)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: doneToday ? colors.greenTint : colors.cardAlt,
                borderColor: doneToday ? colors.greenBright : colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: doneToday ? colors.greenDeep : colors.greenTint }]}>
              <Text style={{ color: doneToday ? colors.onGreen : colors.greenBright }}>
                {doneToday ? '✓' : '📖'}
              </Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.kicker, { color: colors.greenBright, fontFamily: fonts.mono }]}>
                {doneToday ? 'LEITURA CONCLUÍDA' : 'LEITURA DE HOJE'}
              </Text>
              <Text style={[styles.cardTitle, { color: colors.ink, fontFamily: fonts.display }]}>
                {planDay.title}
              </Text>
              <Text style={[styles.cardText, { color: colors.stone, fontFamily: fonts.body }]}>
                {doneToday ? 'Toque para reler' : devotional.verse}
              </Text>
              <View style={[styles.ref, { backgroundColor: colors.greenTint }]}>
                <Text style={{ color: colors.greenBright, fontFamily: fonts.monoMedium, fontSize: 10.5 }}>
                  {firstPassage.abbrev.toUpperCase()} {firstPassage.chapters[0]}
                </Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push(`/leitura?day=${day}`)}
            disabled={doneToday}
            style={({ pressed }) => [
              styles.cta,
              { backgroundColor: doneToday ? colors.stone : colors.greenDeep, opacity: pressed ? 0.85 : doneToday ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.ctaText, { color: colors.onGreen, fontFamily: fonts.displayMedium }]}>
              {doneToday ? 'Leitura concluída hoje 🙏' : 'Continuar leitura'}
            </Text>
          </Pressable>
          {doneToday && (
            <Text style={[styles.doneCaption, { color: colors.stone, fontFamily: fonts.body }]}>
              Volte amanhã para o próximo dia
            </Text>
          )}

          <View style={[styles.verseCard, { backgroundColor: colors.greenTint }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fonts.body, fontSize: 13.5, fontStyle: 'italic', lineHeight: 20, textAlign: 'center' }}>
              "{encouragement.text}"
            </Text>
            <Text style={{ color: colors.greenBright, fontFamily: fonts.monoMedium, fontSize: 11, textAlign: 'center', marginTop: 8 }}>
              {encouragement.ref.toUpperCase()}
            </Text>
          </View>

          {nextDays.length > 0 && (
            <View style={styles.nextSection}>
              <Text style={[styles.sectionLabel, { color: colors.greenBright, fontFamily: fonts.mono }]}>
                O QUE VEM A SEGUIR
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {nextDays.map((nd) => (
                  <Pressable
                    key={nd.day}
                    onPress={() => router.push(`/devocional?day=${nd.day}`)}
                    style={({ pressed }) => [styles.nextCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
                  >
                    <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 10 }}>DIA {nd.day}</Text>
                    <Text style={{ color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 13, marginTop: 4 }} numberOfLines={2}>
                      {nd.title}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: { paddingTop: 64, paddingHorizontal: 22, paddingBottom: 22 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start' },
  dayNum: { fontSize: 11, letterSpacing: 1.2, color: '#9BCBAE', marginBottom: 6 },
  greeting: { fontSize: 17, color: '#F3F0E8' },
  ringWrap: { width: 60, height: 60, marginLeft: 12 },
  ringLabel: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  streakRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12, marginTop: 18 },
  streakNum: { fontSize: 48, color: '#F3F0E8', letterSpacing: -1 },
  streakLabel: { fontSize: 13, color: '#F3F0E8', opacity: 0.9, lineHeight: 18 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  weekCell: { alignItems: 'center', gap: 5 },
  weekDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  weekLetter: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  quickRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, marginTop: 14 },
  quickBtn: { flex: 1, alignItems: 'center', gap: 5, borderRadius: 14, borderWidth: 1, paddingVertical: 12 },
  body: { padding: 18, paddingTop: 4, gap: 14 },
  badgeRow: { gap: 8, paddingRight: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7 },
  card: { borderRadius: 16, padding: 16, flexDirection: 'row', gap: 12, borderWidth: 1 },
  icon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, gap: 4 },
  kicker: { fontSize: 10, letterSpacing: 1 },
  cardTitle: { fontSize: 18 },
  cardText: { fontSize: 13.5, lineHeight: 19 },
  ref: { alignSelf: 'flex-start', marginTop: 4, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  cta: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  ctaText: { fontSize: 15.5 },
  doneCaption: { fontSize: 12, textAlign: 'center', marginTop: 8 },
  verseCard: { borderRadius: 16, padding: 18, marginTop: 4 },
  nextSection: { marginTop: 6 },
  sectionLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 10 },
  nextCard: { width: 150, borderRadius: 14, borderWidth: 1, padding: 12 },
})
