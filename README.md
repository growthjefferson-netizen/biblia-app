# Escritura Diária — Bíblia Cronológica

App cristão de leitura bíblica cronológica com devocionais reformados.
Stack: React 18 + Vite + Tailwind CSS + Firebase (Auth + Firestore + Hosting)

---

## 🚀 Configuração em 5 passos

### 1. Instalar dependências
```bash
cd biblia-app
npm install
```

### 2. Criar projeto no Firebase
1. Acesse https://console.firebase.google.com
2. Clique em **Adicionar projeto** → nome: `biblia-cronologica`
3. Desative Google Analytics (desnecessário por ora)
4. Vá em **Configurações do projeto** (ícone ⚙️) → aba **Geral**
5. Role até **Seus apps** → clique no ícone `</>` (Web)
6. Registre o app (nome: `escritura-diaria`) e **copie o firebaseConfig**

### 3. Configurar credenciais
Abra `src/lib/firebase.js` e substitua o `firebaseConfig` com seus dados:

```js
const firebaseConfig = {
  apiKey: "sua-api-key",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto-id",
  // ...
}
```

### 4. Ativar serviços no Firebase Console

**Authentication:**
- Menu → Authentication → Começar
- Aba "Sign-in method" → Google → Ativar

**Firestore:**
- Menu → Firestore Database → Criar banco de dados
- Selecione "Modo produção"
- Escolha região: `southamerica-east1` (São Paulo)

**Hosting:**
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Pasta pública: dist
# SPA: sim
```

### 5. Rodar o app
```bash
npm run dev
# Abre em http://localhost:5173
```

---

## 📦 Deploy para produção
```bash
npm run build
firebase deploy
```

---

## 🗂 Estrutura do projeto
```
src/
├── components/
│   ├── bible/
│   │   ├── BibleReader.jsx     # Exibe os capítulos com versículos
│   │   └── VerseItem.jsx       # Versículo individual (grifo + anotação)
│   ├── devotional/
│   │   └── DevotionalCard.jsx  # Card com blur para usuário free
│   ├── navigation/
│   │   └── BottomNav.jsx       # Menu inferior
│   └── ui/
│       └── Confetti.jsx        # Animação de confetes
├── contexts/
│   └── AuthContext.jsx         # Estado global de autenticação
├── data/
│   ├── devotionals.js          # 365 devocionais (domínio público)
│   └── readingPlan.js          # Plano cronológico + texto ACF
├── hooks/
│   ├── useReading.js           # Grifos, anotações, conclusão do dia
│   └── useStreak.js            # Ofensiva e gamificação
├── lib/
│   ├── firebase.js             # Configuração Firebase
│   └── firestore.js            # Todas as operações de banco de dados
└── pages/
    ├── TodayPage.jsx           # Tela principal "Hoje"
    ├── PlanPage.jsx            # Calendário dos 365 dias
    └── ProfilePage.jsx         # Perfil, stats, login
```

---

## 🗺 Roadmap
- [x] Fase 1 — Fundação (React + Firebase)
- [x] Fase 1 — Tela Hoje (leitura + grifos + anotações + streak)
- [x] Fase 1 — Tela Plano (calendário 365 dias)
- [x] Fase 1 — Tela Perfil (login Google + stats)
- [ ] Fase 2 — Completar os 365 dias de texto bíblico (ACF)
- [ ] Fase 2 — Completar os 365 devocionais (Spurgeon + outros)
- [ ] Fase 3 — Monetização (MercadoPago/Stripe)
- [ ] Fase 4 — PWA completo + notificações push
- [ ] Fase 5 — Comunidade (compartilhar grifos)

---

## 📄 Licença do conteúdo
- **Texto bíblico:** Almeida Corrigida Fiel (ACF) — domínio público
- **Devocionais:** Spurgeon, Calvino, Bunyan, Ryle — domínio público
- **Código:** MIT
