// src/theme/tokens.js
// Identidade visual aprovada: papel/tinta neutros e quentes + um único
// acento (verde presbiteriano — profundo, dessaturado, sem parecer "app de
// startup"). Tipografia em 3 camadas: Space Grotesk (display/números/CTA),
// Inter (corpo de texto), IBM Plex Mono (tags, referências bíblicas, dados).

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
}

const light = {
  scheme: 'light',
  bg: '#F3F0E8',
  surface: '#FBFAF6',
  card: '#EFEBDF',
  cardAlt: '#FBFAF6',
  border: '#E4E0D4',
  ink: '#14140F',
  stone: '#5F5E5A',
  line: '#D8D3C6',
  greenDeep: '#1B4D3A',
  greenBright: '#2F7A56',
  greenTint: '#E3EEE7',
  onGreen: '#F3F0E8',
  divine: '#8B4A3F',
}

const dark = {
  scheme: 'dark',
  bg: '#16160F',
  surface: '#1B1B14',
  card: '#201F17',
  cardAlt: '#1B1B14',
  border: '#33322A',
  ink: '#F3F0E8',
  stone: '#A6A296',
  line: '#33322A',
  greenDeep: '#2F7A56',
  greenBright: '#4FAE82',
  greenTint: '#22362C',
  onGreen: '#F3F0E8',
  divine: '#D98F7F',
}

export const palettes = { light, dark }
