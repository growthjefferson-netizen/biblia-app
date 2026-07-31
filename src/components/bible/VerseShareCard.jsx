import { forwardRef } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { fonts, palettes } from '@/theme/tokens'

const SIZE = 360

// Cartao de compartilhamento SEMPRE na paleta clara — e uma peca de
// conteudo enviada a terceiros, precisa ficar igual pra quem recebe,
// independente do tema do aparelho de quem gerou.
const VerseShareCard = forwardRef(function VerseShareCard({ text, reference, userName }, ref) {
  const colors = palettes.light
  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.card, { backgroundColor: colors.bg, borderColor: colors.greenTint }]}
    >
      <Text style={[styles.mark, { color: colors.greenBright }]}>✦</Text>
      <Text style={[styles.verse, { color: colors.ink, fontFamily: fonts.body }]}>"{text}"</Text>
      <Text style={[styles.ref, { color: colors.greenDeep, fontFamily: fonts.monoMedium }]}>
        {(reference || '').toUpperCase()}
      </Text>
      <View style={[styles.divider, { backgroundColor: colors.line }]} />
      <Text style={[styles.brand, { color: colors.greenDeep, fontFamily: fonts.displayMedium }]}>
        Escritura Diária
      </Text>
      {userName ? (
        <Text style={[styles.by, { color: colors.stone, fontFamily: fonts.body }]}>
          Compartilhado por {userName}
        </Text>
      ) : null}
    </View>
  )
})

export default VerseShareCard

const styles = StyleSheet.create({
  card: {
    width: SIZE, height: SIZE, borderWidth: 1, borderRadius: 24,
    padding: 30, alignItems: 'center', justifyContent: 'center',
  },
  mark: { fontSize: 22, marginBottom: 16 },
  verse: { fontSize: 17, lineHeight: 26, fontStyle: 'italic', textAlign: 'center', marginBottom: 16 },
  ref: { fontSize: 12, letterSpacing: 1.2, marginBottom: 24 },
  divider: { width: 50, height: 1, marginBottom: 16 },
  brand: { fontSize: 15 },
  by: { fontSize: 10.5, marginTop: 5 },
})
