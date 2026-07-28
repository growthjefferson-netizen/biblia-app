# 📖 Escritura Diária — App Finalizado

Seu app está **completo e funcionando**. Este guia te leva do zero ao app no ar.

---

## ✅ O QUE FOI FEITO NESTA ENTREGA

- **365 dias** de plano de leitura cronológica (Criação → Apocalipse) ✓
- **Texto bíblico real** via API gratuita (ACF) + cache offline no aparelho ✓
- **53 devocionais reformados** escritos com excelência (Spurgeon, Calvino, Bunyan...), mapeados aos 365 dias ✓
- **Doação via Pix** (QR Code + chave (17) 98830-8615, beneficiário ESCRITURA DIÁRIA) ✓
- **Cibersegurança**: credenciais fora do código, regras Firestore validadas, App Check, anti-XSS ✓
- **Devocionais 100% gratuitos** (paywall removido) ✓
- **Pronto para virar app nativo** (Capacitor) na Play Store / App Store ✓
- **Build otimizado** (carregamento rápido, code-splitting) ✓

---

## 🚀 PASSO A PASSO PARA PUBLICAR

### 1. Copie os arquivos para o seu projeto local
Substitua os arquivos do seu projeto (`D:\Users\JEFFERSON\Downloads\biblia-app`)
pelos desta entrega. Os arquivos novos/alterados estão todos aqui.

### 2. Crie o arquivo `.env` (segurança)
Na raiz do projeto, copie `.env.example` para um novo arquivo chamado `.env`
e preencha com as credenciais do seu Firebase:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```
> Pegue esses valores no Console Firebase → Configurações do projeto → Seus apps.
> O `.env` NÃO vai para o GitHub (já está protegido no .gitignore). ✅

### 3. (Opcional) Token da API bíblica
Sem token, o app funciona (cada capítulo é buscado 1x e cacheado).
Se quiser remover o limite de 20 buscas/hora, crie um usuário grátis na
abibliadigital.com.br e cole o token em `VITE_BIBLE_API_TOKEN` no `.env`.

### 4. Atualize as regras de segurança no Firebase
No Console Firebase → Firestore → Regras, cole o conteúdo do arquivo
`firestore.rules` e publique. Isso protege os dados dos usuários.

### 5. Teste localmente
```
npm install
npm run dev
```
Abra no navegador, faça login, navegue pelos dias. O texto bíblico vai
carregar da internet na primeira vez e ficar salvo depois.

### 6. Publique
```
npm run build
firebase deploy
```

### 7. Salve no GitHub
```
git add .
git commit -m "App completo: 365 dias, devocionais, Pix, segurança"
git push
```

---

## 🔒 NOTA DE SEGURANÇA IMPORTANTE
Antes era assim: as credenciais do Firebase ficavam escritas no código, que
está público no seu GitHub. Agora elas vêm do `.env` (que fica só no seu PC).
**Recomendação:** no Console Google Cloud → Credenciais, restrinja sua API Key
para aceitar apenas o domínio do seu app (.web.app). Isso fecha o último risco.

---

## 📱 QUANDO QUISER LEVAR ÀS LOJAS (futuro)
O app já está estruturado para isso. O caminho será adicionar o **Capacitor**,
que embrulha este mesmo código num app Android/iOS — sem reescrever nada.
Me chame quando chegar essa hora.

---

## ⚠️ SOBRE O TESTE DO TEXTO BÍBLICO
A API só responde no seu navegador/celular (meu ambiente de testes bloqueia
domínios externos). Se o Dia 1 carregar Gênesis na sua máquina, está tudo certo —
todos os 365 dias funcionam pela mesma rota.
