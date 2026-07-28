# 📖 Atualização: Bíblia agora EMBUTIDA no app

## O que mudou e por quê

**Problema:** a API externa (abibliadigital.com.br) estava instável — o servidor
retornava erro "NR_CLOSED" (banco de dados deles caindo). Isso deixava o app sem
texto bíblico, sem ser culpa do seu código.

**Solução definitiva:** a Bíblia ACF completa (66 livros, 31.106 versículos)
agora está EMBUTIDA dentro do app. Resultado:

- ✅ Funciona 100% offline (essencial para Play Store / App Store)
- ✅ Carrega instantâneo (sem espera de rede)
- ✅ Nunca mais quebra por causa de servidor de terceiro
- ✅ Cada livro carrega sob demanda (app leve, não baixa tudo de uma vez)

## Arquivos novos/alterados
- `src/data/bible/*.json` — 66 arquivos (um por livro) + _index.json
- `src/lib/bibleApi.js` — reescrito: lê do JSON local (mesma interface de antes)
- `vite.config.js` — precache ajustado para a Bíblia ficar offline
- `src/hooks/useReading.js` — mensagem de erro ajustada
- `.env.example` — removido token de API (não é mais necessário)

## ⚠️ Nota de licença (importante para o futuro)
O texto ACF veio do repositório público thiagobodruk/biblia, que marca a versão
como Creative Commons BY-NC (uso NÃO-COMERCIAL).

- **Hoje está OK:** seu app é gratuito (doação livre não é venda) e credita a ACF.
- **Se um dia for COBRAR pelo app:** confirme a licença com a Sociedade Bíblica
  Trinitariana, ou troque para uma versão de domínio público pleno (ex: Almeida
  1819 / "Almeida Livre"). É só trocar os arquivos JSON — a estrutura continua igual.

## Teste rápido
Rode `npm run dev`, navegue até qualquer dia. O texto deve aparecer
instantaneamente, inclusive com a internet desligada.
