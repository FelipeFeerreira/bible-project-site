/* marcas.js — o que o leitor marca com um toque: capítulo lido, por língua, e cor de versículo.
   Sem DOM. No estudo: lidos["JHN.3"] = {pt: quando, en: quando} e cores["JHN.3.16"] = "amarelo".
   A cor é do versículo, então aparece em todas as línguas. */

var CORES = ["amarelo", "verde", "azul", "rosa"];
var LIVROS_DO_AT = 39;

function marcarLido(estudo, livro, capitulo, idioma, lido, quando) {
  var k = chaveCapitulo(livro, capitulo);
  var linguas = estudo.lidos[k] || {};
  if (lido) linguas[idioma] = quando || Date.now();
  else delete linguas[idioma];
  if (Object.keys(linguas).length) estudo.lidos[k] = linguas;
  else delete estudo.lidos[k];
}

/* As línguas em que o capítulo foi lido, sempre na ordem de IDIOMAS. */
function idiomasLidos(estudo, livro, capitulo) {
  var linguas = estudo.lidos[chaveCapitulo(livro, capitulo)] || {};
  return IDIOMAS.filter(function (i) { return linguas[i.id]; });
}

/* {capitulos, lidos, porIdioma}: `lidos` conta cada capítulo uma vez, em qualquer língua. */
function contarLidos(estudo, livros) {
  var conta = { capitulos: 0, lidos: 0, porIdioma: {} };
  livros.forEach(function (livro) {
    conta.capitulos += livro.caps.length;
    livro.caps.forEach(function (_, i) {
      var linguas = idiomasLidos(estudo, livro.c, i + 1);
      if (linguas.length) conta.lidos += 1;
      linguas.forEach(function (x) { conta.porIdioma[x.id] = (conta.porIdioma[x.id] || 0) + 1; });
    });
  });
  return conta;
}

function corDoVerso(estudo, livro, capitulo, verso) {
  var cor = estudo.cores[chaveVerso(livro, capitulo, verso)];
  return CORES.indexOf(cor) === -1 ? null : cor;
}

/* `cor` nula tira a cor. */
function definirCor(estudo, livro, capitulo, verso, cor) {
  var k = chaveVerso(livro, capitulo, verso);
  if (cor) estudo.cores[k] = cor;
  else delete estudo.cores[k];
}
