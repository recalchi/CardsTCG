# Android — Duel Atlas

Pacote: `com.yugiohtcg`. Versão: `1.1.0`. Capacitor 8, Android SDK 36 e Java 21.

O APK inclui o catálogo, os resumos e as 70 imagens locais. Consulta e edição local não exigem conexão; as demais imagens, autenticação, sincronização e links externos exigem internet. Google usa o SDK nativo por meio do plugin de autenticação; não abre OAuth dentro de um WebView.

## Compilar

```bash
npm ci
npm run build
npx cap sync android
```

Copie a configuração Android do projeto Firebase para `android/app/google-services.json`. Configure `android/local.properties` com `sdk.dir` apontando para seu Android SDK. Ambos os arquivos são locais e ignorados no Git.

Crie uma chave de teste local (a pasta `.signing` é ignorada):

```bash
mkdir .signing
keytool -genkeypair -keystore .signing/duel-atlas-debug.keystore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Duel Atlas Debug,O=CardsTCG,C=BR"
```

Essa senha padrão é exclusiva de uma chave **debug**, não é estratégia de assinatura de produção. Para futuras atualizações do APK entregue, preserve a chave local já usada; regenerá-la muda a assinatura e impede atualização direta de uma instalação existente.

Registre o SHA-1 da chave do seu build no app Android Firebase e baixe novamente `google-services.json` para incluir os clientes OAuth. Google e Anônimo devem estar habilitados em Authentication.

```bash
cd android
./gradlew assembleDebug --no-daemon --max-workers=2
```

No Windows, execute `gradlew.bat`. Saída: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Distribuição

O APK de teste pode ser instalado diretamente habilitando a instalação dessa origem no Android. Não é uma publicação na Play Store. A configuração de Play App Signing exige seu próprio certificado no Firebase antes de distribuição pela loja.

Exportar JSON/YDK no aplicativo abre o compartilhamento nativo, permitindo salvar ou enviar o arquivo. A importação usa o seletor de documentos do Android. O login anônimo pode ser vinculado ao Google para preservar o UID; não apague os dados do app antes de vincular/salvar um backup se deseja manter a identidade anônima.

O relatório da validação Android e os hashes do APK acompanham a entrega. Login Google interativo precisa de uma conta e dispositivo com Google Play Services; não é comprovado apenas por compilação ou configuração do certificado.
