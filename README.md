# Exam Rank 02 — treino

Site estático para treinar os exercícios do Exam Rank 02: enunciado, editor, terminal no browser, modo "aprender passo a passo" e modo exame.

Online: https://imtazake.github.io/exam02-trainer/

**Página inicial:** apresenta o site e mostra o progresso por nível (os exercícios passados no treino). Os endereços são `#treino/<id>`, `#aprender/<id>` e `#exame`, por isso dá para partilhar o link de um exercício.

**Idiomas:** português e inglês (botão PT/EN no canto superior direito). A primeira visita segue o idioma do browser. Os textos da interface estão em `src/i18n.js` e os passos em inglês em `src/exercises/steps.en.js`; em inglês o painel mostra só o enunciado original.

**Modo exame:** 3 horas, um exercício aleatório por nível, +25 pontos por cada um que passa (4 níveis, 100 pontos). Cada falha tira tempo ao cronómetro (−2, −4, −8 e depois −15 min) e continuas no mesmo exercício. As regras estão em `src/exam.js`.

Tudo corre no browser, sem servidor:
- **Compilador:** clang compilado para WebAssembly ([@yowasp/clang](https://www.npmjs.com/package/@yowasp/clang)), num Web Worker.
- **Programas:** o `a.out` é um módulo WebAssembly (WASI), corrido noutro Worker com [@bjorn3/browser_wasi_shim](https://www.npmjs.com/package/@bjorn3/browser_wasi_shim). Timeout de 5 s; Ctrl+C pára.
- **Terminal:** xterm.js com uma shell simulada (`src/shell.js`): `gcc`, `./a.out`, `| cat -e`, `&&`, `ls`, `cat`, `rm`, `grademe`, histórico e Tab.
- **Editor:** CodeMirror 6 com modo vim opcional. O código é guardado no `localStorage`.

## Correr

```bash
npm install
npm run dev
```

Build estático (para GitHub Pages, Netlify, Vercel…): `npm run build` → pasta `dist/`.

A primeira visita descarrega o compilador (~100 MB; ~50 MB com compressão do servidor). Depois fica em cache.

## Exercícios

Os 58 exercícios do Exam Rank 02 (12 + 20 + 15 + 11), cada um com o enunciado original (`src/exercises/subjects.js`), um resumo em português, passos para aprender e testes.

## Adicionar um exercício

No ficheiro do nível (`src/exercises/level1.js` a `level4.js`), junta um objeto com:
- `id`, `level`, `file`, `allowed`, `kind` (`'program'` ou `'function'`);
- `subject` (HTML), `starter` (código inicial);
- `tests` (lista de listas de argumentos) e `ref(args)` (a saída esperada, calculada em JS);
- para funções: `testMain` (um `main.c` que chama a função e escreve o resultado);
- `steps` (os passos do modo aprender: `{ title, body }`);
- `extraFiles` (opcional): ficheiros dados no diretório, como o `ft_list.h`.

O enunciado original junta-se com `python3 tools/add-subject.py <id> <ficheiro.txt>`, e a solução de referência vai para `tools/solutions/<id>.c` (para o `npm run check`).

## Verificar os testes

`npm run check` compila as soluções de referência de `tools/solutions/` com o gcc do sistema e confirma que a saída de cada teste é igual à de `ref(args)`.

## Limitações

- Não há valgrind, e escrever fora de um array dentro da memória do programa não dá segfault (só acessos fora da memória toda).
- O compilador gera WebAssembly de 32 bits. Para se comportar como o Linux de 64 bits do exame, o código é reescrito antes de compilar: `long` passa a `long long` e `%ld` a `%lld` (`src/lp64.js`). Os ponteiros e o `size_t` continuam a ter 4 bytes.
- O aviso `-Wdeprecated-non-prototype` do clang está desligado, porque o gcc do exame aceita `int (*cmp)()` (usado no `ft_list_remove_if`).
- O compilador é o clang, não o gcc: os avisos de `-Wall -Wextra -Werror` são quase iguais, mas não idênticos.
- A correção corre no browser, por isso não serve para avaliação "a sério".
