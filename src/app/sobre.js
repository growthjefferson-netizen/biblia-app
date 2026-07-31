import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'

function Section({ label, children, colors }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1, marginBottom: 6 }}>{label}</Text>
      <Text style={{ color: colors.ink, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 }}>{children}</Text>
    </View>
  )
}

export default function SobreScreen() {
  const { colors } = useTheme()
  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ marginRight: 8 }}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink, fontFamily: fonts.display }]}>Sobre</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.brandRow}>
          <View style={[styles.mark, { backgroundColor: colors.greenDeep }]}>
            <Ionicons name="leaf-outline" size={26} color={colors.onGreen} />
          </View>
          <Text style={{ color: colors.ink, fontFamily: fonts.display, fontSize: 18, marginTop: 10 }}>Escritura Diária</Text>
          <Text style={{ color: colors.greenBright, fontFamily: fonts.mono, fontSize: 11, marginTop: 2 }}>BÍBLIA CRONOLÓGICA EM 365 DIAS</Text>
        </View>

        <Section label="A PROPOSTA" colors={colors}>
          O Escritura Diária existe para ajudar você a ler a Bíblia inteira em um ano, na ordem em que
          os acontecimentos se desenrolam — da Criação ao Apocalipse. Cada dia traz a passagem do
          plano e um devocional da tradição reformada (Spurgeon, Calvino, Bunyan, Lutero e outros),
          todos de domínio público.
        </Section>

        <Section label="A VERSÃO BÍBLICA" colors={colors}>
          O texto usado é a Almeida Corrigida Fiel (ACF), tradução tradicional e amplamente respeitada
          nas igrejas de língua portuguesa. Ela vem embutida no aplicativo — a leitura funciona 100%
          offline, sem depender de internet.
        </Section>

        <Section label="GRATUITO, SEMPRE" colors={colors}>
          O aplicativo é e sempre será gratuito. Ele é mantido por doações voluntárias via Pix —
          nenhum recurso (leitura, devocionais, grifos ou anotações) fica atrás de qualquer cobrança.
        </Section>

        <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 12, textAlign: 'center', marginTop: 10 }}>
          Feito com fé para a glória de Deus 🕊️{'\n'}Versão 1.0.0
        </Text>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 56, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 19 },
  body: { padding: 20, paddingBottom: 60 },
  brandRow: { alignItems: 'center', marginBottom: 26 },
  mark: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
})
