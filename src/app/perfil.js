import { useState } from 'react'
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useStreak } from '@/hooks/useStreak'
import { fonts } from '@/theme/tokens'
import { clearBibleCache } from '@/lib/bibleApi'
import { enableDailyReminder } from '@/lib/reminders'
import BottomNav from '@/components/navigation/BottomNav'

function StatBlock({ value, label, icon, colors }) {
  return (
    <View style={[stStyles.block, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={stStyles.icon}>{icon}</Text>
      <Text style={[stStyles.value, { color: colors.ink, fontFamily: fonts.display }]}>{value}</Text>
      <Text style={[stStyles.label, { color: colors.stone, fontFamily: fonts.mono }]}>{label}</Text>
    </View>
  )
}

function Row({ icon, title, subtitle, onPress, colors, danger }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        rowStyles.row,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[rowStyles.iconWrap, { backgroundColor: colors.greenTint }]}>
        <Ionicons name={icon} size={18} color={danger ? '#A0522D' : colors.greenBright} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[rowStyles.title, { color: danger ? '#A0522D' : colors.ink, fontFamily: fonts.bodySemiBold }]}>{title}</Text>
        {subtitle ? <Text style={[rowStyles.subtitle, { color: colors.stone, fontFamily: fonts.body }]}>{subtitle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.stone} />
    </Pressable>
  )
}

export default function PerfilScreen() {
  const { user, profile, logout, deleteAccount } = useAuth()
  const { colors, isDark, toggle } = useTheme()
  const streak = useStreak()
  const [deleting, setDeleting] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)

  const firstName = (user?.displayName || profile?.name || 'irmão').split(' ')[0]

  function confirmDelete() {
    Alert.alert(
      'Excluir minha conta',
      'Isso não pode ser desfeito. Seus grifos, anotações e progresso de leitura serão apagados permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir permanentemente', style: 'destructive', onPress: handleDelete },
      ]
    )
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteAccount()
    } catch {
      setDeleting(false)
      Alert.alert('Não foi possível excluir agora', 'Saia e entre de novo, depois tente mais uma vez.')
    }
  }

  async function handleReminder() {
    const res = await enableDailyReminder()
    Alert.alert(res.ok ? 'Lembrete ativado 🕊️' : 'Não foi possível ativar', res.ok ? 'Todo dia às 6h você recebe um lembrete.' : res.reason)
  }

  async function handleClearCache() {
    await clearBibleCache()
    Alert.alert('Cache limpo', 'A memória usada pela leitura foi liberada.')
  }

  if (deleting) {
    return (
      <View style={[styles.wrap, styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.greenDeep} />
      </View>
    )
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          {user?.photoURL && !photoFailed ? (
            <Image source={{ uri: user.photoURL }} onError={() => setPhotoFailed(true)} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: colors.greenDeep }]}>
              <Text style={{ color: colors.onGreen, fontSize: 26, fontFamily: fonts.display }}>
                {firstName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={[styles.name, { color: colors.ink, fontFamily: fonts.display }]}>{user?.displayName || firstName}</Text>
          {user?.email ? <Text style={[styles.email, { color: colors.stone, fontFamily: fonts.body }]}>{user.email}</Text> : null}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.greenBright, fontFamily: fonts.mono }]}>MINHA CAMINHADA</Text>
        <View style={styles.statsRow}>
          <StatBlock value={streak.streak} label="OFENSIVA" icon={streak.emoji} colors={colors} />
          <StatBlock value={streak.longestStreak} label="RECORDE" icon="🏅" colors={colors} />
          <StatBlock value={streak.totalDaysRead} label="DIAS LIDOS" icon="📖" colors={colors} />
        </View>

        <View style={[styles.verseCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.verseText, { color: colors.ink, fontFamily: fonts.body }]}>
            "Não se aparte da tua boca o livro desta lei; antes medita nele dia e noite."
          </Text>
          <Text style={[styles.verseRef, { color: colors.greenBright, fontFamily: fonts.monoMedium }]}>JOSUÉ 1:8</Text>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.greenBright, fontFamily: fonts.mono }]}>ACESSO RÁPIDO</Text>
        <View style={styles.rows}>
          <Row icon="heart" title="Apoiar o projeto" subtitle="Ajude a manter o app gratuito" onPress={() => router.push('/doar')} colors={colors} />
          <Row icon="book-outline" title="Meu diário espiritual" subtitle="Seus grifos e anotações reunidos" onPress={() => router.push('/diario')} colors={colors} />
          <Row icon="calendar-outline" title="Meu plano de leitura" subtitle="Acompanhe sua jornada nos 365 dias" onPress={() => router.push('/plano')} colors={colors} />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.greenBright, fontFamily: fonts.mono }]}>CONFIGURAÇÕES</Text>
        <View style={styles.rows}>
          <Row icon={isDark ? 'sunny-outline' : 'moon-outline'} title={isDark ? 'Modo claro' : 'Modo escuro'} subtitle="Muda a aparência para leitura noturna" onPress={toggle} colors={colors} />
          <Row icon="alarm-outline" title="Lembrete diário" subtitle="Notificação a partir das 6h" onPress={handleReminder} colors={colors} />
          <Row icon="trash-outline" title="Limpar cache de leitura" subtitle="Libera memória usada pela leitura" onPress={handleClearCache} colors={colors} />
          <Row icon="information-circle-outline" title="Sobre o app" subtitle="Versão 1.0.0 · Bíblia ACF" onPress={() => router.push('/sobre')} colors={colors} />
        </View>

        <Pressable onPress={logout} style={({ pressed }) => [styles.logout, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={{ color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 14 }}>Sair da conta</Text>
        </Pressable>
        <Pressable onPress={confirmDelete} style={styles.deleteLink}>
          <Text style={{ color: colors.stone, fontFamily: fonts.body, fontSize: 12, textDecorationLine: 'underline' }}>
            Excluir minha conta permanentemente
          </Text>
        </Pressable>

        <Text style={[styles.footer, { color: colors.stone, fontFamily: fonts.body }]}>Feito com fé para a glória de Deus 🕊️</Text>
      </ScrollView>
      <BottomNav />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 18, paddingTop: 64, paddingBottom: 60, gap: 10 },
  header: { alignItems: 'center', marginBottom: 12 },
  avatar: { width: 76, height: 76, borderRadius: 38, marginBottom: 10 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 18 },
  email: { fontSize: 12.5, marginTop: 2 },
  sectionLabel: { fontSize: 11, letterSpacing: 1, marginTop: 14, marginBottom: 8 },
  statsRow: { flexDirection: 'row', gap: 10 },
  block: { flex: 1, borderRadius: 14, borderWidth: 1, alignItems: 'center', paddingVertical: 14, gap: 3 },
  icon: { fontSize: 18 },
  value: { fontSize: 20 },
  label: { fontSize: 9, letterSpacing: 0.4 },
  verseCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginTop: 14, alignItems: 'center' },
  verseText: { fontSize: 13.5, fontStyle: 'italic', textAlign: 'center', lineHeight: 19 },
  verseRef: { fontSize: 11, marginTop: 8, letterSpacing: 0.5 },
  rows: { gap: 8 },
  logout: { marginTop: 18, borderWidth: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  deleteLink: { alignItems: 'center', paddingVertical: 10 },
  footer: { fontSize: 11, textAlign: 'center', marginTop: 8 },
})

const stStyles = StyleSheet.create({
  block: { flex: 1, borderRadius: 14, borderWidth: 1, alignItems: 'center', paddingVertical: 14, gap: 3 },
  icon: { fontSize: 18 },
  value: { fontSize: 20 },
  label: { fontSize: 9, letterSpacing: 0.4 },
})

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 13.5 },
  subtitle: { fontSize: 11.5, marginTop: 1 },
})
