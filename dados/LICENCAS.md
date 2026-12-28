# Licenças para o app e o jogo

Conferido em 28/12/2026 nas páginas citadas. É o registro do que as fontes dizem, não parecer jurídico.

## Texto bíblico

| Texto | Pasta | O que a fonte diz | Antes de usar em app ou jogo |
|---|---|---|---|
| Tradução Brasileira, 1917 | `tb.js` | domínio público ([damarals/biblias](https://github.com/damarals/biblias)) | **Falta confirmar com a Sociedade Bíblica do Brasil.** Ver abaixo |
| King James, texto de 1769 | `en/` | domínio público fora do Reino Unido ([eBible.org](https://ebible.org/eng-kjv2006/copyright.htm)) | No Reino Unido os direitos são da Coroa, administrados pela [Cambridge University Press](https://assets.cambridge.org/97805211/63347/copyright/9780521163347_copyright_info.pdf): fora do uso litúrgico de até 500 versículos, precisa de permissão |
| Lutherbibel, 1912 | `de/` | domínio público ([eBible.org](https://ebible.org/deu1912/copyright.htm)) | Nada a pedir, segundo a fonte |

### Tradução Brasileira: o ponto em aberto

A tradução é de 1917. O arquivo usado, porém, traz «Jeová», e a edição de 1917 escrevia «Jehovah»: a troca foi feita pela Sociedade Bíblica do Brasil na [revisão de ortografia de 2010](https://pt.wikipedia.org/wiki/Tradu%C3%A7%C3%A3o_Brasileira). A própria fonte lista o texto como «2010, SBB» e o marca como domínio público. Não achei declaração da SBB sobre essa revisão. Antes de vender app ou jogo, perguntar a ela, ou refazer o texto a partir da edição de 1917.

### Inglês no app e no jogo: World English Bible

Recomendação: no app e no jogo, usar a [World English Bible](https://ebible.org/engwebp/copyright.htm) no lugar da King James. Ela é domínio público, a página autoriza copiar, publicar e vender, e não traz a ressalva do Reino Unido. O nome é marca do eBible.org: quem mudar o texto não pode mais chamá-lo de World English Bible.

Ainda não entrou no site porque a numeração não encaixa sozinha. Comparado com a Tradução Brasileira o arquivo `engwebp_vpl.zip` (sha256 `5f81ef341eb4e8306a33b4a56a56b6439000d7174aceedac5729a9f433ebb868`):

- deixa vazios Lucas 17:36, Atos 8:37, 15:34 e 24:7;
- põe o fim de Romanos (16:25-27) no capítulo 14;
- parte em dois Jó 42:16 e 2 Coríntios 13:12, como a King James. Isso `tools-textos.mjs` já resolve.

O resto tem os mesmos versículos. Falta decidir o que mostrar nos quatro versículos vazios.

## Obras de arte

Cada obra em `obras.js` traz a licença e o endereço do arquivo no Wikimedia Commons: `domínio público` ou `CC0`. Todos os autores morreram até 1925, há mais de 100 anos. Nenhum arquivo pede crédito, mas a tela mostra título, autor, ano e fonte.

## Letras

EB Garamond e Uncial Antiqua, licença OFL, com os textos em `fonts/`. A OFL deixa embutir em app e jogo, inclusive vendidos, e não deixa vender a letra sozinha.
