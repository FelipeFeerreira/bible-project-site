/* Bibliografia. Formato e regras em dados/README.md. */
var FONTES = {
 "tb1917": {
  "curto": "TB 1917",
  "autor": null,
  "obra": "Bíblia Sagrada, Tradução Brasileira",
  "ano": "1917",
  "url": "https://github.com/damarals/biblias",
  "licenca": "domínio público"
 },
 "isbe": {
  "curto": "ISBE, 1915",
  "autor": "James Orr (ed.)",
  "obra": "The International Standard Bible Encyclopedia",
  "ano": "1915",
  "url": "https://www.internationalstandardbible.com/",
  "licenca": "domínio público"
 },
 "vincent": {
  "curto": "Vincent, 1887–1900",
  "autor": "Marvin R. Vincent",
  "obra": "Word Studies in the New Testament",
  "ano": "1887–1900",
  "url": "https://biblehub.com/commentaries/vws/",
  "licenca": "domínio público"
 },
 "agostinho": {
  "curto": "Agostinho, sobre o Salmo 22 (23)",
  "autor": "Agostinho de Hipona",
  "obra": "Exposições sobre os Salmos, em Nicene and Post-Nicene Fathers, 1ª série, v. 8 (ed. Philip Schaff)",
  "ano": "1888",
  "url": "https://www.newadvent.org/fathers/1801023.htm",
  "licenca": "domínio público"
 },
 "vulgata": {
  "curto": "Vulgata",
  "autor": "tradução latina ligada a Jerônimo",
  "obra": "Biblia Sacra Vulgata, Salmo 22 (23)",
  "ano": "séc. IV",
  "url": "https://www.newadvent.org/bible/psa022.htm",
  "licenca": "domínio público"
 },
 "bernardo": {
  "curto": "Bernardo, De laude novae militiae",
  "autor": "Bernardo de Claraval",
  "obra": "De laude novae militiae ad Milites Templi",
  "ano": "c. 1129",
  "url": "https://la.wikisource.org/wiki/De_laude_novae_militiae_ad_Milites_Templi",
  "licenca": "domínio público"
 },
 "addison": {
  "curto": "Addison, 1842",
  "autor": "C. G. Addison",
  "obra": "The History of the Knights Templars, the Temple Church, and the Temple",
  "ano": "1842",
  "url": "https://www.gutenberg.org/ebooks/38593",
  "licenca": "domínio público"
 },
 "catholic": {
  "curto": "Catholic Encyclopedia, 1912",
  "autor": "Charles Moeller",
  "obra": "The Catholic Encyclopedia, verbete «The Knights Templars»",
  "ano": "1912",
  "url": "https://www.newadvent.org/cathen/14493a.htm",
  "licenca": "domínio público"
 },
 "wp-capitulos": {
  "curto": "Wikipédia (en), capítulos e versículos",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em inglês, «Chapters and verses of the Bible»",
  "ano": "consulta em 28/12/2026",
  "url": "https://en.wikipedia.org/wiki/Chapters_and_verses_of_the_Bible",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-bem-aventurancas": {
  "curto": "Wikipédia, «Bem-aventuranças»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Bem-aventuranças»",
  "ano": "consulta em 02/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Bem-aventuranças",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-logos": {
  "curto": "Wikipédia, «Logos»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Logos»",
  "ano": "consulta em 02/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Logos",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-joao-3-16": {
  "curto": "Wikipédia, «João 3,16»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «João 3,16»",
  "ano": "consulta em 02/12/2026",
  "url": "https://pt.wikipedia.org/wiki/João_3:16",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-agape": {
  "curto": "Wikipédia, «Ágape»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Ágape»",
  "ano": "consulta em 02/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Ágape",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-genesis": {
  "curto": "Wikipédia, «Gênesis»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Gênesis»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Gênesis",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-salmos": {
  "curto": "Wikipédia, «Salmos»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Salmos»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Salmos",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "luza-2023": {
  "curto": "Nilo Luza, 2023",
  "autor": "Nilo Luza",
  "obra": "Uma introdução aos livros proféticos (Paulus)",
  "ano": "2023",
  "url": "https://deg.paulus.com.br/7270.pdf",
  "licenca": "protegida (consultada, sem cópia de trecho)"
 },
 "wp-evangelho-segundo-mateus": {
  "curto": "Wikipédia, «Evangelho segundo Mateus»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Evangelho segundo Mateus»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Evangelho_segundo_Mateus",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-autoria-dos-trabalhos-de-joao": {
  "curto": "Wikipédia, «Autoria dos trabalhos de João»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Autoria dos trabalhos de João»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Autoria_dos_trabalhos_de_João",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-epistola-aos-romanos": {
  "curto": "Wikipédia, «Epístola aos Romanos»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Epístola aos Romanos»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Epístola_aos_Romanos",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-epistola-aos-filipenses": {
  "curto": "Wikipédia, «Epístola aos Filipenses»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Epístola aos Filipenses»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Epístola_aos_Filipenses",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 },
 "wp-epistola-de-tiago": {
  "curto": "Wikipédia, «Epístola de Tiago»",
  "autor": "colaboradores da Wikipédia",
  "obra": "Wikipédia em português, «Epístola de Tiago»",
  "ano": "consulta em 01/12/2026",
  "url": "https://pt.wikipedia.org/wiki/Epístola_de_Tiago",
  "licenca": "CC BY-SA 4.0 (consultada, sem cópia de trecho)"
 }
};
