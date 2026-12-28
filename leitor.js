/* leitor.js — o que fica em volta do livro: seções, painel do versículo, contexto, aplicação,
   anotações, época, plano, índice e tema. Nada sai do navegador. */

var vistaAtual = "leitura";
var PAINEIS = ["leitura", "contexto", "aplicar", "anotacoes", "epoca", "plano", "como-usar", "indice"];
var VISTA_DO_HASH = { entender: "contexto", soldado: "como-usar", busca: "indice", referencia: "indice", topo: "capa" };

var LETRAS_DO_LIVRO = ['1em "EB Garamond"', '700 1em "EB Garamond"', 'italic 1em "EB Garamond"', '1em "Uncial Antiqua"'];

/* ------------------------------------------------------------------ tema */

function aplicarTema(tema) {
  var alvo = tema || lerTexto(CHAVE_TEMA) || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro");
  var outro = alvo === "escuro" ? "claro" : "escuro";
  document.documentElement.setAttribute("data-tema", alvo);
  $("btnTema").textContent = outro;
  $("btnTema").setAttribute("aria-label", "Mudar para tema " + outro);
  $("btnTema").setAttribute("aria-pressed", String(alvo === "escuro"));
}

/* ----------------------------------------------------------------- seções */

/* "capa" é o livro fechado; as outras têm um painel próprio. */
function mostrarVista(nome, opcoes) {
  opcoes = opcoes || {};
  var fechado = nome === "capa";
  vistaAtual = fechado ? "leitura" : nome;
  if (vistaAtual !== "leitura") terminarVirada();
  desistirDoTexto();
  fecharNota();
  document.querySelectorAll("[data-painel]").forEach(function (sec) {
    sec.hidden = sec.getAttribute("data-painel") !== vistaAtual;
  });
  document.querySelectorAll(".barra [data-vista]").forEach(function (b) {
    if (b.getAttribute("data-vista") === nome) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  document.documentElement.classList.toggle("no-livro", vistaAtual === "leitura");
  history.replaceState(null, "", "#" + nome);

  if (vistaAtual === "leitura") {
    repaginar();
    if (fechado) fecharLivro();
    else abrirLivro();
    return;
  }
  ({ contexto: pintarContexto, aplicar: pintarAplicacao, anotacoes: pintarAnotacoes, plano: pintarPlano, indice: pintarIndice }[nome] || function () {})();
  window.scrollTo(0, 0);
  if (opcoes.foco) {
    var titulo = document.querySelector('[data-painel="' + nome + '"] h2');
    titulo.setAttribute("tabindex", "-1");
    titulo.focus({ preventScroll: true });
  }
}

function vistaDoHash() {
  var h = location.hash.replace("#", "");
  h = VISTA_DO_HASH[h] || h;
  return PAINEIS.indexOf(h) === -1 ? "capa" : h;
}

/* --------------------------------------------------------- notas e fontes */

function fontesHtml(fontes) {
  return fontes.map(function (citacao) {
    var f = descreverFonte(citacao);
    return '<a href="' + esc(f.url) + '" rel="noopener" target="_blank">' + esc(f.completo) + "</a>";
  }).join("");
}

function notaHtml(n) {
  return '<article class="nota-inteira"><h3>' + (n.palavra ? "<i>" + esc(n.palavra) + "</i> " : "") +
    "<small>" + esc(NOTAS.tipos[n.tipo]) + "</small></h3><p>" + esc(n.texto) + "</p>" +
    (n.diverge ? '<p class="diverge"><b>Há divergência.</b> ' + esc(n.diverge) + "</p>" : "") +
    (n.ref ? '<button class="btn" type="button" data-ir="' + esc(n.ref) + '">Abrir ' + esc(n.ref) + "</button>" : "") +
    '<p class="fontes"><b>Fonte</b> ' + fontesHtml(n.fontes) + "</p></article>";
}

function epocaHtml(item) {
  return '<article class="item-epoca"><h3>' + esc(item.titulo) + "</h3>" +
    (item.citacao
      ? '<blockquote><p lang="' + item.citacao.lingua + '">' + esc(item.citacao.original) + "</p><p>" + esc(item.citacao.traducao) +
        " <small>(" + esc(item.citacao.tradutor) + ")</small></p></blockquote>"
      : "") +
    "<p>" + esc(item.texto) + "</p>" + (item.aviso ? '<p class="diverge">' + esc(item.aviso) + "</p>" : "") +
    '<p class="fontes"><b>Fonte</b> ' + fontesHtml(item.fontes) + "</p></article>";
}

/* ---------------------------------------------------- painel do versículo */

var versoAberto = null;

function abrirVerso(n, gatilho) {
  var livro = livroAtual().c;
  var notas = notasDoVerso(livro, posicao.capitulo, n);
  var painel = $("painelNota");
  versoAberto = n;
  $("painelNotaTitulo").textContent = refAtual() + ":" + n;
  var pintar = '<div class="cores" role="group" aria-label="Cor do versículo">' + CORES.map(function (cor) {
    return '<button type="button" class="amostra" data-cor="' + cor + '" aria-label="' + cor + '" title="' + cor + '"></button>';
  }).join("") + '<button class="btn" type="button" id="btnTirarCor">Tirar a cor</button></div>';
  var anotar = '<label class="campo"><span>Sua anotação</span><textarea id="campoAnotacao" rows="4">' +
    esc(notaDoVerso(estado, livro, posicao.capitulo, n)) + "</textarea></label>" +
    '<div class="painel-linha"><button class="btn" type="button" id="btnMarcar"></button><span class="aviso" id="avisoAnotacao" role="status"></span></div>';
  var explicar = notas.length ? '<div class="painel-notas">' + notas.map(notaHtml).join("") + "</div>" : "";
  var veioDaNota = !!gatilho && gatilho.classList.contains("nota-rodape");
  $("painelNotaCorpo").innerHTML = '<p class="painel-verso" lang="' + idioma.lingua + '"><span class="tinta">' + esc(capituloAtual()[n - 1]) + "</span></p>" +
    (idioma.pasta ? '<p class="painel-idioma">' + esc(idioma.versao) + ". As notas são em português, sobre a Tradução Brasileira.</p>" : "") +
    (veioDaNota ? explicar + pintar + anotar : pintar + anotar + explicar);
  pintarMarcar();
  pintarCorNoPainel();
  // abre do lado oposto, para não cobrir o versículo que está sendo anotado
  painel.classList.toggle("painel-esq", !!(gatilho && gatilho.closest(".lado-dir")) && livroUI.duplo);
  painel.hidden = false;
  $("painelNotaCorpo").scrollTop = 0;
  if (gatilho && gatilho.classList.contains("anotacao-margem")) $("campoAnotacao").focus();
  else $("painelNotaTitulo").focus({ preventScroll: true });
  document.querySelectorAll("#livro .verso-alvo").forEach(function (v) { v.classList.remove("verso-alvo"); });
  realcarVerso(n);
}

function pintarMarcar() {
  var marcado = ehMarcador(estado, livroAtual().c, posicao.capitulo, versoAberto);
  $("btnMarcar").textContent = marcado ? "Tirar a fita" : "Marcar com a fita";
  $("btnMarcar").setAttribute("aria-pressed", String(marcado));
}

function pintarCorNoPainel() {
  var atual = corDoVerso(estado, livroAtual().c, posicao.capitulo, versoAberto);
  document.querySelectorAll("#painelNota .amostra").forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.getAttribute("data-cor") === atual));
  });
  pintarCor(document.querySelector("#painelNota .painel-verso"), atual);
  $("btnTirarCor").disabled = !atual;
}

function fecharNota() {
  var painel = $("painelNota");
  if (painel.hidden) return;
  var tinhaFoco = painel.contains(document.activeElement);
  painel.hidden = true;
  document.querySelectorAll("#livro .verso-alvo").forEach(function (v) { v.classList.remove("verso-alvo"); });
  var volta = document.querySelector('#livro .verso-n[data-abrir-verso="' + versoAberto + '"]');
  if (tinhaFoco && volta) volta.focus({ preventScroll: true });
  versoAberto = null;
}

function ligarPainel() {
  $("btnFecharNota").addEventListener("click", fecharNota);
  $("painelNota").addEventListener("input", function (ev) {
    if (ev.target.id !== "campoAnotacao") return;
    var salvou = alterarEstudo(function (e) { definirNota(e, livroAtual().c, posicao.capitulo, versoAberto, ev.target.value); });
    $("avisoAnotacao").textContent = salvou ? "Salvo neste navegador." : "Não foi salvo.";
    pintarAnotacoesDoLivro();
  });
  $("painelNota").addEventListener("click", function (ev) {
    if (!ev.target.closest("#btnMarcar")) return;
    alterarEstudo(function (e) {
      var tirar = ehMarcador(e, livroAtual().c, posicao.capitulo, versoAberto);
      definirMarcador(e, livroAtual().c, posicao.capitulo, tirar ? null : versoAberto);
    });
    pintarMarcar();
    pintarAnotacoesDoLivro();
  });
  $("painelNota").addEventListener("click", function (ev) {
    var b = ev.target.closest(".amostra, #btnTirarCor");
    if (!b) return;
    alterarEstudo(function (e) { definirCor(e, livroAtual().c, posicao.capitulo, versoAberto, b.getAttribute("data-cor")); });
    pintarCorNoPainel();
    pintarAnotacoesDoLivro();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") fecharNota();
  });
  document.addEventListener("pointerdown", function (ev) {
    if (!ev.target.closest("#painelNota, [data-abrir-verso]")) fecharNota();
  });
}

/* ----------------------------------------------------- entender e aplicar */

function pintarContexto() {
  var livro = livroAtual().c;
  var ctx = contextoDoCapitulo(livro, posicao.capitulo);
  $("contexto-titulo").textContent = "Entender " + refAtual();
  $("blocoContexto").innerHTML = ctx
    ? '<dl class="ctx"><div><dt>Quem escreveu e quando</dt><dd>' + esc(ctx.escrito) + "</dd></div>" +
      "<div><dt>Para quem</dt><dd>" + esc(ctx.para) + "</dd></div>" +
      "<div><dt>O que está acontecendo</dt><dd>" + esc(ctx.acontecendo) + "</dd></div>" +
      "<div><dt>O que observar na leitura</dt><dd>" + esc(ctx.ler) + "</dd></div></dl>" +
      '<p class="fontes"><b>Fonte</b> ' + fontesHtml(ctx.fontes) + "</p>"
    : "<p>O contexto deste capítulo ainda não foi escrito. O site não preenche com texto genérico. Capítulos com contexto: " +
      capitulosComContexto() + ".</p>";
  var comNota = versosComNota(livro, posicao.capitulo);
  $("blocoNotasCapitulo").innerHTML = comNota.length
    ? "<h3>Notas do capítulo</h3>" + comNota.map(function (x) {
      return '<details class="dobra"><summary>Versículo ' + x.verso + ": " + esc(x.notas.map(function (n) {
        return n.palavra || NOTAS.tipos[n.tipo];
      }).join(", ")) + "</summary>" + x.notas.map(notaHtml).join("") + "</details>";
    }).join("")
    : "";
  var epoca = epocaDoCapitulo(livro, posicao.capitulo);
  $("blocoEpocaCapitulo").innerHTML = epoca.length
    ? "<h3>Na época dos templários</h3>" + epoca.map(epocaHtml).join("") : "";
}

function pintarAplicacao() {
  var salvo = aplicacaoDoCapitulo(estado, livroAtual().c, posicao.capitulo);
  $("aplicar-titulo").textContent = "Aplicar " + refAtual();
  $("avisoAplicacao").textContent = "";
  $("blocoAplicacao").innerHTML = PERGUNTAS_APLICACAO.map(function (p) {
    return '<label class="campo"><span>' + esc(p.rotulo) + '</span><textarea rows="3" data-aplicar="' + p.campo + '">' +
      esc(salvo[p.campo]) + "</textarea><small>" + esc(p.dica) + "</small></label>";
  }).join("");
}

function ligarAplicacao() {
  $("blocoAplicacao").addEventListener("input", function (ev) {
    var campo = ev.target.getAttribute("data-aplicar");
    var salvou = alterarEstudo(function (e) { definirAplicacao(e, livroAtual().c, posicao.capitulo, campo, ev.target.value); });
    $("avisoAplicacao").textContent = salvou ? "Salvo neste navegador." : "Não foi salvo.";
  });
}

/* -------------------------------------------------------------- anotações */

function pintarAnotacoes() {
  var capitulos = anotacoesPorCapitulo(BIBLIA, estado);
  $("blocoAnotacoes").innerHTML = capitulos.length
    ? capitulos.map(function (c) {
      var ref = c.livro.n + " " + c.capitulo;
      return "<section><h3>" + esc(ref) + "</h3>" + c.versos.map(function (v) {
        return '<article class="anotacao"><p class="painel-verso"' + (v.cor ? ' data-cor="' + v.cor + '"' : "") + "><b>" + v.n +
          '</b> <span class="tinta">' + esc(v.texto) + "</span></p>" + (v.nota ? '<p class="a-mao">' + esc(v.nota) + "</p>" : "") + '<button class="btn" type="button" data-ir="' + esc(ref + ":" + v.n) + '">Abrir ' +
          esc(ref + ":" + v.n) + "</button></article>";
      }).join("") + (c.aplicacao ? PERGUNTAS_APLICACAO.map(function (p) {
        return c.aplicacao[p.campo] ? '<p><b>' + esc(p.rotulo) + '</b> <span class="a-mao">' + esc(c.aplicacao[p.campo]) + "</span></p>" : "";
      }).join("") : "") + "</section>";
    }).join("")
    : "<p>Nenhuma ainda. No livro, abra o número de um versículo para escrever ou pintar.</p>";
}

function baixar(nome, texto, tipo) {
  var url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  var a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function importarTexto(texto) {
  var copia = lerCopia(texto);
  if (!copia.ok) {
    $("avisoCopia").textContent = copia.motivo;
    return;
  }
  var resumo;
  var salvou = alterarEstudo(function (e) {
    var r = juntarEstudo(e, copia.estudo);
    resumo = r.resumo;
    Object.assign(e, r.estudo);
  });
  alterarRolagem(function (r) { return juntarRolagem(r, copia.rolagem); });
  $("avisoCopia").textContent = salvou
    ? "Cópia juntada. Anotações: " + resumo.novas + " novas, " + resumo.juntadas + " somadas às suas, " + resumo.iguais +
      " já estavam aqui. Capítulos lidos: " + resumo.lidos + " novos. Cores: " + resumo.cores + " novas. Nada foi apagado."
    : "A cópia foi lida, mas não coube neste navegador.";
  pintarAnotacoes();
}

function ligarCopia() {
  var dia = function () { return new Date().toISOString().slice(0, 10); };
  $("btnExportar").addEventListener("click", function () {
    baixar("biblia-anotacoes-" + dia() + ".json", JSON.stringify(exportarEstudo(estado, rolagem), null, 1), "application/json");
    $("avisoCopia").textContent = "Cópia baixada. Guarde o arquivo: é ele que você importa em outro navegador.";
  });
  $("btnMarkdown").addEventListener("click", function () {
    baixar("biblia-anotacoes-" + dia() + ".md", estudoEmMarkdown(BIBLIA, estado), "text/markdown");
    $("avisoCopia").textContent = "Texto baixado, para ler ou imprimir. Para importar de volta, use a cópia.";
  });
  $("btnImportar").addEventListener("click", function () { $("arquivoCopia").click(); });
  $("arquivoCopia").addEventListener("change", function (ev) {
    var arquivo = ev.target.files[0];
    if (!arquivo) return;
    arquivo.text().then(importarTexto, function () { $("avisoCopia").textContent = "Não consegui abrir esse arquivo."; });
    ev.target.value = "";
  });
}

/* ----------------------------------------------------------------- índice */

function pintarFicha() {
  var capitulos = BIBLIA.livros.reduce(function (n, l) { return n + l.caps.length; }, 0);
  var versos = BIBLIA.livros.reduce(function (n, l) {
    return n + l.caps.reduce(function (m, c) { return m + c.length; }, 0);
  }, 0);
  $("fLivros").textContent = BIBLIA.livros.length;
  $("fCapitulos").textContent = capitulos.toLocaleString("pt-BR");
  $("fVersiculos").textContent = versos.toLocaleString("pt-BR");
  $("fContextos").textContent = capitulosComContexto();
  $("fNotas").textContent = totalNotas();
  $("fObras").textContent = capitulosComObra();
}

function capitulosComNota() {
  var vistos = {};
  return Object.keys(NOTAS.versos).map(function (k) { return k.split(".").slice(0, 2).join("."); })
    .filter(function (k) { return vistos[k] ? false : (vistos[k] = true); })
    .map(function (k) {
      var p = k.split(".");
      var livro = BIBLIA.livros.find(function (l) { return l.c === p[0]; });
      return livro.n + " " + p[1];
    });
}

function pintarCapitulos(escolhido) {
  var livro = BIBLIA.livros[Number($("selLivro").value)];
  $("selCapitulo").innerHTML = livro.caps.map(function (_, i) { return "<option>" + (i + 1) + "</option>"; }).join("");
  $("selCapitulo").value = String(escolhido || 1);
}

function pintarIndice() {
  $("selLivro").value = String(posicao.livro);
  pintarCapitulos(posicao.capitulo);
  pintarLidos();
}

/* Abre "Jo 3:16"; devolve o resultado para quem quiser mostrar o motivo. */
function abrirReferencia(texto) {
  var r = resolverReferencia(BIBLIA, texto);
  if (r.ok) {
    var indice = BIBLIA.livros.findIndex(function (l) { return l.c === r.livro.code; });
    irPara(indice, r.capitulo, r.de > 1 ? r.de : null);
  }
  return r;
}

function ligarIndice() {
  $("selLivro").innerHTML = BIBLIA.livros.map(function (l, i) { return '<option value="' + i + '">' + esc(l.n) + "</option>"; }).join("");
  $("selLivro").addEventListener("change", function () { pintarCapitulos(); });
  $("capitulosComNota").innerHTML = capitulosComNota().map(function (ref) {
    return '<button class="btn" type="button" data-ir="' + esc(ref) + '">' + esc(ref) + "</button>";
  }).join("");
  $("formCapitulo").addEventListener("submit", function (ev) {
    ev.preventDefault();
    irPara(Number($("selLivro").value), Number($("selCapitulo").value));
  });
  $("formBusca").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var r = abrirReferencia($("campoRef").value);
    $("buscaAviso").textContent = r.ok ? "" : MOTIVO_REFERENCIA[r.motivo];
  });
}

/* ------------------------------------------------------------------ plano */

function pintarPlano() {
  $("planoLista").innerHTML = PLANO.map(function (d) {
    var feito = diaFeito(estado, d.dia);
    return '<li class="' + (feito ? "feito" : "") + '"><label><input type="checkbox" data-dia="' + d.dia + '"' + (feito ? " checked" : "") + " />" +
      "<span>Dia " + d.dia + "</span></label><span><b>" + esc(d.titulo) + "</b> · " + esc(d.refs.join(", ")) + "</span>" +
      '<button class="btn" type="button" data-ir="' + esc(d.refs[0]) + '" aria-label="Abrir ' + esc(d.refs[0]) + '">abrir</button></li>';
  }).join("");
  pintarProgresso();
}

function pintarProgresso() {
  var pct = progressoPct(estado, PLANO.length);
  $("progressoNum").textContent = proximoDia(estado) ? diasFeitos(estado) + "/" + PLANO.length + " · " + pct + "%" : "Plano concluído";
  $("progressoBarra").style.width = pct + "%";
}

function ligarPlano() {
  $("planoLista").addEventListener("change", function (ev) {
    alterarEstudo(function (e) { marcarDia(e, Number(ev.target.getAttribute("data-dia")), ev.target.checked); });
    ev.target.closest("li").classList.toggle("feito", ev.target.checked);
    pintarProgresso();
  });
  $("btnContinuar").addEventListener("click", function () {
    var dia = proximoDia(estado);
    if (!dia) return;
    var r = resolverReferencia(BIBLIA, dia.refs[0]);
    var indice = BIBLIA.livros.findIndex(function (l) { return l.c === r.livro.code; });
    var guardada = rolagemDoCapitulo(rolagem, r.livro.code, r.capitulo);
    irPara(indice, r.capitulo, guardada && guardada.verso > 1 ? guardada.verso : null);
  });
}

/* ----------------------------------------------------------------- partida */

function ligarNavegacao() {
  document.addEventListener("click", function (ev) {
    var ir = ev.target.closest("[data-ir]");
    if (ir) { abrirReferencia(ir.getAttribute("data-ir")); return; }
    var b = ev.target.closest("[data-vista]");
    if (!b) return;
    ev.preventDefault();
    mostrarVista(b.getAttribute("data-vista"), { foco: true });
  });
  window.addEventListener("hashchange", function () { mostrarVista(vistaDoHash()); });
  $("btnTema").addEventListener("click", function () {
    var novo = document.documentElement.getAttribute("data-tema") === "escuro" ? "claro" : "escuro";
    gravarTexto(CHAVE_TEMA, novo);
    aplicarTema(novo);
  });
  // outra aba mudou o estudo: esta passa a mostrar o mesmo
  window.addEventListener("storage", function (ev) {
    if (ev.key !== CHAVE_ESTUDO || !ev.newValue) return;
    estado = lerEstudo(lerJson(CHAVE_ESTUDO));
    pintarAnotacoesDoLivro();
    if (vistaAtual === "anotacoes") pintarAnotacoes();
    if (vistaAtual === "plano") pintarPlano();
    if (vistaAtual === "indice") pintarLidos();
  });
}

function iniciar() {
  aplicarTema();
  ligarNavegacao();
  ligarLivro();
  ligarPainel();
  ligarAplicacao();
  ligarCopia();
  ligarIndice();
  ligarIdioma();
  ligarLidos();
  ligarPlano();
  pintarFicha();
  $("blocoEpoca").innerHTML = EPOCA.itens.map(epocaHtml).join("");

  var ultimo = estado.ultimo;
  if (ultimo && BIBLIA.livros[ultimo.livro] && BIBLIA.livros[ultimo.livro].caps[ultimo.capitulo - 1]) {
    posicao = { livro: ultimo.livro, capitulo: ultimo.capitulo };
  }
  var salvo = acharIdioma(lerTexto(CHAVE_IDIOMA));
  carregarTexto(salvo, posicao.livro, function () { usarIdioma(salvo); abrirOndeParou(); }, abrirOndeParou);
}

function abrirOndeParou() {
  var vista = vistaDoHash();
  livroUI.aberto = vista === "leitura"; // recarregou no meio da leitura: já aparece aberto
  mostrarVista(vista);
  if (livroUI.aberto) livroUI.indice = indiceGuardado();
  if (vistaAtual === "leitura") pintarLivro();
  // a largura das letras muda quando a fonte do livro chega
  Promise.all(LETRAS_DO_LIVRO.map(function (f) { return document.fonts.load(f); })).then(function () { repaginar(true); });
}

iniciar();
