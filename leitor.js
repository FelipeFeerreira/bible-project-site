/* leitor.js — liga a página ao texto, ao contexto, às notas com fonte e ao estado de estudo.
   Nada sai do navegador: leitura, marcador, anotações, aplicação e progresso no localStorage.
   Modo de leitura: só o capítulo na tela. Entender, aplicar, plano e o guia ficam em abas. */

var CHAVE_LEITURA = CHAVE_ESTUDO; // mesma chave de plano.js
var estado = lerEstudo(carregarBruto());
var posicao = { livro: 42, capitulo: 1 }; // começa em João 1
var rolagem = lerRolagem(carregarRolagemBruto());
var vistaAtual = "leitura";

var VISTAS = ["leitura", "contexto", "aplicar", "plano", "como-usar", "busca"];

function carregarBruto() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_LEITURA) || "null");
  } catch (e) {
    return null;
  }
}

function carregarRolagemBruto() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_ROLAGEM) || "null");
  } catch (e) {
    return null;
  }
}

function salvarEstudo() {
  try {
    localStorage.setItem(CHAVE_LEITURA, JSON.stringify(estado));
  } catch (e) {
    /* modo privado: segue só na memória da aba */
  }
}

function salvarRolagem() {
  try {
    localStorage.setItem(CHAVE_ROLAGEM, JSON.stringify(rolagem));
  } catch (e) {
    /* idem */
  }
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function livroAtual() {
  return BIBLIA.livros[posicao.livro];
}

function capituloAtual() {
  return livroAtual().caps[posicao.capitulo - 1];
}

function refAtual() {
  return livroAtual().n + " " + posicao.capitulo;
}

/* ------------------------------------------------------------------ tema */
var CHAVE_TEMA = "templario.tema";

function temaGuardado() {
  try {
    return localStorage.getItem(CHAVE_TEMA);
  } catch (e) {
    return null;
  }
}

function aplicarTema(forcado) {
  var alvo = forcado || temaGuardado() ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro");
  document.documentElement.setAttribute("data-tema", alvo);
  var b = document.getElementById("btnTema");
  if (b) {
    b.textContent = alvo === "escuro" ? "claro" : "escuro";
    b.setAttribute("aria-pressed", alvo === "escuro" ? "true" : "false");
    b.setAttribute("aria-label", "Mudar para tema " + (alvo === "escuro" ? "claro" : "escuro"));
  }
  return alvo;
}

function ligarTema() {
  var b = document.getElementById("btnTema");
  if (!b) return;
  b.addEventListener("click", function () {
    var novo = document.documentElement.getAttribute("data-tema") === "escuro" ? "claro" : "escuro";
    try { localStorage.setItem(CHAVE_TEMA, novo); } catch (e) { /* idem */ }
    aplicarTema(novo);
  });
}

/* ----------------------------------------------------------------- vistas */
function focarTitulo(nome) {
  var sec = document.querySelector('[data-painel="' + nome + '"]');
  if (!sec) return;
  var alvo = sec.querySelector("h1, h2, input");
  if (!alvo) return;
  if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
}

function mostrarVista(nome, opcoes) {
  opcoes = opcoes || {};
  if (VISTAS.indexOf(nome) === -1) nome = "leitura";
  vistaAtual = nome;

  VISTAS.forEach(function (v) {
    var sec = document.querySelector('[data-painel="' + v + '"]');
    if (sec) sec.hidden = v !== nome;
  });

  document.querySelectorAll(".vistas [data-vista]").forEach(function (b) {
    if (b.getAttribute("data-vista") === nome) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });

  if (opcoes.hash !== false) {
    try { history.replaceState(null, "", "#" + nome); } catch (e) { /* file:// */ }
  }

  if (opcoes.foco) focarTitulo(nome);
  if (nome !== "leitura") window.scrollTo(0, 0);
  if (nome === "leitura") pintarProgressoLeitura();
}

function vistaDoHash() {
  var h = (location.hash || "").replace("#", "");
  var mapa = {
    leitura: "leitura", topo: "leitura", contexto: "contexto", entender: "contexto",
    aplicar: "aplicar", plano: "plano", "como-usar": "como-usar", soldado: "como-usar",
    busca: "busca", referencia: "busca",
  };
  return mapa[h] || "leitura";
}

/* --------------------------------------------------------------- ficha */
function pintarFicha() {
  var total = BIBLIA.livros.reduce(function (n, l) { return n + l.caps.length; }, 0);
  var versos = BIBLIA.livros.reduce(function (n, l) {
    return n + l.caps.reduce(function (m, c) { return m + c.length; }, 0);
  }, 0);
  document.getElementById("fLivros").textContent = BIBLIA.livros.length;
  document.getElementById("fCapitulos").textContent = total.toLocaleString("pt-BR");
  document.getElementById("fVersiculos").textContent = versos.toLocaleString("pt-BR");
  document.getElementById("fContextos").textContent = capitulosComContexto();
  var fnotas = document.getElementById("fNotas");
  if (fnotas) fnotas.textContent = totalNotasVerso();
}

/* --------------------------------------------------------------- leitura */
function pintarSeletores() {
  var selLivro = document.getElementById("selLivro");
  if (!selLivro) return;
  if (!selLivro.options.length) {
    selLivro.innerHTML = BIBLIA.livros
      .map(function (l, i) { return '<option value="' + i + '">' + esc(l.n) + "</option>"; })
      .join("");
    selLivro.addEventListener("change", function () {
      posicao.livro = Number(selLivro.value);
      posicao.capitulo = 1;
      pintarLeitura({ reiniciarRolagem: true });
    });
  }
  selLivro.value = String(posicao.livro);

  var selCap = document.getElementById("selCapitulo");
  var livro = livroAtual();
  if (selCap.dataset.livro !== livro.c) {
    selCap.innerHTML = livro.caps
      .map(function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + "</option>"; })
      .join("");
    selCap.dataset.livro = livro.c;
  }
  selCap.value = String(posicao.capitulo);
  selCap.onchange = function () {
    posicao.capitulo = Number(selCap.value);
    pintarLeitura({ reiniciarRolagem: true });
  };
}

function irPara(livroIndice, capitulo) {
  posicao.livro = livroIndice;
  posicao.capitulo = capitulo;
  mostrarVista("leitura", { hash: false });
  pintarTudo();
  window.scrollTo(0, 0);
}

function rolarAteVerso(verso) {
  var alvo = document.getElementById("v" + verso);
  if (!alvo) return;
  alvo.scrollIntoView({ behavior: "smooth", block: "center" });
  alvo.classList.add("verso-alvo");
  window.setTimeout(function () { alvo.classList.remove("verso-alvo"); }, 1600);
}

function pintarLeitura(opcoes) {
  opcoes = opcoes || {};
  var livro = livroAtual();
  var versos = capituloAtual();
  document.getElementById("leituraRef").textContent = livro.n + " " + posicao.capitulo;

  var html = versos.map(function (t, i) {
    var n = i + 1;
    var marcado = ehMarcador(estado, livro.c, posicao.capitulo, n);
    var nota = notaDoVerso(estado, livro.c, posicao.capitulo, n);
    var notasFonte = notasDoVerso(livro.c, posicao.capitulo, n);
    var numero = notasFonte.length
      ? '<button class="verso-n tem-nota" type="button" data-nota-verso="' + n + '" ' +
        'aria-label="Versículo ' + n + ": " + notasFonte.length +
        (notasFonte.length > 1 ? " notas com fonte" : " nota com fonte") + '" aria-expanded="false">' +
        n + '<sup class="marca-nota" aria-hidden="true">' + notasFonte.length + "</sup></button>"
      : '<span class="verso-n">' + n + "</span>";

    return (
      '<li class="verso" id="v' + n + '" data-verso="' + n + '">' +
        numero +
        '<div class="verso-corpo">' +
          '<p class="verso-t">' + esc(t) + "</p>" +
          '<div class="verso-acoes">' +
            '<button class="acao" type="button" data-marcar="' + n + '" aria-pressed="' + (marcado ? "true" : "false") + '">' +
              (marcado ? "marcado" : "marcar") + "</button>" +
            '<button class="acao" type="button" data-nota="' + n + '" aria-expanded="false">' +
              (nota ? "anotação ✓" : "anotar") + "</button>" +
          "</div>" +
          '<div class="nota" id="nota' + n + '" hidden>' +
            '<label class="campo"><span class="campo-rotulo">Sua anotação no versículo ' + n + "</span>" +
            '<textarea rows="2" maxlength="600" data-campo-nota="' + n + '">' + esc(nota) + "</textarea></label>" +
            '<div class="nota-acoes">' +
              '<button class="btn btn-linha" type="button" data-salvar-nota="' + n + '">Salvar anotação</button>' +
              '<span class="aviso" id="avisoNota' + n + '"></span>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</li>"
    );
  }).join("");

  estado.ultimo = { livro: posicao.livro, capitulo: posicao.capitulo };
  salvarEstudo();

  document.getElementById("versos").innerHTML = html;
  ligarAcoesDosVersos();
  pintarSeletores();
  pintarNavegacao();
  pintarContexto();
  pintarAplicacao();
  pintarNotasDoCapitulo();
  pintarRetomar(opcoes.reiniciarRolagem);
  pintarProgressoLeitura();
}

function ligarAcoesDosVersos() {
  var livro = livroAtual();
  document.querySelectorAll("[data-marcar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = Number(b.getAttribute("data-marcar"));
      if (ehMarcador(estado, livro.c, posicao.capitulo, n)) definirMarcador(estado, null);
      else definirMarcador(estado, livro.c, posicao.capitulo, n);
      salvarEstudo();
      pintarLeitura();
    });
  });

  document.querySelectorAll("[data-nota]").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = b.getAttribute("data-nota");
      var caixa = document.getElementById("nota" + n);
      var aberta = caixa.hidden;
      caixa.hidden = !aberta;
      b.setAttribute("aria-expanded", aberta ? "true" : "false");
      if (aberta) {
        var campo = caixa.querySelector("textarea");
        if (campo) campo.focus();
      }
    });
  });

  document.querySelectorAll("[data-salvar-nota]").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = Number(b.getAttribute("data-salvar-nota"));
      var campo = document.querySelector('[data-campo-nota="' + n + '"]');
      definirNota(estado, livro.c, posicao.capitulo, n, campo ? campo.value : "");
      salvarEstudo();
      var aviso = document.getElementById("avisoNota" + n);
      if (aviso) aviso.textContent = "Anotação salva neste navegador.";
      b.textContent = "Salvar anotação";
      pintarLeitura();
    });
  });

  document.querySelectorAll("[data-nota-verso]").forEach(function (b) {
    b.addEventListener("click", function () {
      abrirNota(Number(b.getAttribute("data-nota-verso")), b);
    });
  });
}

function pintarNavegacao() {
  var livro = livroAtual();
  var anterior = document.getElementById("btnAnterior");
  var proximo = document.getElementById("btnProximo");
  anterior.disabled = posicao.capitulo === 1 && posicao.livro === 0;
  proximo.disabled = posicao.capitulo === livro.caps.length && posicao.livro === BIBLIA.livros.length - 1;

  anterior.onclick = function () {
    if (posicao.capitulo > 1) {
      posicao.capitulo -= 1;
    } else if (posicao.livro > 0) {
      posicao.livro -= 1;
      posicao.capitulo = livroAtual().caps.length;
    }
    pintarLeitura({ reiniciarRolagem: true });
    window.scrollTo(0, 0);
  };
  proximo.onclick = function () {
    if (posicao.capitulo < livroAtual().caps.length) {
      posicao.capitulo += 1;
    } else if (posicao.livro < BIBLIA.livros.length - 1) {
      posicao.livro += 1;
      posicao.capitulo = 1;
    }
    pintarLeitura({ reiniciarRolagem: true });
    window.scrollTo(0, 0);
  };

  var btnCap = document.getElementById("btnCapitulo");
  if (btnCap) {
    btnCap.onclick = function () {
      var sel = document.getElementById("selecaoLeitura");
      var abrir = sel.hidden;
      sel.hidden = !abrir;
      btnCap.setAttribute("aria-expanded", abrir ? "true" : "false");
      if (abrir) {
        var alvo = document.getElementById("selLivro");
        if (alvo) alvo.focus();
      }
    };
  }
}

/* ------------------------------------------------- retomar / progresso */
function pintarRetomar(reiniciar) {
  var el = document.getElementById("retomar");
  if (!el) return;
  var livro = livroAtual();
  var guardada = reiniciar ? null : rolagemDoCapitulo(rolagem, livro.c, posicao.capitulo);
  var pct = progressoDaRolagem(guardada);

  if (!guardada || guardada.verso <= 1 || pct >= 95) {
    el.hidden = true;
    return;
  }

  var ultimaVez = "";
  if (guardada.em) {
    var dias = Math.floor((Date.now() - guardada.em) / 86400000);
    ultimaVez = dias === 0 ? " hoje" : dias === 1 ? " ontem" : " há " + dias + " dias";
  }
  document.getElementById("retomarTxt").textContent =
    "Você parou em " + livro.n + " " + posicao.capitulo + ", versículo " + guardada.verso +
    " (" + pct + "% do capítulo" + ultimaVez + ").";
  var btn = document.getElementById("btnRetomar");
  btn.textContent = "Voltar ao versículo " + guardada.verso;
  btn.onclick = function () {
    el.hidden = true;
    rolarAteVerso(guardada.verso);
  };
  document.getElementById("btnComecar").onclick = function () {
    el.hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  el.hidden = false;
}

function pintarProgressoLeitura() {
  var barra = document.getElementById("progressoLeitura");
  if (!barra) return;
  var livro = livroAtual();
  var guardada = rolagemDoCapitulo(rolagem, livro.c, posicao.capitulo);
  barra.style.width = progressoDaRolagem(guardada) + "%";
  barra.parentElement.setAttribute("aria-label", "Progresso neste capítulo: " + progressoDaRolagem(guardada) + "%");
}

var pedidoRolagem = false;
function acompanharRolagem() {
  if (pedidoRolagem || vistaAtual !== "leitura") return;
  pedidoRolagem = true;
  window.requestAnimationFrame(function () {
    pedidoRolagem = false;
    var versos = document.querySelectorAll("#versos .verso");
    if (!versos.length) return;
    var limite = window.innerHeight * 0.45;
    var ultimo = 1;
    for (var i = 0; i < versos.length; i += 1) {
      if (versos[i].getBoundingClientRect().top <= limite) ultimo = Number(versos[i].getAttribute("data-verso"));
      else break;
    }
    var livro = livroAtual();
    rolagem = guardarRolagem(rolagem, livro.c, posicao.capitulo, ultimo, versos.length);
    salvarRolagem();
    pintarProgressoLeitura();
  });
}

/* ----------------------------------------------------------------- notas */
function notaHtml(n) {
  var tipo = TIPOS_NOTA[n.tipo] || n.tipo;
  return (
    '<article class="painel-nota-item">' +
      '<p class="painel-tipo">' + esc(tipo) + "</p>" +
      "<p>" + esc(n.texto) + "</p>" +
      '<p class="painel-fonte">Fonte: ' + esc(n.fonte) + "</p>" +
    "</article>"
  );
}

function abrirNota(verso, gatilho) {
  var painel = document.getElementById("painelNota");
  if (!painel) return;
  var livro = livroAtual();
  var notas = notasDoVerso(livro.c, posicao.capitulo, verso);
  if (!notas.length) return;

  document.getElementById("painelNotaTitulo").textContent =
    refAtual() + ":" + verso + " · " + (notas.length > 1 ? notas.length + " notas" : "nota") + " com fonte";
  document.getElementById("painelNotaCorpo").innerHTML =
    notas.map(notaHtml).join("") +
    '<p class="painel-regra">Regra do site: só entra nota com fonte citável. Sem fonte, sem nota.</p>';

  painel.hidden = false;
  document.documentElement.classList.add("com-nota");
  if (gatilho) gatilho.setAttribute("aria-expanded", "true");
  var fechar = document.getElementById("btnFecharNota");
  if (fechar) fechar.focus({ preventScroll: true });
}

function fecharNota() {
  var painel = document.getElementById("painelNota");
  if (!painel || painel.hidden) return;
  painel.hidden = true;
  document.documentElement.classList.remove("com-nota");
  document.querySelectorAll("[data-nota-verso][aria-expanded='true']").forEach(function (b) {
    b.setAttribute("aria-expanded", "false");
    b.focus({ preventScroll: true });
  });
}

function pintarNotasDoCapitulo() {
  var alvo = document.getElementById("notasCapitulo");
  if (!alvo) return;
  var livro = livroAtual();
  var comNota = versosComNota(livro.c, posicao.capitulo);
  if (!comNota.length) {
    alvo.hidden = true;
    alvo.innerHTML = "";
    return;
  }
  alvo.hidden = false;
  alvo.innerHTML =
    '<h2 class="rotulo">Notas com fonte neste capítulo (' + comNota.length + ")</h2>" +
    '<div class="chips">' +
    comNota.map(function (x) {
      return '<button class="chip" type="button" data-nota-verso="' + x.verso + '">v. ' + x.verso + "</button>";
    }).join("") +
    "</div>";
  alvo.querySelectorAll("[data-nota-verso]").forEach(function (b) {
    b.addEventListener("click", function () {
      abrirNota(Number(b.getAttribute("data-nota-verso")), b);
    });
  });
}

/* -------------------------------------------------------------- contexto */
function pintarContexto() {
  var livro = livroAtual();
  var ctx = contextoDoCapitulo(livro.c, posicao.capitulo);
  var alvo = document.getElementById("blocoContexto");
  document.getElementById("contexto-titulo").textContent = "Entender — " + refAtual();

  if (!ctx) {
    alvo.innerHTML =
      '<p class="sem-contexto">O bloco de contexto deste capítulo ainda não foi escrito. ' +
      "Este site não preenche com texto genérico nem copia comentário de terceiro: " +
      "capítulo sem contexto mostra isto, e pronto. Capítulos com contexto: " +
      capitulosComContexto() + " de " + BIBLIA.livros.reduce(function (n, l) { return n + l.caps.length; }, 0) + ".</p>";
    return;
  }

  alvo.innerHTML =
    '<dl class="ctx">' +
      "<div><dt>quem escreveu e quando</dt><dd>" + esc(ctx.escrito) + "</dd></div>" +
      "<div><dt>para quem</dt><dd>" + esc(ctx.para) + "</dd></div>" +
      "<div><dt>o que está acontecendo</dt><dd>" + esc(ctx.acontecendo) + "</dd></div>" +
      "<div><dt>o que observar na leitura</dt><dd>" + esc(ctx.ler) + "</dd></div>" +
    "</dl>" +
    '<p class="ctx-fonte">Fonte: ' + esc(ctx.fonte) +
    " · resumo escrito por este site a partir da fonte, não é comentário copiado.</p>";
}

/* ------------------------------------------------------------ aplicação */
function pintarAplicacao() {
  var livro = livroAtual();
  var salvo = aplicacaoDoCapitulo(estado, livro.c, posicao.capitulo);
  var alvo = document.getElementById("blocoAplicacao");
  document.getElementById("aplicar-titulo").textContent = "Aplicar — " + refAtual();

  alvo.innerHTML =
    '<div class="cartao">' +
      PERGUNTAS_APLICACAO.map(function (p) {
        return (
          '<label class="campo">' +
            '<span class="campo-rotulo">' + esc(p.rotulo) + "</span>" +
            '<textarea rows="2" maxlength="600" data-aplicar="' + p.campo + '">' + esc(salvo[p.campo] || "") + "</textarea>" +
            '<span class="dica">' + esc(p.dica) + "</span>" +
          "</label>"
        );
      }).join("") +
      '<div class="cartao-acoes">' +
        '<button class="btn btn-cheio" type="button" id="salvarAplicacao">Salvar cartão do capítulo</button>' +
        '<span class="aviso" id="avisoAplicacao" role="status" aria-live="polite"></span>' +
      "</div>" +
    "</div>";

  document.getElementById("salvarAplicacao").onclick = function () {
    PERGUNTAS_APLICACAO.forEach(function (p) {
      var campo = document.querySelector('[data-aplicar="' + p.campo + '"]');
      definirAplicacao(estado, livro.c, posicao.capitulo, p.campo, campo ? campo.value : "");
    });
    salvarEstudo();
    var aviso = document.getElementById("avisoAplicacao");
    if (aviso) aviso.textContent = "Cartão salvo neste navegador.";
  };
}

/* ----------------------------------------------------------------- busca */
function pintarBusca() {
  var form = document.getElementById("formBusca");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var texto = document.getElementById("campoRef").value;
    var alvo = document.getElementById("buscaAviso");
    var r = resolverReferencia(BIBLIA, texto);
    if (!r.ok) {
      alvo.className = "aviso erro";
      alvo.textContent = MOTIVO_REFERENCIA[r.motivo] || "Não consegui abrir essa referência.";
      return;
    }
    var indice = BIBLIA.livros.findIndex(function (l) { return l.c === r.livro.code; });
    alvo.className = "aviso ok";
    alvo.textContent = "Aberto: " + r.livro.nome + " " + r.capitulo +
      (r.de !== 1 || r.ate !== BIBLIA.livros[indice].caps[r.capitulo - 1].length
        ? " — versículos " + r.de + " a " + r.ate
        : "");
    irPara(indice, r.capitulo);
  });
}

/* ----------------------------------------------------------------- plano */
function pintarPlano() {
  var lista = document.getElementById("planoLista");
  if (!lista) return;
  lista.innerHTML = PLANO.map(function (d) {
    var feito = diaFeito(estado, d.dia);
    return (
      '<li class="dia-plano' + (feito ? " feito" : "") + '">' +
        '<label class="dia-check">' +
          '<input type="checkbox" data-dia="' + d.dia + '" ' + (feito ? "checked" : "") + " />" +
          '<span class="dia-num">dia ' + d.dia + "</span>" +
        "</label>" +
        "<span class=\"dia-txt\"><strong>" + esc(d.titulo) + "</strong> · " + esc(d.refs.join(", ")) + "</span>" +
        '<button class="acao" type="button" data-abrir="' + esc(d.refs[0]) + '">abrir</button>' +
      "</li>"
    );
  }).join("");

  lista.querySelectorAll("[data-dia]").forEach(function (c) {
    c.addEventListener("change", function () {
      marcarDia(estado, Number(c.getAttribute("data-dia")), c.checked);
      salvarEstudo();
      pintarProgresso();
      c.closest(".dia-plano").classList.toggle("feito", c.checked);
    });
  });

  lista.querySelectorAll("[data-abrir]").forEach(function (b) {
    b.addEventListener("click", function () {
      var r = resolverReferencia(BIBLIA, b.getAttribute("data-abrir"));
      if (!r.ok) return;
      var indice = BIBLIA.livros.findIndex(function (l) { return l.c === r.livro.code; });
      irPara(indice, r.capitulo);
    });
  });

  document.getElementById("btnContinuar").onclick = function () {
    var prox = proximoDia(estado);
    if (!prox) {
      document.getElementById("progressoNum").textContent = "plano concluído";
      return;
    }
    var r = resolverReferencia(BIBLIA, prox.refs[0]);
    if (!r.ok) return;
    var indice = BIBLIA.livros.findIndex(function (l) { return l.c === r.livro.code; });
    irPara(indice, r.capitulo);
    var livro = BIBLIA.livros[indice];
    var guardada = rolagemDoCapitulo(rolagem, livro.c, r.capitulo);
    if (guardada && guardada.verso > 1) window.setTimeout(function () { rolarAteVerso(guardada.verso); }, 120);
  };

  pintarProgresso();
}

function pintarProgresso() {
  var feitos = diasFeitos(estado);
  var pct = progressoPct(estado, PLANO.length);
  var num = document.getElementById("progressoNum");
  if (num) num.textContent = feitos + "/" + PLANO.length + " · " + pct + "%";
  var barra = document.getElementById("progressoBarra");
  if (barra) barra.style.width = pct + "%";
}

/* ------------------------------------------------------------------ fim */
function pintarTudo() {
  pintarLeitura();
}

function ligarVistas() {
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-vista]");
    if (!b) return;
    if (b.tagName === "A") ev.preventDefault();
    mostrarVista(b.getAttribute("data-vista"), { foco: true });
  });
  window.addEventListener("hashchange", function () {
    mostrarVista(vistaDoHash(), { hash: false });
  });
}

function ligarPainel() {
  var fechar = document.getElementById("btnFecharNota");
  if (fechar) fechar.addEventListener("click", fecharNota);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") fecharNota();
  });
  document.addEventListener("click", function (ev) {
    var painel = document.getElementById("painelNota");
    if (!painel || painel.hidden) return;
    if (ev.target.closest("#painelNota") || ev.target.closest("[data-nota-verso]")) return;
    fecharNota();
  });
  window.addEventListener("scroll", acompanharRolagem, { passive: true });
}

aplicarTema();
ligarTema();
ligarVistas();
ligarPainel();

pintarFicha();
pintarBusca();
pintarPlano();

if (estado.ultimo && typeof estado.ultimo.livro === "number") {
  posicao.livro = estado.ultimo.livro;
  posicao.capitulo = estado.ultimo.capitulo || 1;
}
pintarTudo();
mostrarVista(vistaDoHash(), { hash: false });
acompanharRolagem();

window.addEventListener("beforeunload", function () {
  salvarEstudo();
  salvarRolagem();
});
