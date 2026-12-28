/* paginas.js — parte um capítulo em páginas de livro.
   Sem DOM: quem mede é a função `cabe`, que recebe os trechos já postos na página.
   Trecho = {bloco, de, ate}: o pedaço [de, ate) das palavras do bloco.
   `fimDeLinha` recebe os mesmos trechos e devolve o corte recuado até a última linha cheia. */

/* Partir um versículo deixando menos que isto num dos lados fica feio de ler. */
var MINIMO_PALAVRAS = 5;

function paginar(blocos, cabe, fimDeLinha) {
  var paginas = [];
  var atual = [];

  function fechar() {
    paginas.push(atual);
    atual = [];
  }
  function comTrecho(bloco, de, ate) {
    return atual.concat([{ bloco: bloco, de: de, ate: ate }]);
  }
  function cabeAte(bloco, de, ate) {
    return cabe(comTrecho(bloco, de, ate), paginas.length);
  }

  blocos.forEach(function (b, bloco) {
    var total = b.palavras.length;
    var de = 0;
    while (de < total) {
      if (cabeAte(bloco, de, total)) {
        atual.push({ bloco: bloco, de: de, ate: total });
        break;
      }
      var cabeN = function (n) { return cabeAte(bloco, de, n); };
      var ate = maiorCorte(cabeN, de, Math.max(de, total - MINIMO_PALAVRAS));
      if (ate > de) ate = fimDeLinha(comTrecho(bloco, de, ate), paginas.length);
      if (ate - de < MINIMO_PALAVRAS) {
        // vai inteiro para a página seguinte, a não ser que a página já esteja vazia
        if (atual.length) { fechar(); continue; }
        ate = Math.max(maiorCorte(cabeN, de, total - 1), de + 1);
      }
      atual.push({ bloco: bloco, de: de, ate: ate });
      fechar();
      de = ate;
    }
  });
  if (atual.length) fechar();
  return paginas;
}

/* Maior n em [de, teto] que ainda cabe; `de` quando nem uma palavra cabe. */
function maiorCorte(cabeN, de, teto) {
  var baixo = de;
  var alto = teto;
  while (baixo < alto) {
    var meio = Math.ceil((baixo + alto) / 2);
    if (cabeN(meio)) baixo = meio;
    else alto = meio - 1;
  }
  return baixo;
}

/* Em que página o versículo começa (os blocos são os versículos em ordem). */
function paginaDoVerso(paginas, verso) {
  for (var i = 0; i < paginas.length; i += 1) {
    for (var j = 0; j < paginas[i].length; j += 1) {
      if (paginas[i][j].bloco === verso - 1 && paginas[i][j].de === 0) return i;
    }
  }
  return 0;
}

/* Quebra o versículo em palavras e prende a chamada de cada nota ao fim da palavra que ela explica.
   Nota sem palavra-âncora fica no fim do versículo. */
function palavrasDoVerso(texto, notas) {
  var palavras = [];
  var re = /\S+/g;
  var m;
  while ((m = re.exec(texto))) palavras.push({ t: m[0], inicio: m.index, chamadas: [] });
  notas.forEach(function (nota, i) {
    var fim = nota.palavra ? texto.indexOf(nota.palavra) + nota.palavra.length : texto.length;
    for (var p = 0; p < palavras.length; p += 1) {
      var w = palavras[p];
      if (fim <= w.inicio + w.t.length) {
        w.chamadas.push({ nota: i, corte: fim - w.inicio });
        break;
      }
    }
  });
  return palavras;
}

/* Romano para o título do capítulo, como nas edições antigas. */
function romano(n) {
  var tabela = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  return tabela.reduce(function (s, par) {
    while (n >= par[0]) { s += par[1]; n -= par[0]; }
    return s;
  }, "");
}

/* A ordem das folhas: obra ou abertura, texto, anotações quando sobra uma página, obra e fim.
   No livro aberto o fim cai sempre na direita, e a obra do fim fica de frente para ele. */
function juntarPaginas(trechos, obras, duplo) {
  var texto = trechos.map(function (t, i) { return { tipo: "texto", trechos: t, primeira: i === 0 }; });
  var antes = obras.comeco ? [{ tipo: "obra", lugar: "comeco" }] : duplo ? [{ tipo: "abertura" }] : [];
  var depois = (obras.fim ? [{ tipo: "obra", lugar: "fim" }] : []).concat({ tipo: "fim" });
  var sobra = duplo && (antes.length + texto.length + depois.length) % 2 ? [{ tipo: "anotacoes" }] : [];
  return antes.concat(texto, sobra, depois);
}
