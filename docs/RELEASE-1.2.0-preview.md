# Duel Atlas 1.2.0 — prévia

## Mudanças

- Home usa duas cartas distintas do deck selecionado e completa com as últimas visualizadas. Sem deck, usa o histórico. Duas posições podem ser fixadas manualmente; preferências e histórico persistem no dispositivo.
- Catálogo com 14.708 nomes PT e versões PT dos efeitos: 12.359 registros da Konami, 1.219 da YGOPRODeck, 1.127 traduções automáticas complementares, duas traduções editoriais e um aviso de texto indisponível na origem para Mini Mare Mare Token. As traduções automáticas são sinalizadas e ainda precisam de revisão humana. O inglês original permanece acessível; imagens mantêm a impressão original em inglês.
- Categorias e tipos traduzidos, incluindo híbridos Pêndulo; importação oficial preserva os efeitos de Pêndulo e de Monstro.
- iPhone: projeto nativo Capacitor/Firebase, ícones, URL scheme Google, manifest de privacidade, respeito à área segura da tela e workflow macOS de compilação/abertura no simulador.
- Aplicativo web instalável pelo Safari, com cache do catálogo público e imagens vistas. Dados de autenticação e requisições Firestore não entram no cache do service worker.

## Verificação

- 22 testes passaram; 97,75% das linhas dos módulos de domínio/Home/localização cobertas.
- E2E Edge: catálogo, imagens, PT/EN, filtros, banlist, relações, 3D frente/verso, edição, importação/exportação e persistência; zero erros JavaScript.
- E2E Home em Edge e WebKit: histórico, prioridade do deck, fixação, recarga, texto PT, largura de 390 px e catálogo offline.
- Compilação Android e certificado de atualização verificados. Login Google interativo e teste desta versão em celular físico não realizados.
- Compilação nativa iOS e abertura no simulador realizadas no GitHub Actions. O ZIP do simulador não é IPA e não instala em aparelho físico. IPA/TestFlight aguardam a equipe Apple Developer e provisionamento.

## Instalação

- Android: baixe o APK da release `v1.2.0-preview`, que usa a mesma chave de teste da versão anterior.
- iPhone: abra https://tcg-yugioh.web.app no Safari → Compartilhar → Adicionar à Tela de Início. Login/sincronização precisam de internet; o catálogo fica offline após o primeiro carregamento completo.

Consulte [guia iPhone](IOS.md) e [compilação Android](ANDROID.md).
