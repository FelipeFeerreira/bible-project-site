/* plano.js — plano de leitura e estado de estudo.
   O plano é uma PROPOSTA DESTE SITE (não é calendário litúrgico nem plano de igreja):
   30 dias, cada dia com 1 a 3 capítulos, começando pelos capítulos que têm bloco de
   contexto escrito e girando pelos gêneros. O estado vive no localStorage, e as funções
   aqui são puras para poderem ser testadas sem navegador. */

var CHAVE_ESTUDO = "templario.estudo.v1";

var PLANO = [
  { dia: 1, refs: ["Gn 1"], titulo: "A criação" },
  { dia: 2, refs: ["Gn 2"], titulo: "O jardim e o descanso" },
  { dia: 3, refs: ["Gn 3"], titulo: "A queda" },
  { dia: 4, refs: ["Sl 1"], titulo: "Os dois caminhos" },
  { dia: 5, refs: ["Sl 23"], titulo: "O pastor" },
  { dia: 6, refs: ["Pv 3"], titulo: "Confiar e reconhecer" },
  { dia: 7, refs: ["Is 53"], titulo: "O servo ferido" },
  { dia: 8, refs: ["Mt 5"], titulo: "Sermão do monte" },
  { dia: 9, refs: ["Mt 6"], titulo: "Tesouro e ansiedade" },
  { dia: 10, refs: ["Mt 7"], titulo: "A porta estreita" },
  { dia: 11, refs: ["Lc 15"], titulo: "O filho perdido" },
  { dia: 12, refs: ["Jo 1"], titulo: "O Verbo" },
  { dia: 13, refs: ["Jo 3"], titulo: "Nicodemos" },
  { dia: 14, refs: ["Jo 15"], titulo: "A videira" },
  { dia: 15, refs: ["Rm 8"], titulo: "Nenhuma condenação" },
  { dia: 16, refs: ["Rm 12"], titulo: "Corpo vivo" },
  { dia: 17, refs: ["1Co 13"], titulo: "O amor" },
  { dia: 18, refs: ["Gl 5"], titulo: "Liberdade e fruto" },
  { dia: 19, refs: ["Ef 4"], titulo: "Unidade e conduta" },
  { dia: 20, refs: ["Fp 2"], titulo: "Humildade" },
  { dia: 21, refs: ["Fp 4"], titulo: "Alegria e contentamento" },
  { dia: 22, refs: ["Cl 3"], titulo: "Vestir o novo" },
  { dia: 23, refs: ["Hb 11"], titulo: "Fé" },
  { dia: 24, refs: ["Tg 1"], titulo: "Provação e prática" },
  { dia: 25, refs: ["1Pe 1"], titulo: "Esperança viva" },
  { dia: 26, refs: ["1Jo 4"], titulo: "Deus é amor" },
  { dia: 27, refs: ["Dn 3"], titulo: "A fornalha" },
  { dia: 28, refs: ["Jn 1"], titulo: "Jonas foge" },
  { dia: 29, refs: ["Mq 6"], titulo: "O que o Senhor pede" },
  { dia: 30, refs: ["Ap 21"], titulo: "Nova Jerusalém" },
];

function estudoVazio() {
  return { plano: {}, marcador: null, notas: {}, aplicacao: {}, ultimo: null };
}

/** Normaliza o que veio do localStorage: nunca confia no formato. */
function lerEstudo(bruto) {
  var base = estudoVazio();
  if (!bruto || typeof bruto !== "object") return base;
  if (bruto.plano && typeof bruto.plano === "object") base.plano = bruto.plano;
  if (bruto.marcador && typeof bruto.marcador === "object") base.marcador = bruto.marcador;
  if (bruto.notas && typeof bruto.notas === "object") base.notas = bruto.notas;
  if (bruto.aplicacao && typeof bruto.aplicacao === "object") base.aplicacao = bruto.aplicacao;
  if (bruto.ultimo && typeof bruto.ultimo === "object") base.ultimo = bruto.ultimo;
  return base;
}

function chaveEstudo(dia) {
  return "dia" + dia;
}

function diaFeito(estudo, dia) {
  return !!(estudo && estudo.plano && estudo.plano[chaveEstudo(dia)]);
}

/** Marca/desmarca o dia. Devolve o estado novo (o mesmo objeto, mutado de propósito). */
function marcarDia(estudo, dia, feito, quando) {
  if (!estudo.plano) estudo.plano = {};
  var k = chaveEstudo(dia);
  if (feito) estudo.plano[k] = quando || Date.now();
  else delete estudo.plano[k];
  return estudo;
}

function diasFeitos(estudo) {
  return Object.keys((estudo && estudo.plano) || {}).length;
}

function progressoPct(estudo, totalDias) {
  var total = totalDias || PLANO.length;
  if (!total) return 0;
  return Math.round((diasFeitos(estudo) / total) * 100);
}

/** Primeiro dia ainda não feito — é o "continuar de onde parou". */
function proximoDia(estudo) {
  for (var i = 0; i < PLANO.length; i += 1) {
    if (!diaFeito(estudo, PLANO[i].dia)) return PLANO[i];
  }
  return null;
}

function chaveVerso(livro, capitulo, verso) {
  return livro + "." + capitulo + "." + verso;
}

function chaveCapitulo(livro, capitulo) {
  return livro + "." + capitulo;
}

function definirMarcador(estudo, livro, capitulo, verso) {
  estudo.marcador = verso ? { livro: livro, capitulo: capitulo, verso: verso } : null;
  return estudo.marcador;
}

function ehMarcador(estudo, livro, capitulo, verso) {
  var m = estudo && estudo.marcador;
  return !!(m && m.livro === livro && m.capitulo === capitulo && m.verso === verso);
}

function definirNota(estudo, livro, capitulo, verso, texto) {
  var k = chaveVerso(livro, capitulo, verso);
  var limpo = String(texto == null ? "" : texto).trim();
  if (limpo) estudo.notas[k] = limpo;
  else delete estudo.notas[k];
  return estudo.notas[k] || "";
}

function notaDoVerso(estudo, livro, capitulo, verso) {
  return (estudo.notas && estudo.notas[chaveVerso(livro, capitulo, verso)]) || "";
}

function definirAplicacao(estudo, livro, capitulo, campo, texto) {
  var k = chaveCapitulo(livro, capitulo);
  var atual = estudo.aplicacao[k] || { hoje: "", semana: "" };
  atual[campo] = String(texto == null ? "" : texto).slice(0, 600);
  if (!atual.hoje && !atual.semana) delete estudo.aplicacao[k];
  else estudo.aplicacao[k] = atual;
  return estudo.aplicacao[k] || { hoje: "", semana: "" };
}

function aplicacaoDoCapitulo(estudo, livro, capitulo) {
  return (estudo.aplicacao && estudo.aplicacao[chaveCapitulo(livro, capitulo)]) || { hoje: "", semana: "" };
}

/* ------------------------------------------- posição de leitura (rolagem)
   Fica em chave própria do localStorage: não mexe no formato do estado de estudo.
   Guarda, por capítulo, o último versículo lido e quantos versículos o capítulo tem. */

var CHAVE_ROLAGEM = "templario.rolagem.v1";

function lerRolagem(bruto) {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return {};
  var saida = {};
  Object.keys(bruto).forEach(function (k) {
    if (k === "ultimo") {
      if (typeof bruto[k] === "string") saida.ultimo = bruto[k];
      return;
    }
    var v = bruto[k];
    if (!v || typeof v !== "object" || Array.isArray(v)) return;
    var verso = Math.floor(Number(v.verso));
    var total = Math.floor(Number(v.total));
    if (!isFinite(verso) || verso < 1) return;
    saida[k] = {
      verso: verso,
      total: isFinite(total) && total >= 1 ? total : verso,
      em: Number(v.em) || 0,
    };
  });
  return saida;
}

function chaveRolagem(livro, capitulo) {
  return livro + "." + capitulo;
}

/** 0 a 100: quanto do capítulo já passou pela tela, pelo último versículo lido. */
function progressoDaRolagem(entrada) {
  if (!entrada || !entrada.verso) return 0;
  var total = Math.max(1, Number(entrada.total) || 1);
  var pct = Math.round((Math.min(entrada.verso, total) / total) * 100);
  return Math.min(100, Math.max(0, pct));
}

function guardarRolagem(mapa, livro, capitulo, verso, total, quando) {
  var m = mapa && typeof mapa === "object" ? mapa : {};
  var v = Math.floor(Number(verso));
  var t = Math.floor(Number(total));
  if (!isFinite(v) || v < 1) return m;
  var chave = chaveRolagem(livro, capitulo);
  m[chave] = { verso: v, total: isFinite(t) && t >= 1 ? t : v, em: quando || Date.now() };
  m.ultimo = chave;
  return m;
}

function rolagemDoCapitulo(mapa, livro, capitulo) {
  return (mapa && mapa[chaveRolagem(livro, capitulo)]) || null;
}

const PERGUNTAS_APLICACAO = [
  { campo: "hoje", rotulo: "O que isso muda hoje?", dica: "Uma frase sobre o seu dia, não sobre a teoria." },
  { campo: "semana", rotulo: "O que fazer nesta semana?", dica: "Uma ação pequena, com dia marcado." },
];
