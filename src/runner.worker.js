// Runs one compiled WASI program. The main thread terminates this worker on timeout.
import { WASI, File, OpenFile, ConsoleStdout } from '@bjorn3/browser_wasi_shim';

onmessage = async ({ data }) => {
  const { wasm, args } = data;
  const stdout = new ConsoleStdout((b) => postMessage({ type: 'out', fd: 1, bytes: b.slice() }));
  const stderr = new ConsoleStdout((b) => postMessage({ type: 'out', fd: 2, bytes: b.slice() }));
  const stdin = new OpenFile(new File(new Uint8Array()));
  const wasi = new WASI(args, [], [stdin, stdout, stderr]);
  try {
    const module = await WebAssembly.compile(wasm);
    const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });
    const code = wasi.start(instance);
    postMessage({ type: 'exit', code: code ?? 0 });
  } catch (e) {
    if (typeof e?.code === 'number') postMessage({ type: 'exit', code: e.code });
    else postMessage({ type: 'crash', message: String(e?.message || e) });
  }
};
