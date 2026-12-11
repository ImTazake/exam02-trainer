# Exam Rank 02 — treino

Site estático para treinar os exercícios do Exam Rank 02: enunciado, editor, terminal no browser e modo "aprender passo a passo".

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

## Adicionar um exercício

Em `src/exercises.js`, junta um objeto com:
- `id`, `level`, `file`, `allowed`, `kind` (`'program'` ou `'function'`);
- `subject` (HTML), `starter` (código inicial);
- `tests` (lista de listas de argumentos) e `ref(args)` (a saída esperada, calculada em JS);
- para funções: `testMain` (um `main.c` que chama a função e escreve o resultado);
- `steps` (os passos do modo aprender: `{ title, body }`).

## Limitações

- Não há valgrind, e escrever fora de um array dentro da memória do programa não dá segfault (só acessos fora da memória toda).
- O compilador é o clang, não o gcc: os avisos de `-Wall -Wextra -Werror` são quase iguais, mas não idênticos.
- A correção corre no browser, por isso não serve para avaliação "a sério".
