/* Lê os arquivos de dados fora do navegador (testes, app, jogo).
   Cada arquivo é um comentário seguido de `var NOME = <JSON puro>;`, porque a página
   precisa abrir direto do disco, e file:// não deixa buscar .json. */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const pasta = dirname(fileURLToPath(import.meta.url));

export const ARQUIVOS = {
  BIBLIA: "tb.js",
  IDIOMAS: "idiomas.js",
  NOTAS: "notas.js",
  CONTEXTOS: "contextos.js",
  EPOCA: "epoca.js",
  OBRAS: "obras.js",
  FONTES: "fontes.js",
};

function lerArquivo(arquivo, nome) {
  const cru = readFileSync(join(pasta, arquivo), "utf8");
  const inicio = `var ${nome} = `;
  const de = cru.indexOf(inicio);
  if (de === -1) throw new Error(`${arquivo} não declara ${nome}`);
  return JSON.parse(cru.slice(de + inicio.length).trim().replace(/;$/, ""));
}

export function lerDado(nome) {
  return lerArquivo(ARQUIVOS[nome], nome);
}

/* Os capítulos de um livro em inglês ("en") ou alemão ("de"), na forma de `caps`. */
export function lerTexto(idioma, livro) {
  return lerArquivo(`${idioma}/${livro}.js`, `TEXTO_${idioma.toUpperCase()}_${livro}`);
}

export function lerTudo() {
  return Object.fromEntries(Object.keys(ARQUIVOS).map((nome) => [nome, lerDado(nome)]));
}
