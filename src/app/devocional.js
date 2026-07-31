import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'
import { getDevotionalForDay } from '@/data/devotionals'

export default function DevocionalScreen() {
  const { colors } = useTheme()
  const { day: dayParam } = useLocalSearchParams()
  const day = Number(dayParam) || 1
  const devotional = getDevotionalForDay(day)
  const paragraphs = devotional.body.split('\n\n')

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.displayMedium }]}>
          Devocional de Hoje
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.authorRow}>
          <View style={[styles.avatar, { backgroundColor: colors.greenDeep }]}>
            <Text style={{ color: colors.onGreen, fontSize: 18 }}>✝</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.author, { color: colors.ink, fontFamily: fonts.bodySemiBold }]}>
              {devotional.author}{' '}
              <Text style={{ fontFamily: fonts.body, opacity: 0.65 }}>(inspirado)</Text>
            </Text>
            <Text style={[styles.sourceLine, { color: colors.greenBright, fontFamily: fonts.mono }]}>
              {devotional.source} · {devotional.year}
            </Text>
          </View>
        </View>

        <View style={[styles.verseBox, { backgroundColor: colors.greenTint }]}>
          <Text style={{ color: colors.greenDeep, fontFamily: fonts.body, fontSize: 13.5, fontStyle: 'italic', lineHeight: 20 }}>
            {devotional.verse}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.ink, fontFamily: fonts.display }]}>
          "{devotional.title}"
        </Text>

        {paragraphs.map((p, i) => (
          <Text key={i} style={[styles.paragraph, { color: colors.ink, fontFamily: fonts.body }]}>
            {p}
          </Text>
        ))}

        {devotional.prayer ? (
          <View style={[styles.prayerBox, { backgroundColor: colors.greenTint }]}>
            <Text style={{ color: colors.greenDeep, fontFamily: fonts.bodySemiBold, fontSize: 13 }}>
              🙏 Oração
            </Text>
            <Text style={{ color: colors.greenDeep, fontFamily: fonts.body, fontSize: 13.5, fontStyle: 'italic', lineHeight: 20, marginTop: 4 }}>
              {devotional.prayer}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 16.5 },
  scroll: { padding: 20, paddingBottom: 60 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  author: { fontSize: 14.5 },
  sourceLine: { fontSize: 11, marginTop: 2 },
  verseBox: { borderRadius: 12, padding: 14, marginBottom: 20 },
  title: { fontSize: 21, marginBottom: 16, lineHeight: 27 },
  paragraph: { fontSize: 15.5, lineHeight: 24, marginBottom: 14 },
  prayerBox: { borderRadius: 14, padding: 16, marginTop: 8 },
})
