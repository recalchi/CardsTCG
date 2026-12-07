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

[**Baixar APK Android 1.5.0 — versão de teste**](https://github.com/recalchi/CardsTCG/releases/download/v1.5.0-preview/DuelAtlas-1.5.0-debug.apk)

</div>

![Catálogo do Duel Atlas](docs/screenshots/atlas-desktop.png)

## Atualização 1.5 — Android

- APK Android reconstruído a partir do catálogo e dos recursos atuais do Duel Atlas, incluindo orçamento EpicOne, links de pesquisa de preços e ordenação por número ou primeiro lançamento TCG.
- Mantém o mesmo certificado debug da versão 1.4 para permitir atualização direta sobre ela.
- Catálogo local de 14.713 registros. O catálogo é uma compilação TCG/OCG e não uma certificação de completude oficial da Konami.
- APK de teste assinado com chave debug, não é pacote de publicação Play Store. Não houve teste em aparelho físico nesta build.

## Atualização 1.4 — interface compacta

- Orçamento recolhido por padrão nos favoritos; expanda para editar quantidades e copiar o texto.
- Blocos de preço clicáveis, incluindo Amazon US; EpicOne e LigaYuGiOh oferecem consulta externa. EpicOne possui modelo próprio de pedido de orçamento, sem envio automático nem preço inventado. A proteção da EpicOne e a Amazon bloquearam a verificação automatizada de ofertas.
- Música aleatória na Home (Input Name Menu, Duel Ground ou Pharaoh’s Palace); Password nas cartas. Controles exclusivamente em Preferências, com volume, troca de trilha e efeitos independentes.
- Transições de páginas e abertura de cartas, respeitando redução de movimento.
- Ordenação por nome, número crescente/decrescente ou primeiro lançamento TCG conhecido. Número da carta não é cronologia; datas ausentes ficam ao final.

## Atualização 1.3 / Swift 2.0

- **Música nas cartas:** Password por padrão, três trilhas alternativas de Forbidden Memories (remasters fornecidos pelo usuário, Zombie Kabuto), trilha original e toque curto independente. Volume, seleção e silêncio persistem; fecha a carta, para a música.
- **14.713 registros:** cobertura das 12.362 entradas do índice TCG oficial em português consultado em 05/12/2026. Inclui três cards de coleção indisponíveis para duelos oficiais, identificados separadamente e sem arte nesta versão. Não é certificação de todas as edições regionais ou de Rush Duel.
- **Busca de colecionador:** nome popular “Liberação das Almas” encontra **Libertar Almas / Soul Release**; pesquisa por senha com zero inicial e código de edição. IDs internos não são senhas impressas.
- **Lista de desejo:** copie ou compartilhe um pedido de orçamento com quantidade, edição, idioma e condição. Nenhuma compra ou mensagem é enviada automaticamente.
- **Mercado:** referências TCGplayer, Cardmarket, eBay, Amazon e CoolStuffInc via YGOPRODeck; pesquisa também na LigaYuGiOh. Conversão indicativa BRL/USD/EUR/GBP/CAD via Frankfurter. Preços não são oficiais Konami, garantidos ou específicos da impressão selecionada. Custo do deck conta cópias Main/Extra/Side e informa valores ausentes.
- **Relações ilustradas:** materiais nomeados, magia de Ritual e resultado. Polimerização é exemplo, não requisito universal para Fusão.

[Documentação da API de cartas e preços](https://app.ygoprodeck.com/api-guide/) · [Câmbio](https://frankfurter.dev/) · [Auditoria do catálogo](public/data/catalog-audit.json)

## Atualização 1.2

- Home personalizada: duas cartas do deck selecionado, últimas visualizadas quando não há deck e opção de fixar manualmente.
- Português: 12.359 textos da base oficial Konami, 1.219 da YGOPRODeck, 1.127 traduções automáticas complementares identificadas, duas traduções editoriais e um aviso de texto indisponível para uma Ficha. Inglês original preservado; arte impressa permanece em inglês. Traduções automáticas ainda exigem revisão humana.
- iPhone: instalação pelo Safari → Compartilhar → Adicionar à Tela de Início, com catálogo offline. Projeto nativo e pipeline macOS incluídos; IPA/TestFlight dependem de assinatura Apple. [Guia iOS](docs/IOS.md).

## SwiftUI nativo para iPhone

A implementação nativa fica em [`swift-native/`](swift-native/README.md): SwiftUI, SceneKit, catálogo offline, decks locais, Firebase, PT/EN e Home personalizada. O workflow **Native Swift iOS** testa no simulador e gera um IPA ARM64 **sem assinatura**, que exige assinatura pessoal para instalação. O guia inclui a alternativa gratuita pelo Windows/AltStore; não é necessário montar uma VM macOS para compilar.

## Recursos

- **Catálogo bilíngue:** listagem geral como início, busca PT/EN, ID exato e arquétipo. Sincro e Xyz incluídos na base, com opção de exibir (ocultos inicialmente).
- **Grade ajustável:** detalhada, compacta e mini cartas, com até quatro colunas no celular.
- **Banlist Konami:** filtro de proibidas, limitadas e semilimitadas; data e fonte visíveis; excesso de cópias destacado no Deck Overview.
- **Relações navegáveis:** cartas citadas pelo nome nos efeitos, nos dois sentidos, incluindo magias e monstros de Ritual.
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

Arraste para girar e use a roda ou pinça para aproximar. O verso usa a espiral clássica, identificação Yu-Gi-Oh! e marca d'água discreta do Duel Atlas; a frente tem um pequeno detalhe metálico. Um botão alterna frente/verso. Se WebGL não estiver disponível, a imagem 2D continua acessível.

### Oficina de decks

![Editor de decks](docs/screenshots/deck-builder.png)

Novas instalações começam com a coleção vazia: decks pessoais não são presets do aplicativo. Instalações antigas podem remover os exemplos com um botão, sem apagar cópias da nuvem. O editor limita o Extra Deck a 15 Fusion, Synchro, Xyz ou Link, incluindo híbridos Pêndulo; Ritual e Pêndulo comum começam no Main.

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
ios/                 projeto iPhone e manifest de privacidade
public/
  data/              catálogo, banlist, relações e resumos PT/EN
  cards/             70 imagens locais
tests/
  domain.test.js     testes de operações e entradas inválidas
  firestore.test.mjs testes reais no emulador de regras
  update-e2e.py      fluxos 1.1 no Edge com Playwright
docs/screenshots/    capturas reais do aplicativo
firestore.rules      isolamento dos documentos
firebase.json        Hosting, headers e emulador
```

`scripts/prepare_data.py` é a ferramenta de migração dos arquivos recuperados no workspace original; não é necessária para executar ou compilar um clone. `scripts/summaries.py` gera o conjunto editorial de resumos a partir dos textos revisados e do catálogo incluído.

## Validação

A atualização 1.2 passou em 22 testes (97,75% das linhas dos módulos testados), E2E de Home/idiomas/offline em Edge e WebKit, e regressão do catálogo/3D/editor. Compilação nativa e abertura no simulador iOS concluídas; aparelho físico e IPA assinado permanecem pendentes. [Notas 1.2 e limites](docs/RELEASE-1.2.0-preview.md).

Validação da base e atualização **1.1 (02/12/2026)**:

- 17 testes de domínio passaram: 97,29% das linhas, 91,72% das ramificações e 100% das funções de `domain.js`.
- E2E 1.1: coleção inicial vazia, remoção persistente de exemplos, imagens decodificadas, filtro Sincro/Xyz, banlist oficial, alertas no deck, relações de Ritual, 3D e grade móvel de três/quatro colunas.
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
python tests/update-e2e.py
```

As capturas são geradas pelo próprio teste. `ATLAS_URL` permite executar o fluxo contra outro endereço. O relatório atual fica em `docs/update-e2e-report.json`. Cobertura de unidade é medida em `domain.js`, `home.js` e `localization.js`, não em toda a interface.

## Cobertura dos dados

Catálogo de 02/12/2026, traduções atualizadas em **03/12/2026**: **14.708 registros TCG/OCG**, **14.708 nomes e efeitos com versão PT**. Fonte: [YGOPRODeck](https://ygoprodeck.com/api-guide/), independente da Konami. Não representa certificação de catálogo oficial completo. Rush Duel não está incluído; Tokens, Skills e lançamentos exclusivos de região podem aparecer. Imagens do catálogo são hospedadas no Firebase e carregadas online; 70 também são incluídas no APK para uso offline.

A lista de restrições é importada diretamente da [Konami](https://www.yugioh-card.com/en/limited/), com 256 correspondências resolvidas na atualização: 156 proibidas, 93 limitadas e 7 semilimitadas. Não é atualizada em tempo real. O editor verifica estrutura e compara cópias com o snapshot TCG Advanced/Traditional, sem certificar legalidade de torneio ou aplicar a banlist a outros formatos como Genesys. Resumos não substituem textos, rulings e erratas.

Consulte [fontes, limites e procedimento de atualização](docs/DATA-SOURCES.md). Após compilar e sincronizar o Android, execute `python scripts/stage_art.py` **antes de cada deploy do Hosting** para incluir as imagens do cache completo. O script recusa um cache incompleto. As imagens não são hotlinks contínuos para o fornecedor nem são adicionadas ao Git.


Yu-Gi-Oh!, nomes e artes das cartas pertencem aos respectivos titulares. Projeto de fã independente, sem afiliação à Konami. A licença do código não concede direitos sobre essas imagens ou sobre a base de terceiros.

## English

**Duel Atlas is a bilingual Yu-Gi-Oh! reference app and deck workshop, not a game.** Explore the recovered card database, read editorial explanations, inspect cards in real WebGL 3D, and build Main/Extra/Side lists. Google and anonymous Firebase Authentication protect personal cloud decks; local editing also works without Firebase configuration.

New installations start with an empty personal collection. Legacy sample decks can be removed explicitly. Version 1.1 adds compact/mini grids, an official dated TCG restriction list, deck warnings, named card relationships and a classic 3D card back. Simplified explanations are reviewed for its 41 distinct cards in both languages. Other cards explicitly fall back to organized source text. See the data coverage section above: this is a dated independent snapshot, not a complete official card database or a tournament legality engine.

Run `npm ci`, copy `.env.example` to `.env.local`, then `npm run dev`. Build with `npm run build`. Never put administrative credentials in the browser configuration.

### Atualizar traduções

`python scripts/import_official_pt.py` cruza o catálogo português da Konami pelo ID oficial, preservando os dois efeitos de Pêndulo. `python scripts/complete_pt.py` completa lacunas via tradução automática de texto público e valida números/referências; revise o relatório e traduções antes de publicar. O cache local evita solicitações repetidas. `update_catalog.py` preserva traduções enriquecidas enquanto o efeito original não muda.
