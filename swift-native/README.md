# Duel Atlas — SwiftUI nativo

Aplicativo iOS 17+ escrito em Swift, SwiftUI e SceneKit. Esta versão não usa WebView/Capacitor. O catálogo compartilhado mantém 14.708 cartas, traduções identificadas por origem, banlist Konami, relações e resumos editoriais. Dados locais são salvos em Application Support; imagens possuem cache limitado e 70 artes incluídas offline.

## Entregas

- `DuelAtlas-Swift-2.0-UNSIGNED.ipa`: binário ARM64 para iPhone/iPad, **sem assinatura de distribuição**. Precisa ser assinado no seu dispositivo via AltStore Classic/AltServer ou ferramenta equivalente. Não é TestFlight nem instala diretamente ao tocar no arquivo.
- `DuelAtlas-Swift-Source.zip`: projeto Xcode e código Swift completos, com recursos do catálogo.
- `DuelAtlas-Swift-Simulator.zip`: aplicativo para simulador Xcode, não para iPhone físico.

## Instalar gratuitamente pelo Windows

Não é necessário criar um Hackintosh para compilar: o workflow usa um Mac do GitHub Actions. Para assinar e instalar no aparelho pelo Windows:

1. Use [AltServer/AltStore Classic oficial](https://altstore.io/). Siga o [guia oficial Windows](https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows), que explica as dependências iTunes/iCloud da Apple e o pareamento USB.
2. Conecte e desbloqueie o iPhone, confirme a confiança no computador e instale o AltStore pelo AltServer. Digite sua conta Apple apenas no aplicativo oficial; não envie senha pelo chat.
3. Ative o Modo de Desenvolvedor se solicitado pelo iOS e confie no perfil pessoal.
4. No AltStore, use My Apps → + e selecione o IPA desta entrega para assinar e instalar.
5. Contas gratuitas precisam renovar a assinatura dos apps em até 7 dias, e há limite de apps simultâneos. Consulte [regras de atualização](https://faq.altstore.io/altstore-classic/your-altstore).

A instalação real depende da conta Apple, pareamento e versão do iOS. Um build sem assinatura não comprova que o sideload funcionará no seu aparelho. Não foram instalados AltServer, iTunes, iCloud ou uma VM no PC; esses instaladores podem gravar componentes no C mesmo escolhendo outro destino. O código, recursos e entregas desta tarefa ficam no E.

O login Google pode exigir ajuste no cadastro Firebase se a ferramenta de assinatura alterar o bundle ID. Catálogo, 3D, favoritos, Home e editor local não exigem login. Faça backup antes de trocar assinatura ou reinstalar.

## Abrir no Mac

No ZIP entregue, abra `DuelAtlasSwift.xcodeproj`, escolha o alvo DuelAtlasSwift e selecione seu dispositivo/simulador. Para instalar diretamente por USB com Xcode, selecione sua **Personal Team** em Signing & Capabilities. Não use a equipe paga expirada. [Orientação oficial Apple sobre conta gratuita](https://developer.apple.com/help/account/basics/about-your-developer-account).

A partir de um clone do repositório:

```sh
python3 scripts/prepare_swift.py
brew install xcodegen
cd swift-native
xcodegen generate
open DuelAtlasSwift.xcodeproj
```

Firebase é opcional para uso local. Para conta Google/anônima e sincronização, coloque a configuração pública do app iOS em `Resources/GoogleService-Info.plist` antes de gerar/compilar. Não use chave privada de conta de serviço. O Firebase usa `users/{uid}/decks`, respeitando as regras existentes. Carregar da nuvem cria cópias locais; exclusão local não remove o documento remoto.

## Migração

Exporte JSON ou YDK no app anterior e importe em Meus decks. A coleção Swift é separada da coleção web; o app não inclui o deck pessoal Chaos Rá como padrão. A composição casual é preservada ao importar, respeitando limites estruturais (3 cópias, Main 60, Extra/Side 15 e tipos do Extra). As restrições TCG aparecem como avisos.

## Testes e limites

O workflow `Native Swift iOS` gera o projeto, roda testes unitários e UI no simulador, captura a Home e compila também para dispositivo ARM64. Ele empacota um IPA sem assinatura, sem usar certificados ou gerar cobranças de assinatura Apple. O repositório é público.

Login Google interativo, assinatura com AltStore e execução em iPhone físico precisam de teste no aparelho. Traduções automáticas complementares são sinalizadas; não são textos oficiais. O guia e avisos de deck não substituem as regras e listas oficiais do formato.

## Recursos da atualização

Lista de desejo com cópia/compartilhamento, quantidades, códigos de impressão, idioma e condição; estimativas de mercado e custo do deck; diagramas de Fusão/Ritual; cinco trilhas selecionáveis e som de toque independente. Os quatro remasters fornecidos pelo usuário não estão cobertos pela licença do código. Consulte `public/audio/README.txt`.

A base contém 14.713 registros; três cards de coleção têm ID interno, sem arte e não podem ser adicionados aos decks. Pesquisa por “Liberação das Almas”, senha e código de edição disponível.
