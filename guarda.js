/* guarda.js — tudo que o site escreve no navegador passa por aqui.
   Três cuidados: reler antes de escrever (outra aba pode ter anotado), guardar à parte o que
   não der para ler, e avisar quando não der para salvar. Anotação perdida em silêncio é o pior erro. */

var CHAVE_TEMA = "templario.tema";
var SUFIXO_ILEGIVEL = ".ilegivel";

function avisarGeral(texto) {
  var el = document.getElementById("avisoGeral");
  el.textContent = texto;
  el.hidden = false;
}

function lerTexto(chave) {
  try {
    return localStorage.getItem(chave);
  } catch (e) {
    avisarGeral("Este navegador não deixa o site guardar nada. O que você escrever some ao fechar a aba.");
    return null;
  }
}

function gravarTexto(chave, texto) {
  try {
    localStorage.setItem(chave, texto);
    return true;
  } catch (e) {
    avisarGeral("Não consegui salvar neste navegador (espaço cheio ou modo privado). Baixe uma cópia em Anotações antes de fechar.");
    return false;
  }
}

function lerJson(chave) {
  var cru = lerTexto(chave);
  if (!cru) return null;
  try {
    return JSON.parse(cru);
  } catch (e) {
    if (!lerTexto(chave + SUFIXO_ILEGIVEL)) gravarTexto(chave + SUFIXO_ILEGIVEL, cru);
    avisarGeral("Parte do que estava salvo não pôde ser lida. Guardei o original à parte, sem apagar.");
    return null;
  }
}

var estado = lerEstudo(lerJson(CHAVE_ESTUDO));
var rolagem = lerRolagem(lerJson(CHAVE_ROLAGEM));

/* Chaves cuja última gravação falhou: aí a memória da aba é mais nova que o navegador. */
var naoGravadas = {};

function maisNovo(chave) {
  return naoGravadas[chave] ? null : lerJson(chave);
}

function gravarJson(chave, valor) {
  naoGravadas[chave] = !gravarTexto(chave, JSON.stringify(valor));
  return !naoGravadas[chave];
}

/* Toda mudança no estudo: relê, muda, grava. Devolve se gravou. */
function alterarEstudo(mudar) {
  var salvo = maisNovo(CHAVE_ESTUDO);
  if (salvo) estado = lerEstudo(salvo);
  mudar(estado);
  return gravarJson(CHAVE_ESTUDO, estado);
}

function alterarRolagem(mudar) {
  var salva = maisNovo(CHAVE_ROLAGEM);
  if (salva) rolagem = lerRolagem(salva);
  rolagem = mudar(rolagem);
  return gravarJson(CHAVE_ROLAGEM, rolagem);
}
