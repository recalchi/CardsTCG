# Duel Atlas 1.1.0 — Android preview

Android 7 ou superior. Pacote `com.yugiohtcg`, versionCode 2, mesma assinatura debug da versão 1.0.0: pode instalar como atualização.

- Catálogo geral como tela inicial, sem decks pessoais pré-instalados. Remoção explícita dos exemplos de instalações anteriores.
- Imagens online para os 14.708 registros indexados TCG/OCG, hospedadas no Firebase. O APK mantém 70 imagens offline.
- Grades detalhada, compacta e mini; três ou quatro colunas no celular.
- Sincro e Xyz incluídos na base e ocultos pelo filtro inicial, com opção de exibir.
- Filtro oficial TCG Forbidden/Limited/Semi-Limited da Konami e alertas no Deck Overview. Snapshot de 19/10/2026, consultado em 02/12/2026.
- Relações navegáveis por nomes citados nos efeitos, incluindo pares de Ritual.
- Verso 3D com espiral, identificação Yu-Gi-Oh!, marca d'água Duel Atlas e pequeno selo metálico na frente; botão frente/verso.
- Extra Deck: até 15 Fusion/Synchro/Xyz/Link; Ritual e Pêndulo comum no Main na construção.

Validação: 17 testes automatizados passaram; 97,29% das linhas do módulo de domínio. Fluxos de interface verificados no Edge, incluindo WebGL, filtros, relações, edição, YDK, persistência e layout móvel. Todas as imagens do catálogo passaram pela verificação de arquivos antes da publicação. Compilação Android e assinatura verificadas.

Limites: o teste da versão 1.1 no emulador Android não foi concluído devido à pressão de memória no computador. Login Google interativo e aparelho físico não foram testados nesta entrega. Catálogo independente YGOPRODeck, sem certificação de cobertura oficial completa; Rush Duel não incluído. Restrições são um snapshot, não uma certificação de legalidade de torneio.

Para recuperar seus decks salvos, entre com Google em **Preferências** e use **Trazer da nuvem**. A remoção local não exclui documentos da nuvem.

SHA-256 do APK: `0e8d5cbb760d4c4c18cd79d88384df0436b86dccbc1a6af835e007e48c98c804`.

[Aplicativo web](https://tcg-yugioh.web.app) · [Fontes e atualização](https://github.com/recalchi/CardsTCG/blob/main/docs/DATA-SOURCES.md)
