import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import QRCode from 'react-native-qrcode-svg'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'
import { PIX_PAYLOAD, PIX_KEY_DISPLAY, PIX_KEY_TYPE, PIX_RECEIVER } from '@/lib/pixConfig'

export default function DoarScreen() {
  const { colors } = useTheme()
  const [copied, setCopied] = useState(false)

  async function copyPix() {
    await Clipboard.setStringAsync(PIX_PAYLOAD)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ marginRight: 8 }}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.display }]}>Doação</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 10.5, letterSpacing: 1 }}>SUSTENTO DO PROJETO</Text>
          <Text style={[styles.title, { color: colors.ink, fontFamily: fonts.display }]}>Ajude a Palavra a chegar mais longe</Text>
          <Text style={[styles.pitch, { color: colors.stone, fontFamily: fonts.body }]}>
            O Escritura Diária não cobra assinatura, não mostra anúncio e não vai passar a cobrar
            amanhã. Ele existe porque alguém decidiu que ler a Bíblia todo dia não deveria ter preço.
            Se esse app já fez diferença na sua rotina, uma oferta livre via Pix ajuda a manter o
            projeto de pé.
          </Text>

          <View style={styles.qrWrap}>
            <View style={styles.qrBox}>
              <QRCode value={PIX_PAYLOAD} size={172} color="#2D2D2D" backgroundColor="#FFFFFF" />
            </View>
          </View>

          <View style={[styles.keyRow, { backgroundColor: colors.greenTint }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 11 }}>Chave Pix ({PIX_KEY_TYPE})</Text>
              <Text style={{ color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 13 }}>{PIX_KEY_DISPLAY}</Text>
            </View>
            <View style={[styles.receiverTag, { backgroundColor: colors.card }]}>
              <Text style={{ color: colors.greenDeep, fontFamily: fonts.monoMedium, fontSize: 10.5 }}>{PIX_RECEIVER}</Text>
            </View>
          </View>

          <Pressable onPress={copyPix} style={[styles.copyBtn, { backgroundColor: copied ? colors.greenBright : colors.greenDeep }]}>
            <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={colors.onGreen} />
            <Text style={{ color: colors.onGreen, fontFamily: fonts.bodySemiBold, fontSize: 13.5 }}>
              {copied ? 'Código Pix copiado!' : 'Copiar código Pix (copia e cola)'}
            </Text>
          </Pressable>

          <Text style={[styles.help, { color: colors.stone, fontFamily: fonts.body }]}>
            Abra o app do seu banco, escolha Pix e escaneie o QR, ou cole o código copiado.
          </Text>
        </View>

        <View style={[styles.verseCard, { backgroundColor: colors.greenTint }]}>
          <Text style={{ color: colors.greenDeep, fontFamily: fonts.body, fontSize: 13.5, fontStyle: 'italic', textAlign: 'center', lineHeight: 19 }}>
            "Cada um contribua segundo propôs no seu coração, não com tristeza ou por necessidade;
            porque Deus ama ao que dá com alegria."
          </Text>
          <Text style={{ color: colors.greenBright, fontFamily: fonts.monoMedium, fontSize: 11, textAlign: 'center', marginTop: 8 }}>
            2 CORÍNTIOS 9:7
          </Text>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 19 },
  body: { padding: 18, paddingBottom: 60, gap: 14 },
  card: { borderRadius: 20, borderWidth: 1, padding: 18 },
  title: { fontSize: 19, marginTop: 8, marginBottom: 10, lineHeight: 25 },
  pitch: { fontSize: 13.5, lineHeight: 20 },
  qrWrap: { alignItems: 'center', marginTop: 18, marginBottom: 14 },
  qrBox: { backgroundColor: '#fff', padding: 12, borderRadius: 16 },
  keyRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 12 },
  receiverTag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  copyBtn: { flexDirection: 'row', gap: 8, borderRadius: 16, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  help: { fontSize: 11.5, textAlign: 'center', marginTop: 10, lineHeight: 16 },
  verseCard: { borderRadius: 18, padding: 18 },
})
