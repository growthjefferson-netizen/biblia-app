import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'
import { BOOKS, fetchChapter, getAdjacentChapter } from '@/lib/bibleApi'
import { getChapterInteractions, saveAnnotation, toggleHighlight } from '@/lib/firestore'
import BottomNav from '@/components/navigation/BottomNav'
import VerseItem from '@/components/bible/VerseItem'

const TESTAMENTS = [
  { key: 'AT', name: 'Antigo Testamento', desc: 'Gênesis a Malaquias', icon: 'library-outline' },
  { key: 'NT', name: 'Novo Testamento', desc: 'Mateus a Apocalipse', icon: 'book-outline' },
]

export default function BibliaScreen() {
  const { user } = useAuth()
  const { colors } = useTheme()
  const [view, setView] = useState('testaments')
  const [testament, setTestament] = useState(null)
  const [book, setBook] = useState(null)
  const [chapter, setChapter] = useState(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [highlights, setHighlights] = useState({})
  const [annotations, setAnnotations] = useState({})
  const scrollRef = useRef(null)

  const bookInfo = book ? BOOKS.find((b) => b.abbrev === book) : null
  const testamentInfo = testament ? TESTAMENTS.find((t) => t.key === testament) : null

  useEffect(() => {
    if (view !== 'reading' || !book || !chapter) return
    let active = true
    setLoading(true); setError(null)
    scrollRef.current?.scrollTo({ y: 0, animated: false })
    fetchChapter(book, chapter)
      .then((d) => { if (active) { setData(d); setLoading(false) } })
      .catch(() => { if (active) { setError('Não foi possível carregar este capítulo.'); setLoading(false) } })
    return () => { active = false }
  }, [view, book, chapter])

  useEffect(() => {
    if (view !== 'reading' || !user || !book || !chapter) return
    let active = true
    getChapterInteractions(user.uid, book, chapter)
      .then(({ highlights: h, annotations: a }) => { if (active) { setHighlights(h); setAnnotations(a) } })
      .catch(() => {})
    return () => { active = false }
  }, [view, user, book, chapter])

  function toggleVerseHighlight(ref) {
    const on = !highlights[ref]
    setHighlights((p) => ({ ...p, [ref]: on }))
    if (user) toggleHighlight(user.uid, 0, ref, on).catch(() => setHighlights((p) => ({ ...p, [ref]: !on })))
  }

  function handleSaveAnnotation(ref, text) {
    setAnnotations((p) => ({ ...p, [ref]: text }))
    if (user) saveAnnotation(user.uid, 0, ref, text).catch(() => {})
  }

  function goAdjacent(dir) {
    const adj = getAdjacentChapter(book, chapter, dir)
    if (!adj) return
    setBook(adj.abbrev); setChapter(adj.chapter)
  }

  const canPrev = book && chapter && !!getAdjacentChapter(book, chapter, -1)
  const canNext = book && chapter && !!getAdjacentChapter(book, chapter, 1)

  function Header({ title, subtitle, onBack }) {
    return (
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.display }]} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={[styles.headerSubtitle, { color: colors.greenBright, fontFamily: fonts.mono }]}>{subtitle}</Text> : null}
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      {view === 'testaments' && <Header title="Bíblia Completa" subtitle="ESCOLHA UM TESTAMENTO" />}
      {view === 'books' && testamentInfo && <Header title={testamentInfo.name} subtitle={testamentInfo.desc.toUpperCase()} onBack={() => setView('testaments')} />}
      {view === 'chapters' && bookInfo && <Header title={bookInfo.name} subtitle={`${bookInfo.chapters} CAPÍTULOS`} onBack={() => setView('books')} />}
      {view === 'reading' && bookInfo && <Header title={`${bookInfo.name} ${chapter}`} onBack={() => setView('chapters')} />}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.body}>
        {view === 'testaments' && TESTAMENTS.map((t) => (
          <Pressable key={t.key} onPress={() => { setTestament(t.key); setView('books') }}
            style={({ pressed }) => [styles.testCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}>
            <View style={[styles.testIcon, { backgroundColor: colors.greenTint }]}>
              <Ionicons name={t.icon} size={22} color={colors.greenBright} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.testName, { color: colors.ink, fontFamily: fonts.display }]}>{t.name}</Text>
              <Text style={[styles.testDesc, { color: colors.stone, fontFamily: fonts.body }]}>{t.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.greenBright} />
          </Pressable>
        ))}

        {view === 'books' && (
          <View style={styles.bookGrid}>
            {BOOKS.filter((b) => b.testament === testament).map((b) => (
              <Pressable key={b.abbrev} onPress={() => { setBook(b.abbrev); setView('chapters') }}
                style={({ pressed }) => [styles.bookCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}>
                <Text style={[styles.bookName, { color: colors.ink, fontFamily: fonts.bodySemiBold }]} numberOfLines={1}>{b.name}</Text>
                <Text style={[styles.bookChapters, { color: colors.stone, fontFamily: fonts.mono }]}>{b.chapters} cap.</Text>
              </Pressable>
            ))}
          </View>
        )}

        {view === 'chapters' && bookInfo && (
          <View style={styles.chapterGrid}>
            {Array.from({ length: bookInfo.chapters }, (_, i) => i + 1).map((n) => (
              <Pressable key={n} onPress={() => { setChapter(n); setView('reading') }}
                style={({ pressed }) => [styles.chapterCell, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}>
                <Text style={{ color: colors.ink, fontFamily: fonts.displayMedium, fontSize: 15 }}>{n}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {view === 'reading' && (
          loading ? (
            <ActivityIndicator color={colors.greenDeep} style={{ marginTop: 40 }} />
          ) : error ? (
            <Text style={{ color: colors.stone, fontFamily: fonts.body, textAlign: 'center', marginTop: 40 }}>{error}</Text>
          ) : data ? (
            <>
              {data.verses.map((v) => {
                const ref = `${book}${chapter}_${v.v}`
                return (
                  <VerseItem
                    key={v.v}
                    verse={v}
                    verseRef={ref}
                    reference={`${data.book} ${chapter}:${v.v}`}
                    highlighted={!!highlights[ref]}
                    annotation={annotations[ref]}
                    onToggleHighlight={toggleVerseHighlight}
                    onSaveAnnotation={handleSaveAnnotation}
                  />
                )
              })}
              <View style={styles.navRow}>
                <Pressable onPress={() => goAdjacent(-1)} disabled={!canPrev}
                  style={[styles.navBtn, { backgroundColor: colors.greenTint, opacity: canPrev ? 1 : 0.4 }]}>
                  <Text style={{ color: colors.greenDeep, fontFamily: fonts.bodySemiBold, fontSize: 13.5 }}>‹ Anterior</Text>
                </Pressable>
                <Pressable onPress={() => goAdjacent(1)} disabled={!canNext}
                  style={[styles.navBtn, { backgroundColor: colors.greenDeep, opacity: canNext ? 1 : 0.4 }]}>
                  <Text style={{ color: colors.onGreen, fontFamily: fonts.bodySemiBold, fontSize: 13.5 }}>Próximo ›</Text>
                </Pressable>
              </View>
            </>
          ) : null
        )}
      </ScrollView>
      <BottomNav />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  backBtn: { padding: 2 },
  headerTitle: { fontSize: 19 },
  headerSubtitle: { fontSize: 10.5, letterSpacing: 0.6, marginTop: 2 },
  body: { padding: 16, paddingBottom: 100, gap: 10 },
  testCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, borderWidth: 1, padding: 18 },
  testIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  testName: { fontSize: 16 },
  testDesc: { fontSize: 11.5, marginTop: 2 },
  bookGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bookCard: { width: '48%', borderRadius: 12, borderWidth: 1, padding: 12 },
  bookName: { fontSize: 13 },
  bookChapters: { fontSize: 10.5, marginTop: 2 },
  chapterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chapterCell: { width: '17%', aspectRatio: 1, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  navBtn: { flex: 1, borderRadius: 20, paddingVertical: 12, alignItems: 'center' },
})
