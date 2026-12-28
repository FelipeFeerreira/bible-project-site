/* As línguas do texto bíblico, em ordem de tela. O português (dados/tb.js) carrega sempre: é o
   esqueleto da busca, do índice e das notas. As outras têm um arquivo por livro em `pasta`, no mesmo
   formato de `caps`, com a numeração da Tradução Brasileira, e só entram quando são lidas. */
var IDIOMAS = [
  {
    "id": "pt",
    "sigla": "PT",
    "nome": "português",
    "lingua": "pt-BR",
    "versao": "Tradução Brasileira",
    "ano": "1917",
    "licenca": "domínio público",
    "fonte": "damarals/biblias",
    "url": "https://github.com/damarals/biblias",
    "pasta": null
  },
  {
    "id": "en",
    "sigla": "EN",
    "nome": "inglês",
    "lingua": "en",
    "versao": "King James Version",
    "ano": "1769",
    "licenca": "domínio público fora do Reino Unido",
    "fonte": "eBible.org",
    "url": "https://ebible.org/eng-kjv2006/copyright.htm",
    "pasta": "dados/en/"
  },
  {
    "id": "de",
    "sigla": "DE",
    "nome": "alemão",
    "lingua": "de",
    "versao": "Lutherbibel",
    "ano": "1912",
    "licenca": "domínio público",
    "fonte": "eBible.org",
    "url": "https://ebible.org/deu1912/copyright.htm",
    "pasta": "dados/de/"
  }
];
