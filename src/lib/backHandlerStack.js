// src/lib/backHandlerStack.js
// Pilha global de "o que fechar" quando o botao voltar do Android (fisico ou
// gesto) e pressionado. Cada modal/tela com navegacao interna se registra
// enquanto estiver aberta e se remove ao fechar; o botao voltar sempre trata
// o topo da pilha primeiro (o modal mais recente), so caindo pra navegacao
// de rota (ou sair do app) quando a pilha esta vazia.
let stack = []

export function pushBackHandler(handler) {
  stack.push(handler)
  return () => { stack = stack.filter((h) => h !== handler) }
}

// Retorna true se algum handler tratou o back (quem chamou nao deve navegar/sair)
export function consumeBack() {
  if (stack.length === 0) return false
  const top = stack[stack.length - 1]
  top()
  return true
}
