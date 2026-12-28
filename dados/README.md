# Dados do Bible Project

O conteúdo fica aqui, separado da tela, para o app e o jogo usarem o mesmo.

Cada arquivo é um comentário e `var NOME = <JSON puro>;`. Não é `.json` porque a página abre direto do disco, e `file://` não deixa buscar `.json`. Fora do navegador:

```js
import { lerDado, lerTudo } from "./dados/ler.mjs";
const notas = lerDado("NOTAS");
```

## Chaves

Versículo é `LIVRO.CAPITULO.VERSICULO` e capítulo é `LIVRO.CAPITULO`, com o código do livro que está em `tb.js`: `JHN.3.16`, `PSA.23`. A anotação do leitor usa as mesmas chaves.

## Arquivos

**`tb.js`** (`BIBLIA`): Tradução Brasileira, 1917, domínio público. `livros[]` tem `c` (código), `n` (nome), `a` (abreviação) e `caps[capítulo][versículo]`, contando do zero. Não editar à mão.

**`fontes.js`** (`FONTES`): a bibliografia. Cada `id` tem `curto` (o que cabe no rodapé), `autor` (pode ser `null`), `obra`, `ano`, `url` e `licenca`.

**`notas.js`** (`NOTAS`): `tipos` dá o nome de cada tipo; `versos` tem uma lista de notas por versículo.

| Campo | O que é |
|---|---|
| `tipo` | `palavra`, `lugar`, `costume`, `historia`, `contexto` ou `cruzada` |
| `palavra` | opcional; trecho escrito igual no versículo, onde a chamada aparece |
| `resumo` | a linha do pé da página |
| `texto` | a explicação inteira |
| `diverge` | opcional; quem lê de outro jeito |
| `ref` | só em `cruzada`; a passagem, como `Jo 1:1` |
| `fontes` | a citação, abaixo |

**`contextos.js`** (`CONTEXTOS`): por capítulo, `escrito`, `para`, `acontecendo`, `ler` e `fontes`.

**`epoca.js`** (`EPOCA`): `itens[]` com história e leitura da época dos templários. Não é nota nem texto bíblico. Cada item tem `id`, `titulo`, `leitura` (capítulos em que aparece), `texto`, `citacao` opcional (`original`, `lingua`, `traducao`, `tradutor`), `aviso` opcional (o que a fonte não prova) e `fontes`.

**Citação**, em `fontes`: `{ "id": "isbe", "onde": "verbete «Deep»", "url": "…" }`. O `id` existe em `fontes.js`; `onde` é o lugar na obra; `url` leva à página exata, quando há.

## Regras

- Sem fonte, não entra. Divergência entra escrita como divergência.
- Texto simples, sem HTML: cada tela formata do seu jeito.
- `npm test` confere chaves, palavras, referências e fontes.
