import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { Redirect } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'

export default function LoginScreen() {
  const { user, loading, loginWithGoogle } = useAuth()
  const { colors } = useTheme()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (!loading && user) return <Redirect href="/" />

  async function handleLogin() {
    setError(null)
    setBusy(true)
    try {
      await loginWithGoogle()
    } catch (e) {
      setError('Não foi possível entrar. Tente de novo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <View style={styles.top}>
        <Text style={[styles.brand, { color: colors.ink, fontFamily: fonts.display }]}>
          Escritura Diária
        </Text>
        <Text style={[styles.verse, { color: colors.stone, fontFamily: fonts.body }]}>
          "A tua palavra é lâmpada para os meus pés e luz para o meu caminho."{'\n'}Salmos 119:105
        </Text>
      </View>

      <View style={styles.bottom}>
        {error && (
          <Text style={[styles.error, { color: colors.stone, fontFamily: fonts.body }]}>{error}</Text>
        )}
        <Pressable
          onPress={handleLogin}
          disabled={busy || loading}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.greenDeep, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          {busy || loading ? (
            <ActivityIndicator color={colors.onGreen} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.onGreen, fontFamily: fonts.displayMedium }]}>
              Entrar com Google
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'space-between', padding: 28, paddingTop: 100, paddingBottom: 48 },
  top: { gap: 18 },
  brand: { fontSize: 26, letterSpacing: -0.3 },
  verse: { fontSize: 15, lineHeight: 22, fontStyle: 'italic' },
  bottom: { gap: 12 },
  error: { fontSize: 13, textAlign: 'center' },
  button: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16 },
})
