/* notas-verso.js — nota por versículo, sempre com fonte.
   Regra dura do projeto: sem fonte citável, sem nota. Nada de doutrina inventada e nada de
   autor que não possa ser citado. Cada nota é curta e faz uma de três coisas:
   explicar um termo do original (tipo «termo»), dar o contexto imediato do versículo
   («contexto») ou apontar uma referência cruzada que pode ser conferida no próprio texto
   («cruzada» — nesse caso «ref» é obrigatório e é verificado nos testes).
   Fontes consultadas em 02/12/2026. */

var TIPOS_NOTA = {
  termo: "termo do original",
  contexto: "contexto do versículo",
  cruzada: "referência cruzada",
};

var NOTAS_VERSO = {
  "GEN.1.1": [
    {
      tipo: "cruzada",
      ref: "Jo 1:1",
      texto:
        "A abertura do quarto evangelho repete a do Gênesis («No princípio…»). A diferença é o que já existe nesse princípio: ali, o Verbo estava com Deus.",
      fonte: "Tradução Brasileira (1917), Gn 1.1 e Jo 1.1",
    },
  ],

  "PSA.23.1": [
    {
      tipo: "cruzada",
      ref: "Jo 10:11",
      texto:
        "A imagem do pastor que cuida é retomada por Jesus no evangelho: «Eu sou o bom pastor. O bom pastor dá a sua vida pelas ovelhas».",
      fonte: "Tradução Brasileira (1917), Sl 23.1 e Jo 10.11",
    },
  ],

  "PSA.23.4": [
    {
      tipo: "contexto",
      ref: "Sl 23:1",
      texto:
        "O salmo muda do relato sobre Deus («ele me faz repousar») para a fala com Deus («tu és comigo») no meio do vale. A companhia aparece dentro do perigo, não no lugar dele.",
      fonte: "Tradução Brasileira (1917), Sl 23.1–4",
    },
  ],

  "ISA.53.5": [
    {
      tipo: "cruzada",
      ref: "1Pe 2:24",
      texto:
        "A primeira carta de Pedro retoma este versículo quase palavra por palavra: «Por suas feridas, fostes sarados».",
      fonte: "Tradução Brasileira (1917), Is 53.5 e 1Pe 2.24",
    },
  ],

  "MAT.5.3": [
    {
      tipo: "termo",
      texto:
        "«Bem-aventurados» não é elogio a quem está bem: é um gênero literário antigo, com mais de cem exemplos na Bíblia, usado para declarar feliz alguém por causa da sua ligação com Deus. Cada bem-aventurança tem duas partes — uma condição e um resultado.",
      fonte: "Wikipédia, «Bem-aventuranças» (pt.wikipedia.org/wiki/Bem-aventuranças)",
    },
    {
      tipo: "cruzada",
      ref: "Lc 6:20",
      texto:
        "Lucas registra o mesmo discurso em versão mais curta e mais dura: «Bem-aventurados vós os pobres», sem o «de espírito» de Mateus. Comparar os dois mostra o que cada evangelho acentua.",
      fonte: "Tradução Brasileira (1917), Mt 5.3 e Lc 6.20",
    },
  ],

  "JHN.1.1": [
    {
      tipo: "termo",
      texto:
        "«Verbo» traduz o grego lógos, que já era termo técnico antes do evangelho: em Heráclito, a ordem que comanda o cosmos; no estoicismo, a razão divina; em Fílon de Alexandria, judeu helenista, uma noção intermediária entre Deus e o mundo. O texto usa o termo sem explicá-lo ao leitor.",
      fonte: "Wikipédia, «Logos» (pt.wikipedia.org/wiki/Logos)",
    },
    {
      tipo: "cruzada",
      ref: "Gn 1:1",
      texto:
        "Mesma abertura do primeiro capítulo da Bíblia, «No princípio». O evangelho começa onde o Gênesis começa, mas coloca o Verbo antes da criação.",
      fonte: "Tradução Brasileira (1917), Jo 1.1 e Gn 1.1",
    },
  ],

  "JHN.3.16": [
    {
      tipo: "termo",
      texto:
        "«Assim amou» traduz o grego houtos, que a discussão recente lê como modo («deste modo») e não só intensidade («tanto»): Gundry e Howell argumentam que a construção houtos… hōste fala de modo, intensidade e extensão ao mesmo tempo, e não apenas de quantidade de amor.",
      fonte: "Wikipédia, «João 3,16» (pt.wikipedia.org/wiki/João_3:16)",
    },
    {
      tipo: "termo",
      texto:
        "«Unigênito» é a opção da TB para o termo grego. O mesmo verbete reúne traduções acadêmicas que vertem por «Filho único» (Brown; Schnackenburg), leitura que desloca a ênfase de «gerado» para «o único».",
      fonte: "Wikipédia, «João 3,16» (pt.wikipedia.org/wiki/João_3:16)",
    },
    {
      tipo: "cruzada",
      ref: "Rm 5:8",
      texto:
        "Paulo diz a mesma coisa por outro ângulo: o amor de Deus se prova em que Cristo morreu por nós «quando éramos ainda pecadores» — o amor vem antes da mudança, não depois.",
      fonte: "Tradução Brasileira (1917), Jo 3.16 e Rm 5.8",
    },
  ],

  "ROM.8.1": [
    {
      tipo: "cruzada",
      ref: "Jo 5:24",
      texto:
        "A frase «nada de condenação» ecoa a promessa do evangelho: quem crê «não entra em juízo; já passou da morte para a vida».",
      fonte: "Tradução Brasileira (1917), Rm 8.1 e Jo 5.24",
    },
  ],

  "1CO.13.4": [
    {
      tipo: "termo",
      texto:
        "«Caridade» é o vocábulo da TB (1917) para o grego agápē, o amor que o Novo Testamento usa para o amor de Deus e para o amor entre irmãos. No grego clássico o termo era raro; circulava sobretudo como abertura de cartas amistosas, e foi a Septuaginta que o aproximou do hebraico ahabah.",
      fonte: "Wikipédia, «Ágape» (pt.wikipedia.org/wiki/Ágape)",
    },
  ],

  "PHP.4.13": [
    {
      tipo: "cruzada",
      ref: "Fp 4:11",
      texto:
        "O versículo vem colado ao que ele mesmo explica: «aprendi a contentar-me» (4.11) e «sei viver na penúria e na abundância» (4.12). Lido no lugar, «tudo posso» é sobre atravessar fartura e falta, não sobre qualquer coisa.",
      fonte: "Tradução Brasileira (1917), Fp 4.11–13",
    },
  ],

  "JAS.1.2": [
    {
      tipo: "cruzada",
      ref: "1Pe 1:6",
      texto:
        "Pedro escreve a mesma coisa com outra imagem: a provação entristece «por um pouco de tempo» e não é o fim da história.",
      fonte: "Tradução Brasileira (1917), Tg 1.2 e 1Pe 1.6",
    },
  ],

  "REV.21.4": [
    {
      tipo: "cruzada",
      ref: "Is 25:8",
      texto:
        "A cena retoma Isaías: Deus «aniquilará a morte para sempre» e enxugará as lágrimas de todos os rostos.",
      fonte: "Tradução Brasileira (1917), Ap 21.4 e Is 25.8",
    },
  ],
};

/** Notas de um versículo, ou lista vazia. */
function notasDoVerso(livro, capitulo, verso) {
  return NOTAS_VERSO[livro + "." + capitulo + "." + verso] || [];
}

/** Todos os versículos com nota de um capítulo: [{ verso, notas }]. */
function versosComNota(livro, capitulo) {
  var prefixo = livro + "." + capitulo + ".";
  return Object.keys(NOTAS_VERSO)
    .filter(function (k) { return k.indexOf(prefixo) === 0; })
    .map(function (k) { return { verso: Number(k.slice(prefixo.length)), notas: NOTAS_VERSO[k] }; })
    .sort(function (a, b) { return a.verso - b.verso; });
}

function totalNotasVerso() {
  return Object.keys(NOTAS_VERSO).length;
}
