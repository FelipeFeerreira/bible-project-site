/* busca.js — referência bíblica em texto livre: "Jo 3:16", "1Co 13:4-7", "Sl 23".
   Funções puras: recebem a lista de livros (livros.js) e devolvem dados ou null.
   Regra de desambiguação que importa no português: "jo" (sem acento) é João;
   "jó" (com acento) é o livro de Jó — o acento desempata. */

function normalizarBruto(texto) {
  return String(texto == null ? "" : texto).replace(/\s+/g, " ").trim();
}

function semAcento(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Acha o livro por abreviação, nome completo ou prefixo do nome. */
function acharLivro(livros, nome) {
  const alvo = normalizarBruto(nome);
  if (!alvo) return null;
  const baixo = alvo.toLowerCase();

  const exato = (livros || []).filter(
    (l) => l.a.toLowerCase() === baixo || l.n.toLowerCase() === baixo,
  );
  if (exato.length === 1) return exato[0];

  const baixoSem = semAcento(baixo);
  const semAcentoExato = (livros || []).filter(
    (l) => l.a.toLowerCase() === baixoSem || l.n.toLowerCase() === baixoSem,
  );
  if (semAcentoExato.length === 1) return semAcentoExato[0];

  const prefixo = (livros || []).filter(
    (l) => semAcento(l.n.toLowerCase()).indexOf(baixoSem) === 0,
  );
  if (prefixo.length === 1) return prefixo[0];
  if (prefixo.length > 1) {
    // "jo" casaria "João" e "Jó"; o exato já resolveu os dois, então aqui fica o menor nome
    return prefixo.slice().sort((a, b) => a.n.length - b.n.length)[0];
  }
  return null;
}

const RE_REFERENCIA = /^\s*([1-3]?\s*[^\d]+?)\s*(\d{1,3})(?:\s*[:.,]\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?)?\s*$/;

/** Quebra "1Co 13:4-7" em {livroTexto, capitulo, de, ate}. Sem validar contra o texto. */
function separarReferencia(texto) {
  const m = RE_REFERENCIA.exec(normalizarBruto(texto));
  if (!m) return null;
  const de = m[3] ? Number(m[3]) : null;
  let ate = m[4] ? Number(m[4]) : de;
  if (de !== null && ate !== null && ate < de) ate = de;
  return { livroTexto: m[1].trim(), capitulo: Number(m[2]), de, ate };
}

/**
 * Resolve a referência contra os dados.
 * Devolve { ok:true, livro, capitulo, de, ate, versos:[{n, t}] } ou
 * { ok:false, motivo: "formato" | "livro" | "capitulo" | "versiculo" }.
 */
function resolverReferencia(dados, texto) {
  const partes = separarReferencia(texto);
  if (!partes) return { ok: false, motivo: "formato" };
  const livro = acharLivro(dados && dados.livros, partes.livroTexto);
  if (!livro) return { ok: false, motivo: "livro" };
  if (partes.capitulo < 1 || partes.capitulo > livro.caps.length) {
    return { ok: false, motivo: "capitulo", livro };
  }
  const capitulo = livro.caps[partes.capitulo - 1];
  const de = partes.de === null ? 1 : partes.de;
  const ate = partes.ate === null ? capitulo.length : partes.ate;
  if (de < 1 || de > capitulo.length) return { ok: false, motivo: "versiculo", livro };
  const fim = Math.min(ate, capitulo.length);
  const versos = [];
  for (let n = de; n <= fim; n += 1) versos.push({ n, t: capitulo[n - 1] });
  return {
    ok: true,
    livro: { code: livro.c, nome: livro.n, abreviacao: livro.a },
    capitulo: partes.capitulo,
    de,
    ate: fim,
    versos,
  };
}

var MOTIVO_REFERENCIA = {
  formato: "Não entendi a referência. Use o formato Livro capítulo:versículo, como «Jo 3:16».",
  livro: "Não achei esse livro. Tente a abreviação comum (Gn, Sl, Jo, 1Co) ou o nome inteiro.",
  capitulo: "Esse capítulo não existe nesse livro.",
  versiculo: "Esse versículo não existe nesse capítulo.",
};
