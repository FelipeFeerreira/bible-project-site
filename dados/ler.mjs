/* Lê os arquivos de dados fora do navegador (testes, app, jogo).
   Cada arquivo é um comentário seguido de `var NOME = <JSON puro>;`, porque a página
   precisa abrir direto do disco, e file:// não deixa buscar .json. */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const pasta = dirname(fileURLToPath(import.meta.url));

export const ARQUIVOS = {
  BIBLIA: "tb.js",
  NOTAS: "notas.js",
  CONTEXTOS: "contextos.js",
  EPOCA: "epoca.js",
  FONTES: "fontes.js",
};

export function lerDado(nome) {
  const cru = readFileSync(join(pasta, ARQUIVOS[nome]), "utf8");
  const inicio = `var ${nome} = `;
  const de = cru.indexOf(inicio);
  if (de === -1) throw new Error(`${ARQUIVOS[nome]} não declara ${nome}`);
  return JSON.parse(cru.slice(de + inicio.length).trim().replace(/;$/, ""));
}

export function lerTudo() {
  return Object.fromEntries(Object.keys(ARQUIVOS).map((nome) => [nome, lerDado(nome)]));
}
