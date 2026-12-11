// Runs clang (compiled to WebAssembly) off the main thread.
import { runClang } from '@yowasp/clang';

const decoder = () => {
  const d = new TextDecoder();
  let text = '';
  return {
    write: (bytes) => { if (bytes) text += d.decode(bytes, { stream: true }); },
    get text() { return text; },
  };
};

let lastPct = -1;
const fetchProgress = ({ totalLength, doneLength }) => {
  const pct = totalLength ? Math.floor((doneLength / totalLength) * 100) : 0;
  if (pct !== lastPct) { lastPct = pct; postMessage({ type: 'progress', pct }); }
};

onmessage = async ({ data }) => {
  const { id, args, files } = data;
  const out = decoder();
  const err = decoder();
  try {
    const tree = await runClang(args, files, {
      stdout: (b) => out.write(b),
      stderr: (b) => err.write(b),
      fetchProgress,
    });
    const produced = {};
    for (const [name, value] of Object.entries(tree || {})) {
      if (value instanceof Uint8Array && !(name in files)) produced[name] = value;
    }
    postMessage({ type: 'done', id, code: 0, stdout: out.text, stderr: err.text, produced });
  } catch (e) {
    const code = typeof e?.code === 'number' ? e.code : 1;
    const msg = typeof e?.code === 'number' ? '' : `${e?.message || e}\n`;
    postMessage({ type: 'done', id, code, stdout: out.text, stderr: err.text + msg, produced: {} });
  }
};
