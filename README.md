<div align="center">

# ◇ DUEL ATLAS

### Conheça suas cartas. Crie sua estratégia.

**Atlas de Yu-Gi-Oh! • Deck builder • Consulta 3D • Português / English**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-9873e7?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Languages](https://img.shields.io/badge/Interface-PT%20%2F%20EN-c5f946?style=flat-square)

Um espaço para explorar cartas, entender efeitos e preparar decks — inspirado na atmosfera dos interfaces de Yu-Gi-Oh!, sem simular partidas.

[**Abrir aplicativo**](https://tcg-yugioh.web.app) · [Recursos](#recursos) · [Rodar localmente](#rodar-localmente) · [Firebase](#firebase) · [Validação](#validação) · [English](#english)

[**Baixar APK Android 1.0.0 — versão de teste (20 MB)**](https://github.com/recalchi/CardsTCG/releases/download/v1.0.0-preview/DuelAtlas-1.0.0-debug.apk)

</div>

![Catálogo do Duel Atlas](docs/screenshots/atlas-desktop.png)

## Recursos

- **Catálogo bilíngue:** busca por nome PT/EN, ID exato e arquétipo; filtros por categoria, tipo e atributo; paginação e favoritos.
- **Leitura em tela cheia:** texto da carta, explicação editorial e alertas sobre condições, custos e restrições.
- **Objeto 3D real:** carta com espessura, frente, verso, iluminação e controle orbital por mouse ou toque. Three.js é carregado apenas ao abrir o modo 3D.
- **Seleção de decks:** caixas em perspectiva CSS 3D, painéis diagonais, luz violeta e destaques verde-lima.
- **Editor:** Main, Extra e Side; adicionar/remover cópias; duplicar, renomear, criar e excluir listas locais; estatísticas e checagem estrutural.
- **Interoperabilidade:** importação e exportação JSON/YDK, mais backup JSON da coleção local.
- **Persistência:** salvamento automático no navegador e gravação/leitura explícita de decks pessoais no Firestore.
- **Autenticação:** Google ou visitante anônimo. Visitantes podem vincular Google para manter seu UID e recuperar seus decks em outro dispositivo.
- **Acessibilidade:** navegação por teclado, diálogo nativo com Escape, foco visível e preferência de movimento reduzido.

### Carta em destaque

![Explicação da carta](docs/screenshots/card-detail.png)

O resumo editorial é separado do texto da carta. As **41 cartas distintas do Chaos Rá** têm explicações revisadas em português e inglês. Para as demais, a aplicação identifica a ausência de resumo e organiza o texto disponível, sem inventar interpretações.

### Inspeção 3D

![Inspeção 3D](docs/screenshots/card-3d.png)

Arraste para girar e use a roda ou pinça para aproximar. O verso é uma criação gráfica do aplicativo. Se WebGL não estiver disponível, a imagem 2D continua acessível.

### Oficina de decks

![Editor de decks](docs/screenshots/deck-builder.png)

Os seis decks recuperados estão incluídos. O **Chaos Rá — Império das Trevas** mantém sua composição temática: **40 Main + 1 Extra + 4 reservas**. Nenhuma carta foi removida para adaptar a lista a um formato competitivo.

## Rodar localmente

Requisitos: Node.js 24 e npm.

```bash
git clone https://github.com/recalchi/CardsTCG.git
cd CardsTCG
npm ci
cp .env.example .env.local
npm run dev
```

No PowerShell, use `Copy-Item .env.example .env.local` e `npm.cmd` caso a política de execução bloqueie `npm.ps1`.

Abra `http://127.0.0.1:5173`. O catálogo e o editor funcionam sem preencher o Firebase; nesse caso, a interface indica modo local. Os dados e as imagens incluídas são servidos pelo próprio projeto, sem consultar a API a cada abertura. Não abra `index.html` diretamente pelo explorador: este app usa Vite e módulos JavaScript.

```bash
npm run build
npm run preview
```

## Firebase

Projeto de destino: `tcg-yugioh`. Preencha `.env.local` com a configuração **Web** obtida no console:

```dotenv
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=tcg-yugioh.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tcg-yugioh
VITE_FIREBASE_APP_ID=...
```

As variáveis `VITE_*` são incorporadas ao bundle público. São identificadores de configuração Web, **não credenciais administrativas**. Nunca coloque chave privada de conta de serviço nessas variáveis. `.env.local` não é versionado. Analytics não é inicializado.

1. Ative **Google** e **Anônimo** em Authentication → Sign-in method.
2. Confira os domínios autorizados, incluindo o domínio Hosting. Para testes locais, autorize `localhost`/`127.0.0.1` quando necessário.
3. Crie o banco **Cloud Firestore Standard**, se ainda não existir.
4. Autentique o Firebase CLI com uma conta autorizada no projeto.
5. Publique apenas os recursos deste app:

```bash
firebase login
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes --project tcg-yugioh
```

### Modelo de dados

```text
users/{uid}/decks/{deckId}
  name       string, até 100 caracteres
  format     casual | advanced | traditional | genesys | goat
  main       lista de IDs, até 60
  extra      lista de IDs, até 15
  side       lista de IDs, até 15
  updatedAt  timestamp do servidor
```

Regras negam acesso entre usuários, exigem autenticação, limitam tamanho e campos aceitos e validam timestamp. Identidade anônima também tem UID e isolamento. A aplicação valida IDs e estrutura ao importar. As regras não são um motor de legalidade de Yu-Gi-Oh! e não validam cada ID contra o catálogo.

O catálogo público é um snapshot estático no Hosting, evitando milhares de leituras Firestore para cada visitante. O Firestore armazena os decks privados. Carregar decks da nuvem cria cópias locais, preservando o trabalho existente; a exclusão local não apaga a cópia remota.

O projeto Android **`com.yugiohtcg`** está incluído em `android/`, usando Capacitor 8. O APK leva o catálogo e as imagens locais, autenticação Google nativa e compartilhamento nativo de decks. Consulte [compilação e assinatura Android](docs/ANDROID.md). Chaves de assinatura e a configuração local `google-services.json` não são versionadas.

O [APK de prévia](https://github.com/recalchi/CardsTCG/releases/tag/v1.0.0-preview) teve compilação, assinatura, instalação e abertura do catálogo verificadas no emulador Android 15. Teste completo de 3D no Android, login Google interativo e aparelho físico permanecem pendentes. Veja as [notas da entrega](docs/RELEASE-1.0.0-preview.md).

## Estrutura

```text
src/
  main.jsx           interface, idiomas e fluxos
  style.css          design responsivo e motion
  domain.js          regras de edição, busca e importação
  Card3D.jsx         cena Three.js e descarte de recursos
  firebase.js        autenticação e acesso por usuário
android/             projeto nativo Capacitor
public/
  data/              catálogo, decks e resumos PT/EN
  cards/             70 imagens locais
tests/
  domain.test.js     testes de operações e entradas inválidas
  firestore.test.mjs testes reais no emulador de regras
  e2e.py             fluxos no Edge com Playwright
docs/screenshots/    capturas reais do aplicativo
firestore.rules      isolamento dos documentos
firebase.json        Hosting, headers e emulador
```

`scripts/prepare_data.py` é a ferramenta de migração dos arquivos recuperados no workspace original; não é necessária para executar ou compilar um clone. `scripts/summaries.py` gera o conjunto editorial de resumos a partir dos textos revisados e do catálogo incluído.

## Validação

Validação da entrega em **01/12/2026**:

- 9 testes de domínio passaram; cobertura do módulo `domain.js`: mais de 95% das linhas e de 89% das ramificações (revalidado em 02/12/2026 após a integração Android).
- 2 testes de regras passaram no emulador Firestore, incluindo isolamento entre usuários e rejeição de documentos inválidos.
- Build de produção concluído e dependências auditadas sem vulnerabilidades conhecidas.
- Fluxos Playwright no Edge: PT/EN, pesquisa, favoritos, modal, WebGL, edição, persistência após recarga, importação/exportação YDK e layout de 390 px.
- Firebase real: login anônimo, gravação/leitura e bloqueio de leitura por outro usuário. Usuários e documentos de teste removidos.
- Provedor Google habilitado e domínio de produção autorizado; login Google interativo não foi executado com uma conta pessoal.

Hosting e regras publicados em [tcg-yugioh.web.app](https://tcg-yugioh.web.app). Os relatórios ficam em `docs/e2e-report.json` e `docs/firebase-live-report.json`.

```bash
npm run test:coverage
npm run build
npm audit
```

Para as regras, é necessário Java 21 e Firebase CLI:

```bash
firebase emulators:exec --only firestore --project demo-duel-atlas "npm run test:rules"
```

Para interface, com o servidor em execução e Microsoft Edge instalado:

```bash
python -m pip install playwright
python tests/e2e.py
```

As capturas são geradas pelo próprio teste. `ATLAS_URL` permite executar o fluxo contra outro endereço. O relatório fica em `docs/e2e-report.json`. Cobertura de unidade é medida no módulo `domain.js`, não em toda a interface.

## Cobertura dos dados

Snapshot recuperado em **30/11/2026**: **14.708 registros**, **10.871 traduções PT** e **70 imagens** usadas pelos decks. Fonte: [YGOPRODeck](https://ygoprodeck.com/api-guide/), independente da Konami. Não representa certificação de catálogo oficial completo. Rush Duel não está incluído; Tokens, Skills e lançamentos exclusivos de região podem aparecer. Imagens não incluídas têm placeholder explícito e link para consulta oficial.

A conferência do editor verifica estrutura e cópias, **não legalidade competitiva**. Consulte [Konami — regras](https://www.yugioh-card.com/en/rulebook/), [listas de restrição](https://www.yugioh-card.com/en/limited/) e [Genesys](https://www.yugioh-card.com/en/genesys/). Resumos não substituem texto oficial, rulings ou erratas históricas.

Yu-Gi-Oh!, nomes e artes das cartas pertencem aos respectivos titulares. Projeto de fã independente, sem afiliação à Konami. A licença do código não concede direitos sobre essas imagens ou sobre a base de terceiros.

## English

**Duel Atlas is a bilingual Yu-Gi-Oh! reference app and deck workshop, not a game.** Explore the recovered card database, read editorial explanations, inspect cards in real WebGL 3D, and build Main/Extra/Side lists. Google and anonymous Firebase Authentication protect personal cloud decks; local editing also works without Firebase configuration.

The initial release includes six recovered decks and preserves the user's casual Chaos Ra list. Simplified explanations are reviewed for its 41 distinct cards in both languages. Other cards explicitly fall back to organized source text. See the data coverage section above: this is a dated independent snapshot, not a complete official card database or a tournament legality engine.

Run `npm ci`, copy `.env.example` to `.env.local`, then `npm run dev`. Build with `npm run build`. Never put administrative credentials in the browser configuration.
