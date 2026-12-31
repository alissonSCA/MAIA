# Como editar o site (professor)

Site da disciplina: https://alissonsca.github.io/MAIA/

A organização é a mesma do Cálculo para IA: um livro feito com o [Quarto](https://quarto.org/), com os textos em `livro/` e o site gerado na raiz.

## Onde fica cada coisa

- `livro/aula-NN.qmd`: um capítulo por aula. No topo ficam os botões de materiais. Depois vem o texto.
- `livro/interativos/aula-NN.js`: o código dos quadros interativos do capítulo.
- `livro/unidade-N.qmd`, `cronograma.qmd`, `projeto.qmd` e `avaliacao.qmd`: o planejamento.
- `livro/_quarto.yml`: a ordem dos capítulos. Um capítulo novo só aparece depois de entrar nessa lista.
- `materiais/slides/aula-NN.html`: os slides da aula. `base.css`, `base.js`, `navegacao.js` e `lousa.js` são comuns a todos.

## Forma de um capítulo

1. Botões de materiais (`::: {.materiais}`).
2. Parágrafo de abertura, com o que será feito e do que o estudante precisa.
3. Três ou quatro seções numeradas, com dois `::: {.callout-tip title="Exemplo resolvido"}`, um `.callout-warning` (Atenção) e, se ajudar, um `.callout-note` (Pratique).
4. Quadro interativo só quando mexer em algo ajuda a entender.
5. `## Fixação — resolva no caderno`, com cinco questões, e uma frase sobre a próxima aula.

## Slides

Setas avançam e voltam, F abre em tela cheia, e dá para escrever em qualquer lugar: C troca a cor, E liga a borracha, H esconde a barra da lousa. O que for escrito some ao recarregar a página.

## Como o site é atualizado

Um commit que mude `livro/` na `main` aciona a ação "Gerar o livro", que atualiza o site em um ou dois minutos. Mudanças só em `materiais/` são publicadas direto. Para gerar no computador: `bash livro/publicar.sh`.
