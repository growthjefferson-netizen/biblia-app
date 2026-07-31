import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import Svg, { Circle } from 'react-native-svg'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'
import { READING_PLAN, TOTAL_DAYS, getPlanDay } from '@/data/readingPlan'
import { getCompletedDays } from '@/lib/firestore'

const STAGES = [
  { name: 'O Princípio', from: 1, to: 50, icon: 'earth-outline', desc: 'Criação, patriarcas e o Êxodo' },
  { name: 'A Lei e o Deserto', from: 51, to: 90, icon: 'document-text-outline', desc: 'A Lei, o Tabernáculo e a peregrinação' },
  { name: 'A Terra Prometida', from: 91, to: 130, icon: 'flag-outline', desc: 'Josué, juízes e os primeiros reis' },
  { name: 'Reis e Salmos', from: 131, to: 175, icon: 'musical-notes-outline', desc: 'Davi, Salomão e a poesia sagrada' },
  { name: 'Os Profetas', from: 176, to: 235, icon: 'flame-outline', desc: 'O chamado ao arrependimento' },
  { name: 'O Messias', from: 236, to: 300, icon: 'sunny-outline', desc: 'A vida, morte e ressurreição de Cristo' },
  { name: 'A Igreja Nascente', from: 301, to: 365, icon: 'people-outline', desc: 'Atos, cartas e a esperança final' },
]

const R = 30
const CIRC = 2 * Math.PI * R

export default function PlanoScreen() {
  const { user, profile } = useAuth()
  const { colors } = useTheme()
  const currentDay = profile?.currentDay || 1
  const [done, setDone] = useState({})
  const [openStage, setOpenStage] = useState(null)

  useEffect(() => {
    if (user) getCompletedDays(user.uid).then(setDone).catch(() => {})
  }, [user])

  const totalDone = Object.keys(done).length || currentDay - 1
  const pct = Math.round((totalDone / TOTAL_DAYS) * 100)
  const todayPlan = getPlanDay(currentDay)

  function stageProgress(s) {
    let d = 0
    for (let i = s.from; i <= s.to; i++) if (done[i] || i < currentDay) d++
    return { d, total: s.to - s.from + 1, pct: Math.round((d / (s.to - s.from + 1)) * 100) }
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ marginRight: 8 }}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.display }]}>Meu Plano</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.ringRow}>
          <View style={{ width: 64, height: 64 }}>
            <Svg width={64} height={64} viewBox="0 0 64 64">
              <Circle cx="32" cy="32" r={R} stroke={colors.greenTint} strokeWidth="6" fill="none" />
              <Circle cx="32" cy="32" r={R} stroke={colors.greenDeep} strokeWidth="6" fill="none"
                strokeDasharray={`${CIRC}`} strokeDashoffset={`${CIRC * (1 - pct / 100)}`}
                strokeLinecap="round" rotation="-90" origin="32,32" />
            </Svg>
            <View style={styles.ringLabel}>
              <Text style={{ color: colors.greenDeep, fontFamily: fonts.bodySemiBold, fontSize: 13 }}>{pct}%</Text>
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 14 }}>{totalDone} de {TOTAL_DAYS} dias</Text>
            <Text style={{ color: colors.greenBright, fontFamily: fonts.body, fontSize: 12, marginTop: 2 }}>
              {TOTAL_DAYS - totalDone} dias restantes na jornada
            </Text>
          </View>
        </View>

        <View style={[styles.currentCard, { backgroundColor: colors.greenDeep }]}>
          <Text style={[styles.currentKicker, { color: colors.onGreen, fontFamily: fonts.mono }]}>VOCÊ ESTÁ NO</Text>
          <Text style={[styles.currentDay, { color: colors.onGreen, fontFamily: fonts.display }]}>Dia {currentDay}</Text>
          <Text style={{ color: colors.onGreen, fontFamily: fonts.body, fontSize: 13.5, opacity: 0.9, marginTop: 2 }}>{todayPlan.title}</Text>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.greenBright, fontFamily: fonts.mono }]}>ETAPAS DA JORNADA</Text>
        {STAGES.map((s, i) => {
          const p = stageProgress(s)
          const isCurrent = currentDay >= s.from && currentDay <= s.to
          const isComplete = p.pct === 100
          const isOpen = openStage === i
          return (
            <View key={i} style={[styles.stage, { backgroundColor: colors.card, borderColor: isCurrent ? colors.greenBright : colors.border }]}>
              <Pressable onPress={() => setOpenStage(isOpen ? null : i)} style={styles.stageHeader}>
                <View style={[styles.stageIcon, { backgroundColor: colors.greenTint }]}>
                  <Ionicons name={isComplete ? 'checkmark' : s.icon} size={19} color={colors.greenBright} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={{ color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 14 }}>{s.name}</Text>
                    {isCurrent && (
                      <View style={[styles.badge, { backgroundColor: colors.greenTint }]}>
                        <Text style={{ color: colors.greenDeep, fontSize: 9.5, fontFamily: fonts.monoMedium }}>ATUAL</Text>
                      </View>
                    )}
                  </View>
                  <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 11.5, marginTop: 1 }}>{s.desc}</Text>
                  <View style={[styles.track, { backgroundColor: colors.greenTint }]}>
                    <View style={[styles.fill, { width: `${Math.max(p.pct, 2)}%`, backgroundColor: colors.greenDeep }]} />
                  </View>
                </View>
                <Text style={{ color: colors.greenBright, fontFamily: fonts.monoMedium, fontSize: 12 }}>{p.d}/{p.total}</Text>
              </Pressable>
              {isOpen && (
                <View style={styles.stageDetail}>
                  {READING_PLAN.slice(s.from - 1, s.to).map((pd) => {
                    const isDone = done[pd.day] || pd.day < currentDay
                    const isToday = pd.day === currentDay
                    return (
                      <View key={pd.day} style={styles.dayRow}>
                        <View style={[styles.dayDot, { backgroundColor: isDone ? colors.greenDeep : isToday ? colors.greenBright : colors.greenTint }]}>
                          <Text style={{ fontSize: 9, fontFamily: fonts.monoMedium, color: isDone || isToday ? colors.onGreen : colors.stone }}>
                            {isDone ? '✓' : pd.day}
                          </Text>
                        </View>
                        <Text style={{ color: isToday ? colors.ink : colors.stone, fontFamily: fonts.body, fontSize: 13, fontWeight: isToday ? '600' : '400' }} numberOfLines={1}>
                          {pd.title}
                        </Text>
                      </View>
                    )
                  })}
                </View>
              )}
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 19 },
  body: { padding: 18, paddingBottom: 60, gap: 8 },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  ringLabel: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  currentCard: { borderRadius: 18, padding: 18, marginBottom: 20 },
  currentKicker: { fontSize: 10.5, letterSpacing: 1, opacity: 0.85 },
  currentDay: { fontSize: 21, marginTop: 4 },
  sectionLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 8 },
  stage: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 4 },
  stageHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  stageIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  track: { height: 5, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  stageDetail: { paddingHorizontal: 14, paddingBottom: 14, gap: 8 },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dayDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
})
