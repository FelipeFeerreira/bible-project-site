/* conteudo.js — consulta às notas, contextos, época e fontes de dados/.
   Só leitura e sem DOM: serve à página, aos testes e, depois, ao app e ao jogo. */

function notasDoVerso(livro, capitulo, verso) {
  return NOTAS.versos[livro + "." + capitulo + "." + verso] || [];
}

function versosComNota(livro, capitulo) {
  var prefixo = livro + "." + capitulo + ".";
  return Object.keys(NOTAS.versos)
    .filter(function (k) { return k.indexOf(prefixo) === 0; })
    .map(function (k) { return { verso: Number(k.slice(prefixo.length)), notas: NOTAS.versos[k] }; })
    .sort(function (a, b) { return a.verso - b.verso; });
}

function totalNotas() {
  return Object.keys(NOTAS.versos).reduce(function (n, k) { return n + NOTAS.versos[k].length; }, 0);
}

function contextoDoCapitulo(livro, capitulo) {
  return CONTEXTOS[livro + "." + capitulo] || null;
}

function capitulosComContexto() {
  return Object.keys(CONTEXTOS).length;
}

function epocaDoCapitulo(livro, capitulo) {
  var chave = livro + "." + capitulo;
  return EPOCA.itens.filter(function (i) { return i.leitura.indexOf(chave) !== -1; });
}

/* Uma citação {id, onde, url?} vira o que a tela mostra. */
function descreverFonte(citacao) {
  var f = FONTES[citacao.id];
  return {
    curto: f.curto,
    completo: (f.autor ? f.autor + ", " : "") + f.obra + (f.ano ? ", " + f.ano : "") +
      (citacao.onde ? ", " + citacao.onde : ""),
    url: citacao.url || f.url,
  };
}

/* Linha do pé da página: cada obra uma vez, mesmo citada em dois lugares. */
function fontesCurtas(fontes) {
  return Array.from(new Set(fontes.map(function (f) { return descreverFonte(f).curto; }))).join("; ");
}
