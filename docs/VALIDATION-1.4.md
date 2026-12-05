# Validação 1.4 — 05/12/2026

28 testes de lógica passaram. E2E Chromium e WebKit em 390×844 verificaram: música aleatória na Home, Password ao abrir a carta, retorno ao tema da Home ao fechar, ausência de controles na carta, controles e persistência em Preferências, orçamento recolhido por padrão, expansão/recolhimento, texto EpicOne, blocos Amazon/EpicOne com URLs, ausência da lista redundante de links e ordenação numérica/cronológica. Sem erros JavaScript ou overflow horizontal.

O destino Amazon US usa a busca pública; a consulta automatizada retornou HTTP 503. EpicOne retornou HTTP 403 com proteção antiautomação; seu bloco abre a loja e não exibe preço numérico. Não foram validadas ofertas nem enviado pedido de orçamento.

Swift está em validação separada no workflow Native Swift iOS. Instalação física e assinatura pessoal continuam pendentes.
