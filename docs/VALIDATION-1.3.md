# Validação 1.3 — 05/12/2026

- 26 testes unitários passaram: estrutura de decks, busca PT/EN, edição/senha/aliases, preços ausentes, conversão e quantidades.
- E2E Chromium/Edge e WebKit 390×844: música reproduzida, troca de faixa, silêncio persistido, fechamento interrompe áudio, lista de compra com quantidade/edição, diagrama de Fusão, sem erros JavaScript. Repetido no Hosting publicado, inclusive no WebKit. Isso não substitui teste em iPhone físico.
- PWA offline: requisição Range do MP3 retornou 206, 1024 bytes, cabeçalho Content-Range correto.
- Quatro MP3 decodificados integralmente com ffmpeg; aproximadamente 180 segundos cada. Arquivos originais do usuário preservados.
- Catálogo: 14.713 registros; 12.362/12.362 IDs do índice oficial TCG português consultado. Três cards de coleção, sem arte, possuem IDs internos e não entram em decks. Rush Duel e cobertura completa de todas as regiões não certificados.
- Hosting: 14.710 imagens WebP verificadas e publicadas separadamente do APK.
- APK 1.3.0/versionCode 4: build passou, assinatura verificada e igual à 1.2, catálogo e áudio inspecionados dentro do ZIP. Não testado em aparelho físico nesta atualização.
- Referências de cinco mercados via YGOPRODeck e câmbio Frankfurter responderam HTTP 200. Não representam ofertas garantidas da edição escolhida; sem frete ou impostos.
- Google interativo e instalação física iOS continuam sujeitos a teste no aparelho; o IPA exige assinatura pessoal.
