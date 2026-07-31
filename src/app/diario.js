import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'
import { getJournalEntries, toggleHighlight } from '@/lib/firestore'
import { resolveVerse } from '@/lib/bibleApi'
import { getPlanDay } from '@/data/readingPlan'
import { formatShortDatePtBR } from '@/lib/date'

export default function DiarioScreen() {
  const { user } = useAuth()
  const { colors } = useTheme()
  const [loading, setLoading] = useState(true)
  const [groups, setGroups] = useState([])

  useEffect(() => {
    if (!user) return
    let active = true
    getJournalEntries(user.uid).then(async (entries) => {
      const resolved = await Promise.all(entries.map(async (e) => {
        const verse = await resolveVerse(e.verseRef)
        return verse ? { ...e, ...verse } : null
      }))
      const valid = resolved.filter(Boolean)
      const byDay = []
      for (const e of valid) {
        let g = byDay.find((g) => g.day === e.day)
        if (!g) {
          g = { day: e.day, dayTitle: e.day > 0 ? getPlanDay(e.day).title : 'Leitura livre', date: e.date, items: [] }
          byDay.push(g)
        }
        g.items.push(e)
      }
      if (active) { setGroups(byDay); setLoading(false) }
    }).catch(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user])

  function removeHighlight(day, verseRef) {
    setGroups((prev) => prev
      .map((g) => g.day !== day ? g : { ...g, items: g.items.map((it) => it.verseRef === verseRef ? { ...it, highlighted: false } : it).filter((it) => it.highlighted || it.note) })
      .filter((g) => g.items.length > 0))
    if (user) toggleHighlight(user.uid, day, verseRef, false).catch(() => {})
  }

  const totalItems = groups.reduce((n, g) => n + g.items.length, 0)

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ marginRight: 8 }}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.display }]}>Meu Diário</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {loading ? (
          <ActivityIndicator color={colors.greenDeep} style={{ marginTop: 40 }} />
        ) : groups.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="book-outline" size={32} color={colors.greenBright} />
            <Text style={{ color: colors.ink, fontFamily: fonts.display, fontSize: 16, marginTop: 10 }}>Seu diário está vazio</Text>
            <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 }}>
              Grife um versículo durante a leitura — tudo o que você guardar aparece aqui, dia após dia.
            </Text>
            <Pressable onPress={() => router.push('/')} style={[styles.cta, { backgroundColor: colors.greenDeep }]}>
              <Text style={{ color: colors.onGreen, fontFamily: fonts.bodySemiBold, fontSize: 13.5 }}>Ir para a leitura de hoje</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 11.5, marginBottom: 4 }}>
              {totalItems} {totalItems === 1 ? 'REFLEXÃO GUARDADA' : 'REFLEXÕES GUARDADAS'}
            </Text>
            {groups.map((g) => (
              <View key={g.day} style={{ marginTop: 16 }}>
                <View style={styles.groupHeader}>
                  <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 11, letterSpacing: 0.6 }}>
                    {g.day > 0 ? `DIA ${g.day} · ${g.dayTitle.toUpperCase()}` : `📖 ${g.dayTitle.toUpperCase()}`}
                  </Text>
                  {g.date && <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 11 }}> · {formatShortDatePtBR(g.date)}</Text>}
                </View>
                {g.items.map((it) => (
                  <View key={it.verseRef} style={[styles.entry, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {it.highlighted && <Ionicons name="star" size={13} color={colors.greenBright} style={{ marginTop: 2 }} />}
                      <Text style={{ flex: 1, color: colors.ink, fontFamily: fonts.body, fontSize: 14, fontStyle: 'italic', lineHeight: 20 }}>{it.text}</Text>
                      {it.highlighted && (
                        <Pressable onPress={() => removeHighlight(g.day, it.verseRef)} hitSlop={8}>
                          <Ionicons name="close" size={16} color={colors.stone} />
                        </Pressable>
                      )}
                    </View>
                    <Text style={{ color: colors.greenBright, fontFamily: fonts.monoMedium, fontSize: 11, marginTop: 6 }}>{it.reference}</Text>
                    {it.note && (
                      <View style={[styles.note, { backgroundColor: colors.greenTint }]}>
                        <Text style={{ color: colors.greenDeep, fontFamily: fonts.body, fontSize: 13, lineHeight: 19 }}>{it.note}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 19 },
  body: { padding: 18, paddingBottom: 60 },
  empty: { borderRadius: 20, borderWidth: 1, padding: 28, alignItems: 'center', marginTop: 20 },
  cta: { borderRadius: 20, paddingHorizontal: 20, paddingVertical: 11, marginTop: 18 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  entry: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 8 },
  note: { borderRadius: 12, padding: 12, marginTop: 10 },
})
