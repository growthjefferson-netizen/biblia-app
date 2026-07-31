// src/data/encouragementVerses.js
// Pequeno banco de versos de animo para o card fixo da Home. Escolhido de
// forma estavel por dia (mesmo dia -> mesmo verso), nao aleatorio a cada abertura.
export const ENCOURAGEMENT_VERSES = [
  { text: 'Não se aparte da tua boca o livro desta lei; antes medita nele dia e noite.', ref: 'Josué 1:8' },
  { text: 'Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.', ref: 'Salmos 119:105' },
  { text: 'O Senhor é o meu pastor; nada me faltará.', ref: 'Salmos 23:1' },
  { text: 'Tudo posso naquele que me fortalece.', ref: 'Filipenses 4:13' },
  { text: 'Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento.', ref: 'Provérbios 3:5' },
  { text: 'Buscai primeiro o reino de Deus, e a sua justiça, e todas estas coisas vos serão acrescentadas.', ref: 'Mateus 6:33' },
  { text: 'O Senhor é a minha luz e a minha salvação; a quem temerei?', ref: 'Salmos 27:1' },
  { text: 'Porque para Deus nada é impossível.', ref: 'Lucas 1:37' },
  { text: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.', ref: 'Mateus 11:28' },
  { text: 'Esforça-te, e tem bom ânimo; não temas, nem te espantes, porque o Senhor teu Deus é contigo.', ref: 'Josué 1:9' },
  { text: 'Entrega o teu caminho ao Senhor; confia nele, e ele o fará.', ref: 'Salmos 37:5' },
  { text: 'A tua palavra guardei no meu coração, para não pecar contra ti.', ref: 'Salmos 119:11' },
]

export function getEncouragementVerse(day) {
  const idx = (Number(day) - 1) % ENCOURAGEMENT_VERSES.length
  return ENCOURAGEMENT_VERSES[idx < 0 ? 0 : idx]
}
