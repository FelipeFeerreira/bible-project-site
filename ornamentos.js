/* ornamentos.js — iluminuras desenhadas por código, próprias deste site.
   Rinceaux (ramo que corre em volutas) é o motivo comum dos manuscritos; nada aqui copia uma obra.
   A semente é o livro: cada livro tem o seu desenho e ele não muda entre visitas. */

function sorteio(semente) {
  var s = (semente * 2654435761) >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function num(n) {
  return Math.round(n * 10) / 10;
}

/* Folha de três lobos, com a base em (x, y) e a ponta na direção `ang`. */
function folha(x, y, ang, tam, classe) {
  return '<path class="' + classe + '" transform="translate(' + num(x) + " " + num(y) + ") rotate(" +
    num(ang * 180 / Math.PI) + ") scale(" + Math.round(tam * 10) / 100 + ')" ' +
    'd="M0 0C2-4 3-6 1.5-8 5-8 6-5.5 6-3.5 8-4.5 11-3 13 0 11 3 8 4.5 6 3.5 6 5.5 5 8 1.5 8 3 6 2 4 0 0Z"/>';
}

function flor(x, y, r, petalas, giro, classe) {
  var s = "";
  for (var i = 0; i < petalas; i += 1) {
    var a = giro + i * 2 * Math.PI / petalas;
    s += '<circle class="' + classe + '" cx="' + num(x + Math.cos(a) * r * 0.62) + '" cy="' + num(y + Math.sin(a) * r * 0.62) +
      '" r="' + num(r * 0.42) + '"/>';
  }
  return s + '<circle class="miolo" cx="' + num(x) + '" cy="' + num(y) + '" r="' + num(r * 0.3) + '"/>';
}

/* Voluta: entra em (cx + r·cos a0, cy + r·sin a0) e enrola para dentro no sentido `sent`. */
function voluta(cx, cy, r, a0, sent, voltas, rnd, cores) {
  var passos = Math.round(voltas * 22);
  var total = voltas * 2 * Math.PI;
  var d = "";
  var folhas = "";
  var raio = function (t) { return r * (1 - 0.74 * t); };
  for (var i = 0; i <= passos; i += 1) {
    var t = i / passos;
    var a = a0 + sent * total * t;
    d += (i ? "L" : "M") + num(cx + Math.cos(a) * raio(t)) + " " + num(cy + Math.sin(a) * raio(t));
  }
  var n = Math.round(voltas * 5);
  for (var j = 1; j < n; j += 1) {
    var u = j / n * 0.8;
    var b = a0 + sent * total * u;
    var fora = j % 2 === 1;
    var ang = b + sent * (fora ? 0.75 : 2.3);
    folhas += folha(cx + Math.cos(b) * raio(u), cy + Math.sin(b) * raio(u), ang,
      r * (fora ? 0.3 : 0.22) * (0.9 + rnd() * 0.2) / 1.3, cores[j % cores.length]);
  }
  return '<path class="ramo" d="' + d + '"/>' + folhas +
    flor(cx, cy, r * 0.27, 5 + Math.floor(rnd() * 3), rnd() * 6, cores[Math.floor(rnd() * 2)]);
}

var PIGMENTOS = ["vinho", "azul", "musgo"];

/* Faixa de volutas: arcos alternados por cima e por baixo formam o ramo; cada arco solta uma voluta. */
function ramoCorrido(x, y, quantas, r, rnd, cores) {
  var s = "";
  for (var i = 0; i < quantas; i += 1) {
    var cx = x + r + i * 2 * r;
    var cima = i % 2 === 0;
    s += '<path class="ramo" d="M' + num(cx - r) + " " + y + "A" + r + " " + r + " 0 0 " + (cima ? 1 : 0) + " " + num(cx + r) + " " + y + '"/>';
    s += voluta(cx, y, r * 0.9, 0, cima ? 1 : -1, 1.35, rnd, cores[i % cores.length]);
  }
  return s;
}

function svg(largura, altura, classe, miolo) {
  return '<svg class="orn ' + classe + '" viewBox="0 0 ' + largura + " " + altura + '" aria-hidden="true" focusable="false">' + miolo + "</svg>";
}

/* Cabeça de capítulo: volutas claras sobre campos de cor alternados, entre filetes. */
function ornCabeca(semente) {
  var rnd = sorteio(semente + 1);
  var campos = "";
  for (var i = 0; i < 11; i += 1) {
    campos += '<rect class="' + (i % 2 ? "azul" : "vinho") + '" x="' + (9 + i * 42) + '" y="9" width="42" height="46"/>';
  }
  return svg(480, 64, "orn-cabeca",
    '<rect class="fundo" x="2" y="2" width="476" height="60"/>' + campos +
    '<rect class="filete" x="9" y="9" width="462" height="46"/>' +
    ramoCorrido(9, 32, 11, 21, rnd, [["claro", "claro"], ["claro", "claro"]]));
}

/* Campo de volutas atrás da letra capitular. */
function ornCapitular(semente) {
  var rnd = sorteio(semente + 101);
  var s = '<rect class="campo-cor" x="1" y="1" width="98" height="98"/><rect class="filete-claro" x="5" y="5" width="90" height="90"/>';
  [[27, 27, 0.6, 1], [73, 27, 2.6, -1], [27, 73, -0.6, -1], [73, 73, -2.6, 1]].forEach(function (q) {
    s += voluta(q[0], q[1], 19, q[2], q[3], 1.5, rnd, ["claro", "claro"]);
  });
  return svg(100, 100, "orn-capitular", s);
}

/* Remate de fim de capítulo. */
function ornRemate(semente) {
  var rnd = sorteio(semente + 201);
  var lado = function (sent) {
    var x = 120 + sent * 40;
    return '<path class="ramo" d="M120 34C' + num(120 + sent * 14) + " 60 " + num(120 + sent * 22) + " 50 " + num(x - sent * 18) + ' 30"/>' +
      voluta(x, 30, 18, sent > 0 ? Math.PI : 0, sent, 1.3, rnd, PIGMENTOS) +
      '<path class="ramo" d="M' + num(x + sent * 16) + " 38C" + num(x + sent * 34) + " 54 " + num(x + sent * 52) + " 40 " + num(x + sent * 70) + ' 32"/>' +
      folha(x + sent * 70, 32, sent > 0 ? -0.4 : Math.PI + 0.4, 10, "azul") +
      folha(x + sent * 44, 45, sent > 0 ? 0.9 : Math.PI - 0.9, 7, "musgo") +
      folha(x + sent * 52, 42, sent > 0 ? -1 : Math.PI + 1, 7, "vinho");
  };
  return svg(240, 66, "orn-remate", lado(-1) + lado(1) + flor(120, 32, 9, 6, 0, "vinho"));
}

/* Moldura da página de abertura: barra de cor com volutas que brotam dos cantos. */
function ornMoldura(semente) {
  var rnd = sorteio(semente + 301);
  var canto = function () {
    return '<path class="ramo" d="M38 70C20 84 12 100 12 124S20 160 10 176M70 38C84 20 100 12 124 12S160 20 176 10"/>' +
      '<circle class="papel" cx="38" cy="38" r="31"/>' +
      voluta(38, 38, 30, 0.8, 1, 1.7, rnd, PIGMENTOS) +
      folha(12, 124, 2.4, 9, "azul") + folha(124, 12, -0.8, 9, "azul") +
      folha(17, 92, 2.9, 8, "vinho") + folha(92, 17, -1.3, 8, "vinho") +
      folha(17, 152, 0.3, 7, "musgo") + folha(152, 17, 1.2, 7, "musgo") +
      folha(10, 176, 1.8, 9, "vinho") + folha(176, 10, -0.2, 9, "vinho");
  };
  var barra = '<rect class="barra-cor azul-traco" x="34" y="34" width="332" height="492"/>' +
    '<path class="barra-cor vinho-traco" d="M150 34H250M150 526H250M34 210V350M366 210V350"/>' +
    '<rect class="filete" x="31" y="31" width="338" height="498"/><rect class="filete" x="37" y="37" width="326" height="486"/>' +
    flor(200, 34, 9, 6, 0, "vinho") + flor(200, 526, 9, 6, 0, "vinho") + flor(34, 280, 9, 6, 0, "azul") + flor(366, 280, 9, 6, 0, "azul");
  var cantos = [[1, 1, 0, 0], [-1, 1, 400, 0], [1, -1, 0, 560], [-1, -1, 400, 560]].map(function (c) {
    return '<g transform="translate(' + c[2] + " " + c[3] + ") scale(" + c[0] + " " + c[1] + ')">' + canto() + "</g>";
  }).join("");
  return svg(400, 560, "orn-moldura", barra + cantos);
}

/* Roseta geométrica da capa: arcos entrelaçados, gravação a seco no couro. */
function ornRoseta() {
  var s = '<circle cx="100" cy="100" r="94"/><circle cx="100" cy="100" r="88"/>';
  for (var i = 0; i < 12; i += 1) {
    var a = i * Math.PI / 6;
    s += '<circle cx="' + num(100 + Math.cos(a) * 44) + '" cy="' + num(100 + Math.sin(a) * 44) + '" r="44"/>';
  }
  return svg(200, 200, "orn-roseta", s + '<circle cx="100" cy="100" r="16"/><circle cx="100" cy="100" r="11"/>');
}
