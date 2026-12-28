/* idioma.js — em que língua o texto bíblico aparece, e a busca do livro que falta.
   O português já veio com a página. Das outras línguas entra um livro por vez, por <script>, porque
   file:// não deixa buscar .json. Regra: `idioma` só muda com o texto do livro aberto já carregado. */

var CHAVE_IDIOMA = "templario.idioma";
var PRAZO_TEXTO = 15000;
var DEMORA_VISIVEL = 300; // antes disso o aviso só piscaria

var idioma = IDIOMAS[0];
var pedidoDeTexto = { numero: 0, aviso: 0 };

function acharIdioma(id) {
  return IDIOMAS.find(function (i) { return i.id === id; }) || IDIOMAS[0];
}

function textoDoLivro(lingua, livro) {
  var dados = BIBLIA.livros[livro];
  return lingua.pasta ? window["TEXTO_" + lingua.sigla + "_" + dados.c] : dados.caps;
}

function avisarTexto(texto) {
  $("avisoTexto").textContent = texto;
  $("avisoTexto").hidden = !texto;
}

/* O leitor foi para outro lugar: o que ainda estava a caminho não deve mais mudar a tela. */
function desistirDoTexto() {
  pedidoDeTexto.numero += 1;
  window.clearTimeout(pedidoDeTexto.aviso);
  avisarTexto("");
  pintarIdioma();
}

/* Chama `pronto` com o texto carregado, na mesma hora se ele já estiver aqui.
   Se não vier, chama `falhou` (quando há o que fazer) e avisa. */
function carregarTexto(lingua, livro, pronto, falhou) {
  desistirDoTexto();
  if (textoDoLivro(lingua, livro)) { pronto(); return; }
  var numero = pedidoDeTexto.numero;
  var nome = BIBLIA.livros[livro].n + " em " + lingua.nome;
  var script = document.createElement("script");
  var acabar = function () {
    window.clearTimeout(prazo);
    script.remove();
    if (numero !== pedidoDeTexto.numero) return;
    desistirDoTexto();
    if (textoDoLivro(lingua, livro)) { pronto(); return; }
    if (falhou) falhou();
    avisarTexto("Não consegui abrir " + nome + ". Confira a internet. O texto segue em " + idioma.nome + ".");
  };
  var prazo = window.setTimeout(acabar, PRAZO_TEXTO);
  pedidoDeTexto.aviso = window.setTimeout(function () { avisarTexto("Abrindo " + nome + "…"); }, DEMORA_VISIVEL);
  script.onload = script.onerror = acabar;
  script.src = lingua.pasta + BIBLIA.livros[livro].c + ".js";
  document.head.appendChild(script);
}

function usarIdioma(lingua) {
  idioma = lingua;
  livroUI.medida = ""; // obriga a paginar de novo, mesmo que o livro esteja atrás de outra seção
  pintarIdioma();
}

/* Para ir a outro livro na língua atual. Sem o texto, vai em português, que está sempre aqui. */
function comTexto(livro, pronto) {
  carregarTexto(idioma, livro, pronto, function () { usarIdioma(IDIOMAS[0]); pronto(); });
}

function trocarIdioma(id) {
  var lingua = acharIdioma(id);
  carregarTexto(lingua, posicao.livro, function () {
    gravarTexto(CHAVE_IDIOMA, lingua.id);
    usarIdioma(lingua);
    fecharNota();
    repaginar();
    if (vistaAtual === "indice") pintarLidos();
  });
}

function pintarIdioma() {
  $("selIdioma").value = idioma.id;
  $("campoIdioma").value = idioma.id;
  $("sobreIdioma").innerHTML = esc(idioma.versao + ", " + idioma.ano + ", " + idioma.licenca) + '. Fonte: <a href="' + esc(idioma.url) +
    '" rel="noopener" target="_blank">' + esc(idioma.fonte) + "</a>. " +
    (idioma.pasta ? "Só o texto bíblico muda de língua: notas, contexto e época seguem em português." : "");
}

function ligarIdioma() {
  $("selIdioma").innerHTML = IDIOMAS.map(function (i) {
    return '<option value="' + i.id + '" aria-label="' + esc(i.nome) + '">' + i.sigla + "</option>";
  }).join("");
  $("campoIdioma").innerHTML = IDIOMAS.map(function (i) {
    return '<option value="' + i.id + '">' + esc(i.nome + " · " + i.versao) + "</option>";
  }).join("");
  [$("selIdioma"), $("campoIdioma")].forEach(function (sel) {
    sel.addEventListener("change", function () { trocarIdioma(sel.value); });
  });
}
