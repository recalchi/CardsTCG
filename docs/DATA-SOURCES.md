# Dados e atualização

O catálogo TCG/OCG é obtido da [API YGOPRODeck](https://ygoprodeck.com/api-guide/), uma base independente. Não é uma certificação de cobertura oficial completa. Rush Duel não está incluído nesta coleção.

`python scripts/update_catalog.py` atualiza textos EN/PT, metadados, relações e a lista de restrições. O script armazena o retorno bruto em `.catalog-cache/`, ignorado pelo Git. Requer Python, requests e beautifulsoup4.

## Restrições

Fonte primária: [Konami — Forbidden & Limited](https://www.yugioh-card.com/en/limited/). O script segue o link atual da página oficial, cruza os nomes da tabela com o catálogo e recusa uma atualização com nomes não resolvidos. `public/data/banlist.json` guarda URL, título, data de consulta e status Advanced/Traditional. São snapshots; não uma atualização contínua em tempo real.

A checagem soma cópias em Main + Extra + Side. Em casual, mostra a referência TCG Advanced sem alterar a lista. Traditional usa sua coluna própria. Genesys, OCG e formatos históricos precisam de suas listas/regras específicas: o aviso Advanced nesses decks é apenas uma referência identificada.

Extra Deck de construção: máximo 15, apenas Fusion, Synchro, Xyz e Link (incluindo seus híbridos Pêndulo). Monstros Pêndulo comuns não começam no Extra, embora possam ir para lá durante o duelo. Ritual começa no Main. [Política Konami](https://img.yugioh-card.com/eu/wp-content/uploads/2025/07/Official-KDE-E-Yu-Gi-Oh-TRADING-CARD-GAME-Tournament-Policy-ver.2.4.pdf).

## Relações

Os links são gerados por correspondência exata de nomes citados entre aspas no efeito inglês, com navegação nos dois sentidos. Exemplos: Black Luster Ritual ↔ Black Luster Soldier. Não são uma lista exaustiva de sinergias nem afirmam que qualquer ritual pode invocar qualquer monstro relacionado.

## Imagens e 3D

A orientação da YGOPRODeck é baixar e hospedar as imagens, evitando hotlink contínuo. `python scripts/cache_art.py` baixa com ritmo controlado e reutiliza arquivos existentes. Os arquivos WebP ficam em `.catalog-cache/art/`; não são versionados. Requer Pillow. As imagens são disponibilizadas pelo Hosting em `/art/{id}.webp`, com CORS para o visualizador WebGL nativo e cache HTTP.

Após `npm run build` e **após** `npx cap sync android`, execute `python scripts/stage_art.py` antes de publicar o Hosting. Isso verifica todos os arquivos e impede publicar uma coleção incompleta. O APK mantém 70 imagens locais e carrega as demais online, sem ficar centenas de MB maior. Não sincronize para Android depois de copiar `/art` para `dist`; refaça o build antes.

Textura de verso: [YGOPRODeck — back_high.jpg](https://images.ygoprodeck.com/images/cards/back_high.jpg), também usada pelo simulador do fornecedor. Logotipo: [Konami — TCG-logo-EN.png](https://www.yugioh-card.com/en/wp-content/uploads/2025/03/TCG-logo-EN.png). Identificação KONAMI, marca d'água Duel Atlas e selo metálico são compostos na cena 3D. O selo é um detalhe visual do aplicativo, não uma identificação de raridade/edição.

Nomes, textos, artes e logotipos pertencem aos respectivos titulares; não estão cobertos pela licença MIT do código.

## Decks pessoais

Não são distribuídos como presets. A recuperação legada continua no workspace original e o script `prepare_data.py` guarda decks recuperados apenas no cache local ignorado. `assign_deck.mjs` permite uma migração administrativa explícita para uma conta existente com email verificado, sem sobrescrever documentos existentes e conferindo a leitura de volta. Credenciais e email não ficam no código nem no relatório público.
