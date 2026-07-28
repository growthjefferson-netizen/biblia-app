// src/lib/pixConfig.js
// ─────────────────────────────────────────────────────────────────
// 🔑 CONFIGURAÇÃO DO PIX DE DOAÇÃO
//
// >>> PARA TROCAR A CHAVE PIX, EDITE APENAS ESTE ARQUIVO <<<
//
// ⚠️ IMPORTANTE: o QR Code é gerado automaticamente a partir do
// "payload" abaixo. Se você trocar a chave, precisa gerar um novo
// payload Pix válido (chamado "Pix Copia e Cola" / BR Code).
//
// Como gerar o novo payload (grátis, 2 minutos):
//   1. Acesse um gerador de Pix estático, ex: https://gerarqrcodepix.com.br
//   2. Informe a chave, o nome do recebedor (ESCRITURA DIARIA) e a cidade
//   3. Deixe o VALOR em branco (para o doador escolher quanto dar)
//   4. Copie o código "Copia e Cola" gerado e cole em PIX_PAYLOAD abaixo
//   5. Atualize também PIX_KEY_DISPLAY com a chave em formato legível
//
// O app desenha o QR Code sozinho a partir do PIX_PAYLOAD — você não
// precisa de nenhuma imagem.
// ─────────────────────────────────────────────────────────────────

// Chave Pix atual (ALEATORIA). Troque quando quiser.
export const PIX_KEY_DISPLAY = '8ec277a8-1ac1-42ad-a7f2-f1183c7f5ec9'

// Tipo da chave (só para exibição): 'telefone' | 'e-mail' | 'CPF' | 'CNPJ' | 'aleatória'
export const PIX_KEY_TYPE = 'aleatória'

// Nome que aparece para o doador
export const PIX_RECEIVER = 'ESCRITURA DIÁRIA'

// Payload "Copia e Cola" (BR Code EMV). É a partir dele que o QR é desenhado.
// Nome do recebedor (campo 59) e CRC16 (campo 63) recalculados manualmente
// ao trocar "PALAVRA DIARIA" -> "ESCRITURA DIARIA" (o CRC valida o payload
// inteiro, entao mudar o texto sem recalcular gera um QR invalido no banco).
export const PIX_PAYLOAD =
  '00020126580014br.gov.bcb.pix01368ec277a8-1ac1-42ad-a7f2-f1183c7f5ec95204000053039865802BR5916ESCRITURA DIARIA6009SAO PAULO62070503***630412A3'
