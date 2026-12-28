/* livro.js — o livro na mesa: monta as páginas do capítulo, mede, vira e fecha.
   Quem chama de fora usa irPara, abrirLivro, fecharLivro, virar e pintarAnotacoesDoLivro. */

var LARGURA_DUPLA = 1000;      // a partir daqui cabem duas páginas
var PAGINA = { maxAltura: 920, minAltura: 420, maxLargura: 640, proporcao: 0.78 };
var DURACAO_VIRADA = 720;
var DURACAO_CAPA = 1100;
var LETRA_A = 97;

var posicao = { livro: 42, capitulo: 1 }; // começa em João 1
var livroUI = { paginas: [], indice: 0, duplo: false, aberto: false, medida: "", virada: null };

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function $(id) {
  return document.getElementById(id);
}

function livroAtual() {
  return BIBLIA.livros[posicao.livro];
}

function capituloAtual() {
  return textoDoLivro(idioma, posicao.livro)[posicao.capitulo - 1];
}

function refAtual() {
  return livroAtual().n + " " + posicao.capitulo;
}

function semMovimento() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ------------------------------------------------------------- capítulo → blocos */

/* Um bloco por versículo, com a letra de cada nota já decidida (a, b, c… no capítulo inteiro).
   A nota aponta uma palavra do português; em outra língua a chamada vai para o fim do versículo. */
function blocosDoCapitulo() {
  var livro = livroAtual().c;
  var letra = 0;
  return capituloAtual().map(function (texto, i) {
    var notas = notasDoVerso(livro, posicao.capitulo, i + 1).map(function (nota) {
      return { nota: nota, letra: String.fromCharCode(LETRA_A + letra++) };
    });
    return {
      verso: i + 1,
      notas: notas,
      palavras: palavrasDoVerso(texto, notas.map(function (x) { return idioma.pasta ? {} : x.nota; })),
    };
  });
}

function palavraHtml(palavra, bloco) {
  var s = "";
  var de = 0;
  palavra.chamadas.forEach(function (c) {
    s += esc(palavra.t.slice(de, c.corte)) + '<sup class="chamada" aria-hidden="true">' + bloco.notas[c.nota].letra + "</sup>";
    de = c.corte;
  });
  return s + esc(palavra.t.slice(de));
}

/* Primeira palavra do capítulo: capitular iluminada. O leitor de tela ouve a palavra inteira. */
function capitularHtml(palavra) {
  var m = /^([^\p{L}]*)(\p{L})(.*)$/u.exec(palavra.t);
  if (!m) return esc(palavra.t);
  return '<span class="so-leitor">' + esc(palavra.t) + '</span><span aria-hidden="true">' +
    '<span class="capitular' + (posicao.capitulo % 2 ? "" : " capitular-vinho") + '">' + ornCapitular(posicao.livro) +
    "<b>" + esc(m[2]) + '</b></span><span class="versalete">' + esc(m[3]) + "</span></span>";
}

function versoHtml(bloco, trecho) {
  var palavras = bloco.palavras.slice(trecho.de, trecho.ate).map(function (p, i) {
    return bloco.verso === 1 && trecho.de + i === 0 && !p.chamadas.length ? capitularHtml(p) : palavraHtml(p, bloco);
  }).join(" ");
  var numero = trecho.de === 0
    ? '<button class="verso-n" type="button" data-abrir-verso="' + bloco.verso + '"><span>' + bloco.verso + "</span></button>"
    : "";
  var corta = trecho.ate < bloco.palavras.length ? " verso-corta" : "";
  return '<div class="verso' + corta + '" role="listitem" data-verso="' + bloco.verso + '">' + numero + '<p class="verso-t"><span class="tinta">' + palavras + "</span></p></div>";
}

function notaDeRodapeHtml(bloco, item) {
  var n = item.nota;
  return '<button class="nota-rodape" type="button" data-abrir-verso="' + bloco.verso + '" data-letra="' + item.letra + '">' +
    "<b>" + item.letra + "</b><span>" + (n.palavra ? "<i>" + esc(n.palavra) + ".</i> " : "") + esc(n.resumo) +
    (n.diverge ? " <em>Há divergência.</em>" : "") +
    ' <small>' + esc(fontesCurtas(n.fontes)) + "</small></span></button>";
}

/* ------------------------------------------------------------------- páginas */

function correnteHtml() {
  return '<p class="corrente"><span>' + esc(livroAtual().n) + "</span><span>" + romano(posicao.capitulo) + "</span></p>";
}

function paginaDeTexto(pagina) {
  var blocos = livroUI.blocos;
  var notas = "";
  pagina.trechos.forEach(function (t) {
    var b = blocos[t.bloco];
    b.palavras.slice(t.de, t.ate).forEach(function (p) {
      p.chamadas.forEach(function (c) { notas += notaDeRodapeHtml(b, b.notas[c.nota]); });
    });
  });
  return '<div class="pagina pagina-texto">' + correnteHtml() +
    (pagina.primeira
      ? '<header class="cabeca-cap">' + ornCabeca(posicao.livro) + "<h2>" + (livroUI.duplo ? "" : esc(livroAtual().n) + " · ") +
        "Capítulo " + romano(posicao.capitulo) + "</h2>" +
        (idioma.pasta ? "<p>" + esc(idioma.versao) + " · notas em português</p>" : "") + "</header>"
      : "") +
    '<div class="corpo" role="list" lang="' + idioma.lingua + '">' + pagina.trechos.map(function (t) { return versoHtml(blocos[t.bloco], t); }).join("") + "</div>" +
    (notas ? '<div class="notas-pe" role="group" aria-label="Notas de rodapé">' + notas + "</div>" : "") +
    '<div class="margem"></div></div>';
}

function paginaDeAbertura() {
  var ctx = contextoDoCapitulo(livroAtual().c, posicao.capitulo);
  return '<div class="pagina pagina-abertura">' + ornMoldura(posicao.livro) +
    '<div class="abertura-miolo"><p class="abertura-livro">' + esc(livroAtual().n) + "</p>" +
    '<p class="abertura-cap">' + romano(posicao.capitulo) + "</p>" + ornRemate(posicao.livro) +
    (ctx ? '<p class="abertura-ctx">' + esc(ctx.acontecendo) + "</p><p class=\"abertura-fonte\">Resumo deste site · " +
      esc(fontesCurtas(ctx.fontes)) + "</p>" : "") +
    "</div></div>";
}

/* Pintura ou gravura de um episódio do capítulo. O arquivo só é pedido aqui, quando a página aparece. */
function paginaDeObra(pagina) {
  var o = obrasDoCapitulo(livroAtual().c, posicao.capitulo)[pagina.lugar];
  var ctx = livroUI.duplo && pagina.lugar === "comeco" && contextoDoCapitulo(livroAtual().c, posicao.capitulo);
  return '<div class="pagina pagina-obra">' + correnteHtml() + '<figure class="obra">' +
    '<img src="img/obras/' + o.id + '.webp" alt="' + esc(o.alt) + '" width="' + o.largura + '" height="' + o.altura + '" decoding="sync" draggable="false">' +
    '<figcaption><p class="obra-titulo">' + esc(o.titulo) + "</p><p>" + esc(o.autor + ", " + o.ano) + "</p>" +
    '<p class="obra-passagem">' + esc(nomeDaPassagem(o.leitura)) + "</p>" +
    '<p class="credito"><a href="' + esc(o.url) + '" rel="noopener" target="_blank">' + esc(o.fonte + ", " + o.licenca) + "</a></p></figcaption></figure>" +
    (ctx ? '<p class="abertura-ctx">' + esc(ctx.acontecendo) + '</p><p class="abertura-fonte">Resumo deste site · ' +
      esc(fontesCurtas(ctx.fontes)) + "</p>" : "") + "</div>";
}

function paginaDeAnotacoes() {
  return '<div class="pagina pagina-pautada">' + correnteHtml() + "<h2>Suas anotações</h2>" +
    '<div class="pauta" data-pauta></div></div>';
}

function paginaDeFim() {
  var epoca = epocaDoCapitulo(livroAtual().c, posicao.capitulo);
  var proximo = vizinho(1);
  return '<div class="pagina pagina-fim">' + correnteHtml() + '<div class="fim-miolo">' + ornRemate(posicao.livro) +
    '<p class="fim-titulo">Fim do capítulo ' + romano(posicao.capitulo) + "</p>" +
    '<div class="fim-lido" data-lido><button class="btn" type="button" data-alternar-lido></button><p role="status"></p></div>' +
    '<div class="fim-acoes"><button class="btn" type="button" data-vista="contexto">Entender este capítulo</button>' +
    '<button class="btn" type="button" data-vista="aplicar">Aplicar este capítulo</button>' +
    (epoca.length ? '<button class="btn" type="button" data-vista="epoca">Como se lia na época</button>' : "") +
    (proximo ? '<button class="btn btn-cheio" type="button" data-proximo-capitulo>Seguir para ' +
      esc(BIBLIA.livros[proximo.livro].n + " " + proximo.capitulo) + "</button>" : "") +
    '</div><p class="credito">' + esc(idioma.versao + ", " + idioma.ano + ", " + idioma.licenca) + "</p></div></div>";
}

function capaHtml() {
  var guardada = rolagemDoCapitulo(rolagem, livroAtual().c, posicao.capitulo);
  var onde = refAtual() + (guardada && guardada.verso > 1 ? ":" + guardada.verso : "");
  return '<div class="capa"><div class="capa-quadro"><p class="capa-titulo">Bíblia<br>Sagrada</p>' + ornRoseta() +
    '<p class="capa-sub">' + esc(idioma.versao) + "<br>" + esc(idioma.ano) + "</p></div>" +
    '<button class="capa-abrir" type="button" data-abrir-livro>' + (estado.ultimo ? "Continuar em " : "Abrir em ") + esc(onde) + "</button></div>";
}

function paginaHtml(i) {
  var p = livroUI.paginas[i];
  if (!p) return "";
  return { texto: paginaDeTexto, obra: paginaDeObra, abertura: paginaDeAbertura, anotacoes: paginaDeAnotacoes, fim: paginaDeFim }[p.tipo](p);
}

/* -------------------------------------------------------------- medir e paginar */

function medirMesa() {
  var mesa = $("mesa");
  var estilo = getComputedStyle(mesa);
  var largura = mesa.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  var altura = Math.max(PAGINA.minAltura,
    Math.min(PAGINA.maxAltura, mesa.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom)));
  livroUI.duplo = window.innerWidth >= LARGURA_DUPLA;
  var pagina = livroUI.duplo
    ? Math.min(largura / 2, Math.max(altura * PAGINA.proporcao, LARGURA_DUPLA * 0.44))
    : Math.min(largura, PAGINA.maxLargura);
  var el = $("livro");
  el.classList.toggle("duplo", livroUI.duplo);
  el.style.setProperty("--pag-l", Math.floor(pagina) + "px");
  el.style.setProperty("--pag-a", Math.floor(altura) + "px");
  return Math.floor(pagina) + "x" + Math.floor(altura) + (livroUI.duplo ? "d" : "s");
}

function montarCapitulo() {
  livroUI.medida = medirMesa();
  livroUI.blocos = blocosDoCapitulo();
  var regua = document.createElement("div");
  regua.className = "lado lado-dir regua";
  regua.setAttribute("aria-hidden", "true");
  $("livro").appendChild(regua);
  var por = function (lista, indice) {
    regua.innerHTML = paginaDeTexto({ trechos: lista, primeira: indice === 0 });
    return regua.querySelector(".corpo");
  };
  var trechos = paginar(livroUI.blocos, function (lista, indice) {
    var corpo = por(lista, indice);
    return corpo.scrollHeight <= corpo.clientHeight;
  }, function (lista, indice) {
    return recuarAteLinhaCheia(lista, function (outra) { return por(outra, indice).lastElementChild.querySelector(".verso-t").offsetHeight; });
  });
  regua.remove();

  livroUI.versos = trechos;
  livroUI.paginas = juntarPaginas(trechos, obrasDoCapitulo(livroAtual().c, posicao.capitulo), livroUI.duplo);
}

/* Quando a nota de uma palavra não cabe, o corte cai no meio da linha. Recua até a última linha cheia. */
function recuarAteLinhaCheia(lista, alturaDoUltimo) {
  var ultimo = lista[lista.length - 1];
  var altura = function (ate) {
    return alturaDoUltimo(lista.slice(0, -1).concat([{ bloco: ultimo.bloco, de: ultimo.de, ate: ate }]));
  };
  var cheia = altura(ultimo.ate);
  if (altura(ultimo.ate + 1) > cheia) return ultimo.ate;
  for (var ate = ultimo.ate - 1; ate > ultimo.de; ate -= 1) {
    if (altura(ate) < cheia) return ate;
  }
  return ultimo.ate; // só há uma linha
}

function indiceDoVerso(verso) {
  return folhaDaPagina(livroUI.paginas.findIndex(function (p) { return p.tipo === "texto"; }) + paginaDoVerso(livroUI.versos, verso));
}

/* No livro aberto, o índice é sempre o da página da esquerda. */
function folhaDaPagina(i) {
  return livroUI.duplo ? i - (i % 2) : i;
}

/* Onde retomar a leitura. Quem ainda não saiu do versículo 1 começa do começo, com a obra se houver. */
function indiceGuardado() {
  var verso = versoGuardado();
  return verso > 1 ? indiceDoVerso(verso) : 0;
}

/* ------------------------------------------------------------------- pintar */

/* Conteúdo das duas faces abertas em `indice`. No celular só existe a da direita. */
function faces(indice) {
  return livroUI.duplo
    ? { esq: paginaHtml(indice), dir: paginaHtml(indice + 1) }
    : { esq: "", dir: paginaHtml(indice) };
}

function ladoHtml(lado, miolo) {
  return '<div class="lado lado-' + lado + '">' + miolo + "</div>";
}

function pintarLivro() {
  var el = $("livro");
  el.classList.toggle("fechado", !livroUI.aberto);
  if (livroUI.aberto) {
    var f = faces(livroUI.indice);
    el.innerHTML = (livroUI.duplo ? ladoHtml("esq", f.esq) : "") + ladoHtml("dir", f.dir);
  } else {
    el.innerHTML = ladoHtml("dir", capaHtml());
  }
  pintarAnotacoesDoLivro();
  pintarControles();
}

function pintarControles() {
  var passo = livroUI.duplo ? 2 : 1;
  var total = Math.ceil(livroUI.paginas.length / passo);
  $("leituraRef").textContent = livroUI.aberto ? refAtual() : "Bíblia Sagrada, livro fechado";
  $("mesa").classList.toggle("mesa-fechada", !livroUI.aberto);
  $("btnAntes").disabled = livroUI.indice === 0 && !vizinho(-1);
  $("btnDepois").disabled = livroUI.indice + passo >= livroUI.paginas.length && !vizinho(1);
  $("onde").innerHTML = "<b>" + esc(refAtual()) + "</b> <span>" + (livroUI.duplo ? "folha " : "página ") +
    (livroUI.indice / passo + 1) + " de " + total + "</span>";
}

function versosAbertos() {
  var passo = livroUI.duplo ? 2 : 1;
  var todos = [];
  livroUI.paginas.slice(livroUI.indice, livroUI.indice + passo).forEach(function (p) {
    (p.trechos || []).forEach(function (t) { todos.push({ verso: t.bloco + 1, comeca: t.de === 0 }); });
  });
  return todos;
}

/* Guarda onde a leitura está e conta ao leitor de tela o que apareceu. */
function registrarLeitura() {
  var versos = versosAbertos();
  var comecam = versos.filter(function (v) { return v.comeca; });
  var ultimo = (comecam.length ? comecam : versos).slice(-1)[0];
  var fala = $("onde").textContent;
  if (ultimo) {
    fala += ", versículos " + versos[0].verso + " a " + versos[versos.length - 1].verso;
    alterarRolagem(function (r) {
      return guardarRolagem(r, livroAtual().c, posicao.capitulo, ultimo.verso, capituloAtual().length);
    });
  }
  livroUI.paginas.slice(livroUI.indice, livroUI.indice + (livroUI.duplo ? 2 : 1)).forEach(function (p) {
    if (p.tipo === "obra") fala += ", obra: " + obrasDoCapitulo(livroAtual().c, posicao.capitulo)[p.lugar].titulo;
  });
  $("falaPagina").textContent = fala;
}

/* -------------------------------------------------------- anotações sobre a página */

function rotuloDoVerso(n, notas, anotacao, marcado, cor) {
  return "Versículo " + n + (notas ? ", " + notas + (notas > 1 ? " notas" : " nota") : "") +
    (anotacao ? ", com anotação sua" : "") + (marcado ? ", marcado" : "") + (cor ? ", pintado de " + cor : "") + ". Abrir";
}

/* Cores, marcas na calha, anotações na margem externa, página pautada e o "lido" do fim. Não muda a paginação. */
function pintarAnotacoesDoLivro() {
  var livro = livroAtual().c;
  document.querySelectorAll("#livro .verso").forEach(function (el) {
    pintarCor(el, corDoVerso(estado, livro, posicao.capitulo, Number(el.getAttribute("data-verso"))));
  });
  pintarLidoNoFim();
  document.querySelectorAll("#livro .pagina-texto").forEach(function (pagina) {
    var margem = pagina.querySelector(".margem");
    var corpo = pagina.querySelector(".corpo");
    margem.innerHTML = "";
    var fundo = 0;
    pagina.querySelectorAll(".verso-n").forEach(function (b) {
      var n = Number(b.getAttribute("data-abrir-verso"));
      var anotacao = notaDoVerso(estado, livro, posicao.capitulo, n);
      var marcado = ehMarcador(estado, livro, posicao.capitulo, n);
      b.classList.toggle("anotado", !!anotacao);
      b.classList.toggle("marcado", marcado);
      b.setAttribute("aria-label", rotuloDoVerso(n, notasDoVerso(livro, posicao.capitulo, n).length, anotacao, marcado,
        corDoVerso(estado, livro, posicao.capitulo, n)));
      if (anotacao && livroUI.duplo) fundo = porNaMargem(margem, corpo, b, n, anotacao, fundo);
    });
  });
  document.querySelectorAll("#livro [data-pauta]").forEach(function (pauta) {
    var itens = capituloAtual().map(function (_, i) { return { n: i + 1, texto: notaDoVerso(estado, livro, posicao.capitulo, i + 1) }; })
      .filter(function (x) { return x.texto; });
    pauta.innerHTML = itens.length
      ? itens.map(function (x) { return "<p><b>" + x.n + "</b> " + esc(x.texto) + "</p>"; }).join("")
      : "<p>Nenhuma ainda neste capítulo. Abra o número de um versículo para escrever.</p>";
  });
}

function pintarCor(el, cor) {
  if (cor) el.setAttribute("data-cor", cor);
  else el.removeAttribute("data-cor");
}

/* Põe a anotação ao lado do versículo, sem subir em cima da anterior. Devolve onde ela termina. */
function porNaMargem(margem, corpo, botao, n, texto, fundo) {
  var espaco = 10;
  var linhasMinimas = 44;
  var topo = Math.max(botao.parentElement.offsetTop - margem.offsetTop, fundo);
  var resta = corpo.offsetTop + corpo.offsetHeight - margem.offsetTop - topo;
  if (resta < linhasMinimas) return fundo; // sem lugar: a pena na calha já avisa
  var el = document.createElement("button");
  el.type = "button";
  el.className = "anotacao-margem";
  el.setAttribute("data-abrir-verso", n);
  el.innerHTML = "<b>" + n + "</b> " + esc(texto);
  el.style.top = topo + "px";
  el.style.maxHeight = resta + "px";
  margem.appendChild(el);
  return topo + el.offsetHeight + espaco;
}

/* ------------------------------------------------------------------- virar */

function terminarVirada() {
  if (livroUI.virada) livroUI.virada();
}

/* Gira uma folha por cima do livro. `base` é o que fica embaixo; `frente` e `verso`, as faces dela. */
function girarFolha(op, aoFim) {
  var el = $("livro");
  if (semMovimento()) { aoFim(); return; }
  var longe = livroUI.duplo ? -180 : -112;
  el.classList.remove("fechado");
  el.innerHTML = (livroUI.duplo ? ladoHtml("esq", op.esq) : "") + ladoHtml("dir", op.dir) +
    '<div class="folha" aria-hidden="true" inert><div class="face face-frente">' + ladoHtml("dir", op.frente) +
    '</div><div class="face face-verso">' + ladoHtml("esq", op.verso) + "</div></div>";
  if (livroUI.duplo) {
    el.querySelectorAll(":scope > .lado").forEach(function (l) { l.classList.toggle("vazio", !l.innerHTML); });
  }
  pintarAnotacoesDoLivro();
  var quadros = [{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + longe + "deg)" }];
  if (op.sentido < 0) quadros.reverse();
  var tempo = { duration: op.duracao, easing: "cubic-bezier(.35,.05,.25,1)", fill: "forwards" };
  var animacoes = [el.querySelector(".folha").animate(quadros, tempo)];
  if (op.capa && livroUI.duplo) {
    // fechado, o livro fica no centro da mesa; aberto, a lombada é que fica
    var desloca = [{ transform: "translateX(-25%)" }, { transform: "none" }];
    if (op.sentido < 0) desloca.reverse();
    animacoes.push(el.animate(desloca, tempo));
  }
  livroUI.virada = function () {
    livroUI.virada = null;
    animacoes.forEach(function (a) { a.onfinish = null; a.cancel(); });
    aoFim();
  };
  animacoes[0].onfinish = livroUI.virada;
}

function vizinho(sentido) {
  var l = posicao.livro;
  var c = posicao.capitulo + sentido;
  if (c < 1) {
    l -= 1;
    if (l < 0) return null;
    c = BIBLIA.livros[l].caps.length;
  } else if (c > BIBLIA.livros[l].caps.length) {
    l += 1;
    c = 1;
    if (l >= BIBLIA.livros.length) return null;
  }
  return { livro: l, capitulo: c };
}

function virar(sentido) {
  terminarVirada();
  desistirDoTexto();
  if (!livroUI.aberto) {
    if (sentido > 0) abrirLivro();
    return;
  }
  var passo = livroUI.duplo ? 2 : 1;
  var destino = livroUI.indice + sentido * passo;
  if (destino >= 0 && destino < livroUI.paginas.length) {
    var antes = faces(livroUI.indice);
    livroUI.indice = destino;
    animarTroca(antes, sentido);
    return;
  }
  var v = vizinho(sentido);
  if (!v) return;
  comTexto(v.livro, function () {
    var daqui = faces(livroUI.indice);
    trocarCapitulo(v.livro, v.capitulo);
    livroUI.indice = sentido > 0 ? 0 : Math.floor((livroUI.paginas.length - 1) / passo) * passo;
    animarTroca(daqui, sentido);
  });
}

function animarTroca(antes, sentido) {
  var depois = faces(livroUI.indice);
  fecharNota();
  pintarControles();
  registrarLeitura();
  girarFolha(sentido > 0
    ? { esq: antes.esq, dir: depois.dir, frente: antes.dir, verso: depois.esq, sentido: 1, duracao: DURACAO_VIRADA }
    : { esq: depois.esq, dir: antes.dir, frente: depois.dir, verso: antes.esq, sentido: -1, duracao: DURACAO_VIRADA },
  pintarLivro);
}

function trocarCapitulo(livro, capitulo) {
  posicao.livro = livro;
  posicao.capitulo = capitulo;
  montarCapitulo();
  alterarEstudo(function (e) { e.ultimo = { livro: livro, capitulo: capitulo }; });
}

/* Abre num versículo qualquer, vindo do índice, do plano ou de uma anotação. */
function irPara(livro, capitulo, verso) {
  comTexto(livro, function () {
    terminarVirada();
    livroUI.aberto = true;
    mostrarVista("leitura");
    trocarCapitulo(livro, capitulo);
    livroUI.indice = verso ? indiceDoVerso(verso) : 0;
    pintarLivro();
    registrarLeitura();
    if (verso) realcarVerso(verso);
  });
}

function realcarVerso(verso) {
  document.querySelectorAll('#livro .verso[data-verso="' + verso + '"]').forEach(function (v) { v.classList.add("verso-alvo"); });
}

function versoGuardado() {
  var g = rolagemDoCapitulo(rolagem, livroAtual().c, posicao.capitulo);
  return g ? g.verso : 1;
}

function abrirLivro() {
  terminarVirada();
  if (livroUI.aberto) return;
  var capa = capaHtml();
  livroUI.aberto = true;
  livroUI.indice = indiceGuardado();
  alterarEstudo(function (e) { e.ultimo = { livro: posicao.livro, capitulo: posicao.capitulo }; });
  var f = faces(livroUI.indice);
  pintarControles();
  registrarLeitura();
  girarFolha({ esq: "", dir: f.dir, frente: capa, verso: f.esq || '<div class="contracapa"></div>', sentido: 1, duracao: DURACAO_CAPA, capa: true },
    function () { pintarLivro(); $("leituraRef").focus({ preventScroll: true }); });
}

function fecharLivro() {
  terminarVirada();
  if (!livroUI.aberto) return;
  var f = faces(livroUI.indice);
  livroUI.aberto = false;
  fecharNota();
  pintarControles();
  girarFolha({ esq: "", dir: f.dir, frente: capaHtml(), verso: f.esq || '<div class="contracapa"></div>', sentido: -1, duracao: DURACAO_CAPA, capa: true }, pintarLivro);
}

/* Mudou o tamanho da janela ou a letra carregou: pagina de novo e fica no mesmo versículo, ou na mesma obra. */
function repaginar(forcar) {
  if ($("mesa").clientWidth === 0) return; // o livro está atrás de outra seção
  if (!forcar && medirMesa() === livroUI.medida) return;
  terminarVirada();
  var primeiro = versosAbertos()[0];
  var aberta = livroUI.paginas[livroUI.indice];
  montarCapitulo();
  livroUI.indice = primeiro ? indiceDoVerso(primeiro.verso) : Math.max(0, folhaDaPagina(livroUI.paginas.findIndex(function (p) {
    return aberta && p.tipo === aberta.tipo && p.lugar === aberta.lugar;
  })));
  pintarLivro();
}

/* ------------------------------------------------------------------- comandos */

function ligarLivro() {
  $("btnAntes").addEventListener("click", function () { virar(-1); });
  $("btnDepois").addEventListener("click", function () { virar(1); });

  $("livro").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-abrir-verso], [data-abrir-livro], [data-proximo-capitulo], [data-alternar-lido]");
    if (!b) return;
    if (b.hasAttribute("data-abrir-livro")) mostrarVista("leitura");
    else if (b.hasAttribute("data-proximo-capitulo")) virar(1);
    else if (b.hasAttribute("data-alternar-lido")) { alternarLido(livroAtual().c, posicao.capitulo); pintarLidoNoFim(); }
    else abrirVerso(Number(b.getAttribute("data-abrir-verso")), b);
  });

  document.addEventListener("keydown", function (ev) {
    var passo = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[ev.key];
    if (!passo || vistaAtual !== "leitura" || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.target.closest("textarea, input, select, #painelNota")) return;
    ev.preventDefault();
    var dentro = $("livro").contains(document.activeElement);
    virar(passo);
    if (dentro) $("leituraRef").focus({ preventScroll: true });
  });

  var toque = null;
  var DESLIZE = 45;
  $("mesa").addEventListener("touchstart", function (ev) {
    toque = ev.touches.length === 1 ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null;
  }, { passive: true });
  $("mesa").addEventListener("touchend", function (ev) {
    if (!toque) return;
    var dx = ev.changedTouches[0].clientX - toque.x;
    var dy = ev.changedTouches[0].clientY - toque.y;
    toque = null;
    if (Math.abs(dx) < DESLIZE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (String(window.getSelection())) return; // estava selecionando texto
    virar(dx < 0 ? 1 : -1);
  }, { passive: true });

  var espera = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(espera);
    espera = window.setTimeout(repaginar, 120);
  });
}
