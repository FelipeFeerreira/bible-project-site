/* copia.js — exportar e importar o estudo, sem DOM.
   Importar sempre junta: nada que já está no navegador é apagado ou trocado. */

var FORMATO_COPIA = "bible-project.estudo";
var VERSAO_COPIA = 2; // a 1 não tinha capítulos lidos nem cores, e continua entrando
var MARCA_IMPORTADA = "\n\n[da cópia importada]\n";

function exportarEstudo(estudo, rolagem, quando) {
  return {
    formato: FORMATO_COPIA,
    versao: VERSAO_COPIA,
    exportadoEm: new Date(quando || Date.now()).toISOString(),
    estudo: estudo,
    rolagem: rolagem,
  };
}

/* Devolve {ok, estudo, rolagem} só com o que tem a forma esperada, ou {ok:false, motivo}. */
function lerCopia(texto) {
  var bruto;
  try {
    bruto = JSON.parse(texto);
  } catch (e) {
    return { ok: false, motivo: "O arquivo não é uma cópia do Bible Project: não consegui ler o conteúdo." };
  }
  if (!bruto || bruto.formato !== FORMATO_COPIA || !bruto.estudo) {
    return { ok: false, motivo: "O arquivo não é uma cópia do Bible Project." };
  }
  if (!(bruto.versao >= 1 && bruto.versao <= VERSAO_COPIA)) {
    return { ok: false, motivo: "Esta cópia é de uma versão mais nova do site. Nada foi importado." };
  }
  var e = lerEstudo(bruto.estudo);
  var limpo = estudoVazio();
  Object.keys(e.notas).forEach(function (k) {
    if (/^[0-9A-Z]{3}\.\d+\.\d+$/.test(k) && typeof e.notas[k] === "string" && e.notas[k].trim()) limpo.notas[k] = e.notas[k];
  });
  Object.keys(e.aplicacao).forEach(function (k) {
    var a = e.aplicacao[k];
    if (!/^[0-9A-Z]{3}\.\d+$/.test(k) || !a || typeof a !== "object") return;
    limpo.aplicacao[k] = {
      hoje: typeof a.hoje === "string" ? a.hoje : "",
      semana: typeof a.semana === "string" ? a.semana : "",
    };
  });
  Object.keys(e.plano).forEach(function (k) {
    if (/^dia\d+$/.test(k) && e.plano[k]) limpo.plano[k] = e.plano[k];
  });
  Object.keys(e.lidos).forEach(function (k) {
    var linguas = e.lidos[k];
    var p = k.split(".");
    if (!/^[0-9A-Z]{3}\.\d+$/.test(k) || !linguas) return;
    IDIOMAS.forEach(function (i) {
      if (Number(linguas[i.id]) > 0) marcarLido(limpo, p[0], p[1], i.id, true, Number(linguas[i.id]));
    });
  });
  Object.keys(e.cores).forEach(function (k) {
    if (/^[0-9A-Z]{3}\.\d+\.\d+$/.test(k) && CORES.indexOf(e.cores[k]) !== -1) limpo.cores[k] = e.cores[k];
  });
  var m = e.marcador;
  if (m && typeof m.livro === "string" && m.capitulo > 0 && m.verso > 0) {
    limpo.marcador = { livro: m.livro, capitulo: Number(m.capitulo), verso: Number(m.verso) };
  }
  return { ok: true, estudo: limpo, rolagem: lerRolagem(bruto.rolagem) };
}

/* Textos diferentes ficam os dois. Importar a mesma cópia de novo não repete nada. */
function juntarTexto(atual, novo) {
  if (!novo || (atual && atual.indexOf(novo) !== -1)) return atual || "";
  if (!atual || novo.indexOf(atual) !== -1) return novo;
  return atual + MARCA_IMPORTADA + novo;
}

function juntarEstudo(atual, copia) {
  var saida = lerEstudo(JSON.parse(JSON.stringify(atual)));
  var resumo = { novas: 0, juntadas: 0, iguais: 0, lidos: 0, cores: 0 };
  Object.keys(copia.notas).forEach(function (k) {
    var antes = saida.notas[k];
    saida.notas[k] = juntarTexto(antes, copia.notas[k]);
    if (!antes) resumo.novas += 1;
    else if (saida.notas[k] === antes) resumo.iguais += 1;
    else resumo.juntadas += 1;
  });
  Object.keys(copia.aplicacao).forEach(function (k) {
    var a = saida.aplicacao[k] || { hoje: "", semana: "" };
    saida.aplicacao[k] = {
      hoje: juntarTexto(a.hoje, copia.aplicacao[k].hoje),
      semana: juntarTexto(a.semana, copia.aplicacao[k].semana),
    };
  });
  Object.keys(copia.plano).forEach(function (k) {
    if (!saida.plano[k]) saida.plano[k] = copia.plano[k];
  });
  Object.keys(copia.lidos).forEach(function (k) {
    var antes = saida.lidos[k] || {};
    resumo.lidos += Object.keys(copia.lidos[k]).filter(function (id) { return !antes[id]; }).length;
    saida.lidos[k] = Object.assign({}, copia.lidos[k], antes);
  });
  Object.keys(copia.cores).forEach(function (k) {
    if (saida.cores[k]) return;
    saida.cores[k] = copia.cores[k];
    resumo.cores += 1;
  });
  if (!saida.marcador) saida.marcador = copia.marcador;
  return { estudo: saida, resumo: resumo };
}

/* Por capítulo, fica a posição mais recente. */
function juntarRolagem(atual, copia) {
  var saida = lerRolagem(JSON.parse(JSON.stringify(atual)));
  Object.keys(copia).forEach(function (k) {
    if (k === "ultimo") return;
    if (!saida[k] || copia[k].em > saida[k].em) saida[k] = copia[k];
  });
  if (!saida.ultimo && copia.ultimo) saida.ultimo = copia.ultimo;
  return saida;
}

/* Versículos anotados ou pintados, na ordem da Bíblia:
   [{livro, indice, capitulo, versos:[{n, texto, nota, cor}], aplicacao}] */
function anotacoesPorCapitulo(biblia, estudo) {
  var saida = [];
  biblia.livros.forEach(function (livro, indice) {
    livro.caps.forEach(function (versos, i) {
      var chave = chaveCapitulo(livro.c, i + 1);
      var marcados = versos
        .map(function (t, v) {
          return { n: v + 1, texto: t, nota: notaDoVerso(estudo, livro.c, i + 1, v + 1), cor: corDoVerso(estudo, livro.c, i + 1, v + 1) };
        })
        .filter(function (v) { return v.nota || v.cor; });
      var aplicacao = estudo.aplicacao[chave] || null;
      if (marcados.length || aplicacao) {
        saida.push({ livro: livro, indice: indice, capitulo: i + 1, versos: marcados, aplicacao: aplicacao });
      }
    });
  });
  return saida;
}

function estudoEmMarkdown(biblia, estudo) {
  var linhas = ["# Minhas anotações", "", "Texto bíblico: " + biblia.versao.nome + " (" + biblia.versao.ano + "), domínio público.", ""];
  anotacoesPorCapitulo(biblia, estudo).forEach(function (c) {
    linhas.push("## " + c.livro.n + " " + c.capitulo, "");
    c.versos.forEach(function (v) {
      linhas.push("> **" + v.n + "** " + v.texto, "");
      if (v.cor) linhas.push("Marcado de " + v.cor + ".", "");
      if (v.nota) linhas.push(v.nota, "");
    });
    PERGUNTAS_APLICACAO.forEach(function (p) {
      if (c.aplicacao && c.aplicacao[p.campo]) linhas.push("**" + p.rotulo + "** " + c.aplicacao[p.campo], "");
    });
  });
  return linhas.join("\n");
}
