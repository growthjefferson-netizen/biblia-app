import { Pressable, StyleSheet, Text, View } from 'react-native'
import { usePathname, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/theme/tokens'

const TABS = [
  { href: '/', label: 'Hoje', icon: 'today-outline', iconActive: 'today' },
  { href: '/biblia', label: 'Bíblia', icon: 'book-outline', iconActive: 'book' },
  { href: '/perfil', label: 'Perfil', icon: 'person-outline', iconActive: 'person' },
]

export default function BottomNav() {
  const { colors } = useTheme()
  const router = useRouter()
  const pathname = usePathname()

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {TABS.map((tab) => {
        const active = pathname === tab.href
        return (
          <Pressable key={tab.href} onPress={() => router.push(tab.href)} style={styles.tab}>
            <Ionicons
              name={active ? tab.iconActive : tab.icon}
              size={20}
              color={active ? colors.greenDeep : colors.stone}
            />
            <Text style={[
              styles.label,
              { color: active ? colors.greenDeep : colors.stone, fontFamily: fonts.bodyMedium },
            ]}>
              {tab.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 10, paddingBottom: 22, borderTopWidth: 1 },
  tab: { alignItems: 'center', gap: 3, paddingHorizontal: 18, paddingVertical: 4 },
  label: { fontSize: 10.5 },
})
