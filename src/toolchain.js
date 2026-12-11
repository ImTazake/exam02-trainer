// Thin promise wrappers around the compiler and runner workers.

let compiler = null;
let nextId = 1;
const pending = new Map();
let progressListener = () => {};

export function onCompilerProgress(fn) {
  progressListener = fn;
}

function getCompiler() {
  if (compiler) return compiler;
  compiler = new Worker(new URL('./compiler.worker.js', import.meta.url), { type: 'module' });
  compiler.onmessage = ({ data }) => {
    if (data.type === 'progress') return progressListener(data.pct);
    const resolve = pending.get(data.id);
    pending.delete(data.id);
    resolve?.(data);
  };
  return compiler;
}

/** Compile with clang. files: { name: string }. Resolves { code, stderr, produced }. */
export function compile(args, files) {
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    getCompiler().postMessage({ id, args, files });
  });
}

/** Start loading the compiler in the background (first load is ~100 MB, then cached). */
export function warmUp() {
  return compile(['clang', '--version'], {});
}

/**
 * Run a compiled program.
 * onOutput(fd, bytes) is called as output arrives.
 * Resolves { status: 'exit' | 'crash' | 'timeout' | 'killed', code?, message? }.
 * Returns { promise, kill }.
 */
export function run(wasm, args, { onOutput = () => {}, timeoutMs = 3000 } = {}) {
  const worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' });
  let finish;
  const promise = new Promise((resolve) => { finish = resolve; });
  let done = false;
  const end = (result) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    worker.terminate();
    finish(result);
  };
  const timer = setTimeout(() => end({ status: 'timeout' }), timeoutMs);
  worker.onmessage = ({ data }) => {
    if (data.type === 'out') onOutput(data.fd, data.bytes);
    else if (data.type === 'exit') end({ status: 'exit', code: data.code });
    else if (data.type === 'crash') end({ status: 'crash', message: data.message });
  };
  worker.onerror = (e) => end({ status: 'crash', message: e.message });
  worker.postMessage({ wasm, args });
  return { promise, kill: () => end({ status: 'killed' }) };
}

/** Run and collect stdout and stderr as strings. */
export async function runCollect(wasm, args, timeoutMs = 3000) {
  const dec = [new TextDecoder(), new TextDecoder()];
  const text = ['', ''];
  const { promise } = run(wasm, args, {
    timeoutMs,
    onOutput: (fd, bytes) => { if (fd === 1 || fd === 2) text[fd - 1] += dec[fd - 1].decode(bytes, { stream: true }); },
  });
  const result = await promise;
  return { ...result, stdout: text[0], stderr: text[1] };
}
