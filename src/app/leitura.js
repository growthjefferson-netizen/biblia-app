import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'
import { useReading } from '@/hooks/useReading'
import { getPlanDay } from '@/data/readingPlan'
import VerseItem from '@/components/bible/VerseItem'

const SECONDS_TO_READ = 5

export default function LeituraScreen() {
  const { colors } = useTheme()
  const { day: dayParam } = useLocalSearchParams()
  const day = Number(dayParam) || 1
  const planDay = getPlanDay(day)
  const {
    chapters, highlights, annotations, loadingText, error,
    completeDay, canComplete, completed, readChapters, markChapterRead,
    toggleHighlight, saveAnnotation,
  } = useReading(day)

  const [idx, setIdx] = useState(0)
  const scrollRef = useRef(null)
  const contentHeight = useRef(0)
  const layoutHeight = useRef(0)

  const total = chapters.length
  const current = chapters[idx]
  const isRead = !!readChapters[idx]
  const allRead = total > 0 && chapters.every((_, i) => readChapters[i])

  useEffect(() => {
    if (!chapters.length) return
    const firstUnread = chapters.findIndex((_, i) => !readChapters[i])
    setIdx(firstUnread === -1 ? 0 : firstUnread)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapters.length])

  useEffect(() => {
    if (!current || isRead) return
    let localTime = false
    let localScroll = false
    let marked = false
    function tryMark() {
      if (marked) return
      if (localTime && localScroll) { marked = true; markChapterRead(idx) }
    }
    const timer = setTimeout(() => { localTime = true; tryMark() }, SECONDS_TO_READ * 1000)
    const measureTimer = setTimeout(() => {
      if (contentHeight.current <= layoutHeight.current + 12) { localScroll = true; tryMark() }
    }, 500)
    return () => { clearTimeout(timer); clearTimeout(measureTimer) }
  }, [idx, current, isRead, markChapterRead])

  function handleScroll(e) {
    if (isRead) return
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent
    if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 24) {
      markChapterRead(idx)
    }
  }

  function goTo(newIdx) {
    if (newIdx < 0 || newIdx >= total) return
    setIdx(newIdx)
    scrollRef.current?.scrollTo({ y: 0, animated: false })
  }

  async function handleFinish() {
    try { await completeDay(); router.back() } catch {}
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 10.5 }} numberOfLines={1}>
            DIA {day} · {planDay.title.toUpperCase()}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.display }]} numberOfLines={1}>
            {current ? `${current.book} ${current.chapter}` : ''}
          </Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      {total > 1 && (
        <View style={[styles.dotsRow, { borderBottomColor: colors.border }]}>
          {chapters.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === idx && styles.dotActive,
                { backgroundColor: readChapters[i] ? colors.greenDeep : i === idx ? colors.greenBright : colors.line },
              ]}
            />
          ))}
        </View>
      )}

      {loadingText ? (
        <View style={styles.center}><ActivityIndicator color={colors.greenDeep} /></View>
      ) : error ? (
        <View style={styles.center}><Text style={{ color: colors.stone, fontFamily: fonts.body }}>{error}</Text></View>
      ) : current ? (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          onScroll={handleScroll}
          scrollEventThrottle={100}
          onContentSizeChange={(w, h) => { contentHeight.current = h }}
          onLayout={(e) => { layoutHeight.current = e.nativeEvent.layout.height }}
        >
          {current.verses.map((v) => {
            const ref = `${current.abbrev}${current.chapter}_${v.v}`
            return (
              <VerseItem
                key={v.v}
                verse={v}
                verseRef={ref}
                reference={`${current.book} ${current.chapter}:${v.v}`}
                highlighted={!!highlights[ref]}
                annotation={annotations[ref]}
                onToggleHighlight={toggleHighlight}
                onSaveAnnotation={saveAnnotation}
              />
            )
          })}
        </ScrollView>
      ) : null}

      {!loadingText && !error && current && (
        <View style={[styles.navBar, { borderTopColor: colors.border }]}>
          <Pressable
            onPress={() => goTo(idx - 1)}
            disabled={idx === 0}
            style={[styles.navCircle, { backgroundColor: colors.greenTint, opacity: idx === 0 ? 0.4 : 1 }]}
          >
            <Ionicons name="chevron-back" size={20} color={colors.greenDeep} />
          </Pressable>

          <View style={{ flex: 1, alignItems: 'center' }}>
            {isRead ? (
              <View style={styles.readBadge}>
                <Ionicons name="checkmark-circle" size={14} color={colors.greenDeep} />
                <Text style={{ color: colors.greenDeep, fontFamily: fonts.bodySemiBold, fontSize: 12 }}>Capítulo lido</Text>
              </View>
            ) : (
              <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 12 }}>Leia com calma...</Text>
            )}
            <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 10.5, marginTop: 2 }}>
              {idx + 1} DE {total}
            </Text>
          </View>

          {idx < total - 1 ? (
            <Pressable
              onPress={() => isRead && goTo(idx + 1)}
              disabled={!isRead}
              style={[styles.navCircle, { backgroundColor: isRead ? colors.greenDeep : colors.greenTint, opacity: isRead ? 1 : 0.5 }]}
            >
              <Ionicons name="chevron-forward" size={20} color={isRead ? colors.onGreen : colors.greenDeep} />
            </Pressable>
          ) : (
            <Pressable
              onPress={handleFinish}
              disabled={!canComplete}
              style={[styles.finishBtn, { backgroundColor: completed ? colors.stone : colors.greenDeep, opacity: canComplete ? 1 : 0.5 }]}
            >
              <Text style={{ color: colors.onGreen, fontFamily: fonts.bodySemiBold, fontSize: 13.5 }}>
                {completed ? 'Lido hoje ✓' : allRead ? 'Concluir' : 'Leia até o fim'}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, marginTop: 1 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: 10, borderBottomWidth: 1 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotActive: { width: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 16, paddingBottom: 32 },
  navBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingTop: 12, paddingBottom: 28, borderTopWidth: 1,
  },
  navCircle: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  readBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  finishBtn: { borderRadius: 20, paddingVertical: 13, paddingHorizontal: 20, alignItems: 'center' },
})
