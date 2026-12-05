# Duel Atlas no iPhone

## Instalar pelo Safari

Abra https://tcg-yugioh.web.app no Safari, toque em Compartilhar e **Adicionar à Tela de Início**. O aplicativo abre em janela própria. Depois do primeiro carregamento completo, catálogo e editor ficam disponíveis offline; imagens vistas são guardadas em um cache limitado. Login e sincronização precisam de internet. Preferências e decks locais ficam no dispositivo; use backup ou sincronização para preservá-los.

## Projeto nativo

`ios/App/App.xcodeproj` usa Capacitor 8, iOS 15+, Xcode 26+ e bundle `com.yugiohtcg`. O Firebase iOS está registrado; `GoogleService-Info.plist` é configuração local ignorada pelo Git. O URL scheme Google está em Info.plist. Não há Analytics ativado.

Em um Mac:

```bash
npm ci
npm run build
npx cap sync ios
npx cap open ios
```

Restaure `.env.local` e `ios/App/App/GoogleService-Info.plist` antes. A autenticação usa Swift Package Manager com trait Google. O CLI cria um symlink no Mac; a sincronização iOS em Windows pode falhar por permissão de symlink. Não copie a pasta de imagens de Hosting para o projeto nativo.

O workflow **iOS build** compila sem assinatura para simulador, instala, abre o aplicativo e publica o `.app` compactado com captura. Esse ZIP **não instala em um iPhone físico**.

## IPA / TestFlight

Para distribuição física é necessária uma equipe Apple Developer, certificado de distribuição e provisionamento do bundle. Configure a equipe no Xcode, crie o registro no App Store Connect, faça Product → Archive e distribua pelo TestFlight. Credenciais e certificados devem ficar no Keychain ou em secrets do CI, nunca no repositório ou no chat. A assinatura e o teste em aparelho físico continuam pendentes até a configuração dessa conta.

Fontes: [Capacitor iOS v8](https://capacitorjs.com/docs/v8/ios), [distribuição Apple](https://help.apple.com/xcode/mac/current/en.lproj/dev7ccaf4d3c.html).

## Captura verificada

![Home no simulador iPhone com área segura](screenshots/iphone-simulator.png)

Compilação, instalação e abertura no simulador: [execução macOS](https://github.com/recalchi/CardsTCG/actions/runs/47237332818). Login Google interativo e aparelho físico ainda não testados.

## Atualização de áudio e compra (1.3 web / 2.0 Swift)

Password é a trilha padrão ao abrir cartas. O seletor oferece os outros três remasters fornecidos e Sala das cartas. O volume e o silêncio são salvos, e os efeitos de toque têm controle separado. O navegador pode exigir tocar em “Tocar música” por sua política de autoplay. A música não continua com a carta fechada ou o app em segundo plano.

As versões Swift e web guardam coleções locais separadas. Exporte/importе JSON ou YDK para migrar decks; favoritos da web não migram automaticamente para o Swift. A lista de desejo pode ser copiada e compartilhada como texto.
