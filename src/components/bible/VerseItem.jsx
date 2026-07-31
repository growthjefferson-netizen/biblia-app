import { useEffect, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { useAuth } from '@/contexts/AuthContext'
import { useVerseShare } from '@/contexts/VerseShareContext'
import { fonts } from '@/theme/tokens'
import { splitDivineSpeech } from '@/lib/divineSpeech'

export default function VerseItem({ verse, verseRef, reference, highlighted, annotation, onToggleHighlight, onSaveAnnotation }) {
  const { colors } = useTheme()
  const { user } = useAuth()
  const shareVerse = useVerseShare()
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(annotation || '')
  const [sharing, setSharing] = useState(false)

  useEffect(() => setNote(annotation || ''), [annotation])

  const hasNote = !!(annotation && annotation.trim())
  const speechSegments = splitDivineSpeech(verse.text)

  function handleSave() {
    onSaveAnnotation(verseRef, note)
    setEditing(false)
    setExpanded(false)
  }

  function cancelEdit() {
    setNote(annotation || '')
    setEditing(false)
    setExpanded(false)
  }

  async function handleShare() {
    if (sharing) return
    setSharing(true)
    const userName = (user?.displayName || '').split(' ')[0]
    const res = await shareVerse({ text: verse.text, reference, userName })
    setSharing(false)
    setExpanded(false)
    if (!res.ok && res.reason) Alert.alert('Não foi possível compartilhar', res.reason)
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setExpanded((e) => !e)}
        style={[styles.row, highlighted && { backgroundColor: colors.greenTint, borderRadius: 8 }]}
      >
        <Text style={[styles.num, { color: colors.greenBright, fontFamily: fonts.mono }]}>{verse.v} </Text>
        <Text style={[styles.text, { color: colors.ink, fontFamily: fonts.body }]}>
          {speechSegments.map((seg, i) => (
            <Text key={i} style={seg.kind ? { color: colors.divine, fontFamily: fonts.bodyMedium } : null}>
              {seg.text}
            </Text>
          ))}
        </Text>
        {hasNote && !editing && (
          <Ionicons name="create-outline" size={13} color={colors.stone} style={styles.noteMark} />
        )}
      </Pressable>

      {expanded && !editing && (
        <View style={[styles.actions, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Pressable onPress={() => { onToggleHighlight(verseRef); setExpanded(false) }} style={styles.actionBtn}>
            <Ionicons name={highlighted ? 'bookmark' : 'bookmark-outline'} size={15} color={colors.greenBright} />
            <Text style={[styles.actionText, { color: colors.greenBright, fontFamily: fonts.bodyMedium }]}>
              {highlighted ? 'Remover grifo' : 'Grifar'}
            </Text>
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={() => setEditing(true)} style={styles.actionBtn}>
            <Ionicons name="pencil-outline" size={15} color={colors.ink} />
            <Text style={[styles.actionText, { color: colors.ink, fontFamily: fonts.bodyMedium }]}>
              {hasNote ? 'Editar anotação' : 'Anotar'}
            </Text>
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={handleShare} disabled={sharing} style={styles.actionBtn}>
            <Ionicons name={sharing ? 'hourglass-outline' : 'share-outline'} size={15} color={colors.ink} />
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={() => setExpanded(false)} style={styles.actionBtn} hitSlop={6}>
            <Ionicons name="close" size={15} color={colors.stone} />
          </Pressable>
        </View>
      )}

      {editing && (
        <View style={[styles.noteBox, { backgroundColor: colors.greenTint }]}>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Escreva sua reflexão..."
            placeholderTextColor={colors.stone}
            multiline
            style={[styles.noteInput, { color: colors.ink, fontFamily: fonts.body }]}
          />
          <View style={styles.noteActions}>
            <Pressable onPress={cancelEdit} hitSlop={6}>
              <Text style={{ color: colors.stone, fontFamily: fonts.bodyMedium, fontSize: 12.5 }}>Cancelar</Text>
            </Pressable>
            <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: colors.greenDeep }]}>
              <Text style={{ color: colors.onGreen, fontFamily: fonts.bodySemiBold, fontSize: 12.5 }}>Salvar</Text>
            </Pressable>
          </View>
        </View>
      )}

      {hasNote && !editing && !expanded && (
        <Pressable onPress={() => setEditing(true)} style={[styles.noteBox, { backgroundColor: colors.greenTint }]}>
          <Text style={{ color: colors.greenDeep, fontFamily: fonts.body, fontSize: 13, fontStyle: 'italic', lineHeight: 18 }}>
            {annotation}
          </Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 4, paddingHorizontal: 6 },
  num: { fontSize: 11, marginTop: 5 },
  text: { flex: 1, fontSize: 15.5, lineHeight: 25 },
  noteMark: { marginLeft: 4, marginTop: 6 },
  actions: {
    flexDirection: 'row', alignItems: 'stretch', alignSelf: 'flex-start',
    marginLeft: 28, marginBottom: 6, borderRadius: 12, borderWidth: 1, overflow: 'hidden',
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 8 },
  actionText: { fontSize: 12.5 },
  sep: { width: 1 },
  noteBox: { marginLeft: 28, marginRight: 8, marginBottom: 8, borderRadius: 10, padding: 10 },
  noteInput: { fontSize: 14, lineHeight: 20, minHeight: 60, textAlignVertical: 'top', padding: 0 },
  noteActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 14, marginTop: 8 },
  saveBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
})
