/* lidos.js — capítulos lidos na tela: o botão do fim do capítulo e a lista por livro no índice.
   Marcar e desmarcar valem sempre para a língua em que o texto está aberto. */

function nomesDosIdiomas(linguas) {
  return linguas.map(function (i) { return i.nome; }).join(", ").replace(/, ([^,]*)$/, " e $1");
}

/* "3/50 · PT 3 · EN 1". Em maiúscula, porque "de 3" se lê como "de três". */
function contagemHtml(conta) {
  return "<b>" + conta.lidos + "/" + conta.capitulos + "</b>" + IDIOMAS.map(function (i) {
    return conta.porIdioma[i.id] ? " · " + i.sigla + " " + conta.porIdioma[i.id] : "";
  }).join("");
}

function alternarLido(livro, capitulo) {
  alterarEstudo(function (e) {
    marcarLido(e, livro, capitulo, idioma.id, idiomasLidos(e, livro, capitulo).indexOf(idioma) === -1);
  });
}

/* ------------------------------------------------------------ fim do capítulo */

function pintarLidoNoFim() {
  document.querySelectorAll("#livro [data-lido]").forEach(function (lugar) {
    var linguas = idiomasLidos(estado, livroAtual().c, posicao.capitulo);
    var lido = linguas.indexOf(idioma) !== -1;
    var outras = linguas.filter(function (i) { return i !== idioma; });
    var botao = lugar.querySelector("button");
    botao.textContent = lido ? "✓ Lido em " + idioma.nome + ". Desmarcar" : "Marcar como lido em " + idioma.nome;
    botao.classList.toggle("btn-lido", lido);
    lugar.querySelector("p").textContent = outras.length ? "Lido também em " + nomesDosIdiomas(outras) + "." : "";
  });
}

/* --------------------------------------------------------------------- índice */

var TESTAMENTOS = [
  { nome: "Antigo Testamento", livros: BIBLIA.livros.slice(0, LIVROS_DO_AT) },
  { nome: "Novo Testamento", livros: BIBLIA.livros.slice(LIVROS_DO_AT) },
];

function pintarLidos() {
  $("lidosTotal").innerHTML = contagemHtml(contarLidos(estado, BIBLIA.livros));
  $("lidosComo").textContent = "Abra um livro e toque no capítulo para marcar ou desmarcar em " + idioma.nome + ".";
  document.querySelectorAll("[data-lidos-testamento]").forEach(function (el) {
    el.innerHTML = contagemHtml(contarLidos(estado, TESTAMENTOS[Number(el.getAttribute("data-lidos-testamento"))].livros));
  });
  document.querySelectorAll("[data-lidos-livro]").forEach(function (dobra) {
    var livro = BIBLIA.livros.find(function (l) { return l.c === dobra.getAttribute("data-lidos-livro"); });
    dobra.querySelector(".contagem").innerHTML = contagemHtml(contarLidos(estado, [livro]));
    if (dobra.open) pintarGrade(dobra, livro);
  });
}

/* Os botões só nascem quando o livro é aberto, e depois mudam no lugar, para o foco não se perder. */
function pintarGrade(dobra, livro) {
  var grade = dobra.querySelector(".grade");
  if (!grade.children.length) {
    grade.innerHTML = livro.caps.map(function (_, i) {
      return '<button type="button" data-lido-cap="' + (i + 1) + '"><b>' + (i + 1) + "</b><small></small></button>";
    }).join("");
  }
  grade.querySelectorAll("button").forEach(function (b, i) {
    var linguas = idiomasLidos(estado, livro.c, i + 1);
    b.querySelector("small").textContent = linguas.map(function (x) { return x.id; }).join(" ");
    b.classList.toggle("lido", linguas.length > 0);
    b.setAttribute("aria-pressed", String(linguas.indexOf(idioma) !== -1));
    b.setAttribute("aria-label", "Capítulo " + (i + 1) + (linguas.length ? ", lido em " + nomesDosIdiomas(linguas) : ", não lido"));
  });
}

function ligarLidos() {
  $("lidosLivros").innerHTML = TESTAMENTOS.map(function (t, n) {
    return '<details class="dobra"><summary>' + t.nome + ' <span class="contagem" data-lidos-testamento="' + n + '"></span></summary>' +
      t.livros.map(function (l) {
        return '<details class="dobra dobra-livro" data-lidos-livro="' + l.c + '"><summary>' + esc(l.n) +
          ' <span class="contagem"></span></summary><div class="grade"></div></details>';
      }).join("") + "</details>";
  }).join("");
  $("lidosLivros").addEventListener("toggle", function (ev) {
    if (ev.target.open && ev.target.hasAttribute("data-lidos-livro")) pintarLidos();
  }, true); // toggle não sobe: só dá para ouvir na descida
  $("lidosLivros").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-lido-cap]");
    if (!b) return;
    alternarLido(b.closest("[data-lidos-livro]").getAttribute("data-lidos-livro"), Number(b.getAttribute("data-lido-cap")));
    pintarLidos();
    pintarLidoNoFim();
  });
}
