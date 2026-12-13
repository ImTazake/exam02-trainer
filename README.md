# Exam Rank 02 — treino

Site estático para treinar os exercícios do Exam Rank 02: enunciado, editor, terminal no browser, modo "aprender passo a passo" e modo exame.

> Projeto não oficial, feito por um aluno, sem ligação à 42. Os enunciados originais (`src/exercises/subjects.js`) pertencem à 42; as traduções, explicações e soluções foram escritas para este projeto.

Online: https://imtazake.github.io/exam02-trainer/

**Página inicial:** apresenta o site e mostra o progresso por nível (os exercícios passados no treino). Os endereços são `#treino/<id>`, `#aprender/<id>`, `#exame` e `#trilha` (ou `#trilha/<lição>`), por isso dá para partilhar o link de um exercício.

**Idiomas:** português e inglês (botão PT/EN no canto superior direito). A primeira visita segue o idioma do browser. Os textos da interface estão em `src/i18n.js` e os passos do modo aprender em `src/exercises/steps.pt.js` e `src/exercises/steps.en.js`; os enunciados traduzidos estão em `src/exercises/subjects.pt.js`. Em português o painel mostra a tradução, com um botão para ver o original em inglês (o do exame real); em inglês mostra só o original.

**grademe:** corre os testes fixos de cada exercício e mais 15 aleatórios, diferentes de cada vez (`src/exercises/random.js`), por isso não dá para decorar os testes. Nos exercícios que podem usar `malloc`/`free`, a memória é vigiada (`src/guard.js`): `free` duas vezes ou de um ponteiro inválido dá FAILURE; escrever para lá do fim de um bloco dá FAILURE no treino mas no exame é só um aviso (a moulinette muitas vezes não o apanha); um leak só aparece como aviso no treino (não conta para a nota). Um bloco novo vem cheio de lixo, por isso esquecer o `'\0'` nota-se logo. Quando o grademe falha (no treino e no exame, como no exame real) fica um trace em `~/traces/<n>-<exercício>.trace` com o comando para repetir o teste, o output esperado e o teu; o botão «trace» mostra-os lado a lado com a primeira diferença marcada (`src/trace.js`). No treino, quando um teste falha, aparece também uma dica com a causa provável (falta o `\n`, espaços, maiúsculas, número de argumentos errado, string vazia, limites do int...; `src/hints.js`).

**Treino:** botão «aleatório» para um exercício do mesmo nível (os que ainda não passaste e os que falhaste mais saem mais vezes). O `grademe` também corre com Ctrl+Enter (⌘+Enter no Mac). O botão «próximo» leva ao exercício seguinte que ainda não fizeste (primeiro no mesmo nível, depois nos seguintes; com todos feitos, a um que esteja para rever ou, se não houver, ao que praticaste menos vezes). No modo aprender, depois do último passo vem um **teste rápido**: duas perguntas de escolha múltipla sobre o exercício, com as opções por ordem aleatória e uma explicação a cada resposta. Não conta para o progresso. Aí aparece o botão «próximo: <exercício>» para esse exercício. Depois de passares um exercício aparece uma solução de referência no fim do enunciado (`src/solutions/`, escritas ao estilo da Norm e só com as funções permitidas). Cada exercício tem um cronómetro que pára quando passas; o melhor tempo fica guardado. No modo «aprender passo a passo» não há cronómetro: o tempo lá não conta e passar com ajuda não bate recordes.

**Trilha de conceitos (`#trilha`):** um caminho único, pela ordem em que as coisas se aprendem melhor (não pelos níveis do exame), dividido em 8 unidades: primeiros passos, letras, números, procurar e comparar, palavras, memória e arrays, bits, e listas, ponteiros e recursão. Há 70 lições com desafio, uma por ferramenta, incluindo as pequenas que os exercícios dão por sabidas: escrever um carácter ou uma string de uma vez, saltar espaços, `put_nbr`, `atoi` completo (espaços e sinal), `printf`/`atoi` quando são permitidas, a tabela `seen[256]`, devolver um ponteiro ou `NULL`, cada argumento numa linha, Euclides, primos, bases, contar para cima ou para baixo, encher uma string do fim (`itoa`), `char **`, ponteiros para funções, `void *`, apagar nós a meio de uma lista, grelhas com `t_point`, flood fill… Cada uma tem uma explicação curta, um exemplo e um mini-desafio de 3 a 10 linhas num editor pequeno, compilado e testado ali mesmo (com `-Wall -Wextra -Werror`). Mostra ✓/✗ por teste e, nos que falham, o esperado e o teu com os espaços (·) e fins de linha ($) à vista; depois de uma tentativa falhada ou de acertares dá para ver uma solução. Cada um dos 58 exercícios aparece no caminho assim que todas as peças de que precisa foram dadas, e de vez em quando há um **teste** maior que junta o que já aprendeste, por exemplo um «mini split» antes do `ft_split` e «pintar e contar uma zona» antes do `flood_fill` (o último é o teste final). A trilha vai **por ordem**: o que vem depois do passo onde estás fica trancado. Os exercícios do exame também são passos obrigatórios e só contam quando os passas depois de os abrir a partir da trilha (`trailex:<exercício>`); tê-los feito no treino não chega. Os exercícios abertos a partir da trilha aparecem só com o enunciado, como no exame, com uma barra «Voltar à trilha» que passa a «Continuar a trilha» quando os passas. Cada unidade acaba num **mini-exame**: 2 exercícios dessa unidade ao acaso, 40 minutos, e o `grademe` só diz SUCCESS ou FAILURE, sem dicas nem solução (`trun`, `texam:<unidade>`); a unidade seguinte só abre quando o passas, e aparece um ecrã de unidade concluída (`tunit:<unidade>`). No fim de tudo há um **exame final**: um exercício de cada nível, escolhido ao acaso, 3 horas, com as mesmas regras (`texam:final`); passá-lo dá o ecrã «Trilha concluída!». Depois de passares uma lição, **Enter** leva-te ao passo seguinte. Numa lição, a solução não aparece logo: depois da 1.ª falha vês o esqueleto, depois da 2.ª metade, e a solução inteira só depois da 3.ª (`tfail:<lição>`). O mapa abre no passo onde estás e as unidades acabadas ficam encolhidas (clica no cabeçalho para as abrir). A barra no topo de cada lição mostra o caminho até ao fim da unidade. Em 12 lições (percorrer uma string, copiar com `\0`, ponteiros, inverter no sítio, `itoa`, `char **`, ler e ligar bits, listas, `t_list **`, apagar nós a meio e recursão numa grelha) há um **desenho passo a passo** em SVG, com ◀ ▶ e uma frase por passo (`src/diagrams.js`). Cada lição e cada exercício tem uma dificuldade (1 a 5) e diz se é de **Números**, **Lógica** ou dos dois (também aparece debaixo do título de cada exercício no treino). No computador o caminho serpenteia; no telemóvel é uma linha reta, e o botão «Trilha» também está no cabeçalho. As lições estão em `src/trail/lessons.js`, `src/trail/more.js` e `src/trail/tools.js` (texto em PT e EN, testes, `ref` e solução), a ordem em `TRAIL` (`lessons.js`) e as classificações dos exercícios em `src/trail/ratings.js`; o progresso fica em `trail:<lição>` e o código em `tcode:<lição>`.

**Atividade (página inicial):** dias seguidos a praticar (e o recorde), dias de prática, a percentagem de `grademe` que passam, um mapa de atividade por dia (52 semanas no computador, 26 no telemóvel) e, com dois exames ou mais, a evolução dos pontos. Cada `grademe` fica registado por dia (`activity`); os dias anteriores a isto são reconstruídos a partir das datas já guardadas (passagens, traces e exames).

**Erros de compilação no editor:** depois de cada `gcc` ou `grademe`, os erros e avisos do compilador sobre o teu ficheiro ficam sublinhados na linha certa, com um ponto na margem e a mensagem ao passar o rato (ou tocar). Editar a linha tira a marca. Enquanto houver erros, o código volta a ser verificado sozinho (com as mesmas opções da última compilação, sem a mostrar no terminal) cada vez que paras de escrever, por isso um erro corrigido noutra linha (por exemplo, declarar a variável lá em cima) também sai. O `\n`, `\t`, `\0` e as outras sequências de escape aparecem a negrito e com outra cor dentro das strings.

**Definições:** o botão ⚙ no cabeçalho abre uma janela com o tamanho da letra (editor e terminal), o tema do editor (igual ao site, escuro, claro, exame com as cores do vim, fósforo, noite, papel, alto contraste, néon, floresta ou gelo; o `\n` e as outras sequências de escape destacam-se em todos), o tema do terminal (igual ao site, escuro, claro, exame a preto e branco, fósforo verde ou noite) e as ajudas do editor, que se podem desligar: indentar ao fazer `grademe`, marcas de erro no editor, verificar ao parar de escrever e a barra de teclas no telemóvel. Ficam guardadas no browser (`settings` no localStorage, só o que difere do padrão).

**Indentação:** o Tab insere um tab com largura de 4, como na Norm. Ao correr o `grademe`, o código é indentado primeiro (`src/reindent.js`: um tab por nível, chavetas ao nível do `if`/`while`, corpo sem chavetas um nível para dentro); só muda o espaço no início das linhas e Ctrl+Z desfaz. Enquanto escreves, o editor segue as mesmas regras: a linha nova depois de Enter fica no nível certo e um `{`, `}` ou `else` escrito no início da linha passa logo para o nível certo (um `{` debaixo de um `while (…)` alinha com o `while`). No telemóvel, o Enter também indenta a linha nova e há uma barra de teclas por cima do editor com ⇥ / ⇤ e os símbolos de C ({ } ( ) ; …).

**Lista de exercícios (no computador):** tem uma caixa para procurar, mostra quantos exercícios de cada nível já passaste, a marca de cada um (✓ passado, ↻ para rever) e o teu melhor tempo. Escolhe-se com o rato ou com as setas e Enter. No telemóvel e no tablet fica a lista do sistema.

**Tamanho das partes (no computador):** a barra entre o enunciado e o editor e a barra entre o editor e o terminal arrastam-se com o rato (ou com as setas, depois de as selecionar com Tab). O tamanho fica guardado; duplo clique numa barra repõe o original.

**Página inicial:** além do progresso por nível, mostra os exercícios «para relembrar» (revisão espaçada: um exercício passado volta ao fim de 1, 3, 7, 14, 30 e 60 dias), os mais falhados (no treino e nos exames), o histórico de exames e botões para exportar e importar o progresso num ficheiro JSON.

**A solução a correr (aprender):** no modo «Aprender passo a passo» de cada um dos 58 exercícios há uma secção «Ver a solução a correr, passo a passo». Mostra o algoritmo num exemplo curto: as strings com os índices e os ponteiros, as variáveis, os bits, as listas e grelhas, o que vai saindo no `stdout` e o `return`, com ◀ ▶ e uma frase por passo. Só existe fora dos exames: no modo exame e nos exames da trilha só há o enunciado. As simulações estão em `src/exdiagrams.js` e o desenho em `src/diagrams.js`.

**Debaixo do enunciado (treino):** três testes do `grademe` com o comando e a saída esperada (com `cat -e`), o main de teste nos exercícios de função, e uma lista «Antes do grademe» para marcar. Não aparece nos exames.

**Código a cores:** os blocos de código das lições, dos passos e das soluções têm as cores do editor (`src/codehl.js`, com o mesmo analisador de C); nos exemplos de terminal, o comando e o resultado destacam-se.

**Terminal:** imita o do exame. O código fica em `~/rendu/<exercício>/` e o enunciado em `~/subjects/<exercício>/subject.en.txt` (e `subject.pt.txt`); há `cd`, `ls`, `cat`, `pwd`, e `examshell` mostra o estado do exame e onde estão os ficheiros. `man` mostra os manuais, em inglês como no exame: as funções que os enunciados permitem (`write`, `malloc`/`free`/`realloc`, `atoi`, `printf`, `exit`), as que os exercícios imitam (`strlen`, `strcpy`, `strcmp`, `strdup`, `strspn`/`strcspn`, `strpbrk`), `ascii` e `operator` (precedência). Abre num paginador como o `less` (espaço e `b` mudam de página, `/` procura, `n` repete, `q` sai); `man 3 printf` escolhe a secção e `man write | cat -e` mostra tudo de uma vez. As páginas estão em `src/man.js`.

**Tema:** escuro ou claro (botão ao lado de PT/EN); a primeira visita segue o tema do sistema.

**Offline:** um service worker (`src/sw.template.js`, gerado para `dist/sw.js` no build) guarda o site e o compilador no browser. A partir da segunda visita abre logo e funciona sem internet; o site também se pode instalar como app.

**Modo exame:** 3 horas, um exercício aleatório por nível, +25 pontos por cada um que passa (4 níveis, 100 pontos). Cada falha tira tempo ao cronómetro (−2, −4, −8 e depois −15 min) e continuas no mesmo exercício. As regras estão em `src/exam.js`.

Tudo corre no browser, sem servidor:
- **Compilador:** clang compilado para WebAssembly ([@yowasp/clang](https://www.npmjs.com/package/@yowasp/clang)), num Web Worker.
- **Programas:** o `a.out` é um módulo WebAssembly (WASI), corrido noutro Worker com [@bjorn3/browser_wasi_shim](https://www.npmjs.com/package/@bjorn3/browser_wasi_shim). Timeout de 5 s; Ctrl+C pára.
- **Terminal:** xterm.js com uma shell simulada (`src/shell.js`): `gcc`, `./a.out`, `| cat -e`, `&&`, `ls`, `cat`, `rm`, `grademe`, `man`, histórico e Tab.
- **Editor:** CodeMirror 6 com modo vim opcional. O código é guardado no `localStorage`.

## Correr

```bash
npm install
npm run dev
```

Build estático (para GitHub Pages, Netlify, Vercel…): `npm run build` → pasta `dist/`.

A primeira visita descarrega o compilador (~100 MB; ~50 MB com compressão do servidor). Depois fica guardado pelo service worker.

## Exercícios

Os 58 exercícios do Exam Rank 02 (12 + 20 + 15 + 11), cada um com o enunciado original (`src/exercises/subjects.js`) e a sua tradução (`src/exercises/subjects.pt.js`), um resumo em português, passos para aprender e testes.

## Adicionar um exercício

No ficheiro do nível (`src/exercises/level1.js` a `level4.js`), junta um objeto com:
- `id`, `level`, `file`, `allowed`, `kind` (`'program'` ou `'function'`);
- `subject` (HTML), `starter` (código inicial);
- `tests` (lista de listas de argumentos) e `ref(args)` (a saída esperada, calculada em JS);
- para funções: `testMain` (um `main.c` que chama a função e escreve o resultado);
- `extraFiles` (opcional): ficheiros dados no diretório, como o `ft_list.h`.

O enunciado original junta-se com `python3 tools/add-subject.py <id> <ficheiro.txt>`, a solução de referência vai para `src/solutions/<id>.c` e o gerador de testes aleatórios para `src/exercises/random.js`. Os passos do modo aprender vão para `src/exercises/steps.pt.js` e `src/exercises/steps.en.js` (normalmente: a ideia, os casos que apanham, passo a passo, juntar e testar; podem usar `<table class="walk">` e caixas `<div class="box tip">` / `<div class="box trap">`) as perguntas do teste rápido para `src/exercises/quiz.pt.js` e `src/exercises/quiz.en.js` (a primeira opção é a certa; a página baralha-as) e a tradução do enunciado para `src/exercises/subjects.pt.js` (os exemplos ficam iguais aos do original).

## Verificar os testes

`npm run check` compila as soluções de referência de `src/solutions/` com o gcc do sistema e confirma, para cada exercício:
- que a saída de cada teste fixo e de 300 testes aleatórios (`RANDOM_TESTS=n` para mudar) é igual à de `ref(args)`;
- que a solução não tem erros de memória nem leaks (com o mesmo `src/guard.js` do site);
- que a solução só usa as funções permitidas pelo enunciado;
- que há o mesmo número de passos em português e em inglês;
- que cada exercício tem teste rápido, com as mesmas perguntas e o mesmo número de opções nas duas línguas;
- que cada lição da trilha tem texto nas duas línguas, que a sua solução passa nos testes da lição e que o código inicial não passa, que cada exercício aparece uma vez na trilha e tem dificuldade, e que um teste só junta lições que vêm antes dele.

`npm run e2e` (depois de `npm run build`) abre o site no Chromium e usa-o como uma pessoa: passa e falha o `grademe` (com dica e trace), começa um exame, percorre o modo aprender, muda de idioma, confirma que os 58 enunciados aparecem iguais ao original no computador e que nada sai do ecrã no telemóvel. Precisa do Chromium do Playwright (`npx playwright install chromium`). Os testes estão em `tests/e2e.mjs`.

`npm test` corre os dois. No GitHub, o workflow corre os dois antes de cada publicação, e o site só é publicado se passarem.

## Limitações

- Não há valgrind. O `grademe` apanha escritas para lá do fim de blocos do `malloc` (só nos exercícios que o permitem), mas escrever fora de um array na stack não dá segfault (só acessos fora da memória toda).
- Em WebAssembly o endereço 0 é memória normal, por isso o código é compilado com `-fsanitize=null -fsanitize-trap=null`: usar um ponteiro NULL dá `Segmentation fault`, como no exame. Só se apanha o acesso ao próprio NULL (`*p`, `p->x`); `p[5]` com `p` NULL não é apanhado.
- O compilador gera WebAssembly de 32 bits. Para se comportar como o Linux de 64 bits do exame, o código é reescrito antes de compilar: `long` passa a `long long` e `%ld` a `%lld` (`src/lp64.js`). Os ponteiros e o `size_t` continuam a ter 4 bytes.
- O aviso `-Wdeprecated-non-prototype` do clang está desligado, porque o gcc do exame aceita `int (*cmp)()` (usado no `ft_list_remove_if`).
- O compilador é o clang, não o gcc: os avisos de `-Wall -Wextra -Werror` são quase iguais, mas não idênticos.
- A correção corre no browser, por isso não serve para avaliação "a sério".
