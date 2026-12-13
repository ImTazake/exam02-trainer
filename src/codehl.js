// Colours the code blocks (<pre>) of the lessons and the steps like the editor does,
// with the editor's own C parser. Shell examples ("gcc …", "./a.out … → result") and
// before → after examples get a lighter treatment: the command and the result stand out.

import { highlightCode, tagHighlighter, tags } from '@lezer/highlight';
import { cppLanguage } from '@codemirror/lang-cpp';
import { mountDiagrams } from './diagrams.js';

const HL = tagHighlighter([
  { tag: [tags.keyword, tags.controlKeyword, tags.modifier, tags.operatorKeyword], class: 'hl-kw' },
  { tag: [tags.typeName, tags.standard(tags.typeName)], class: 'hl-type' },
  { tag: tags.escape, class: 'hl-esc' },
  { tag: [tags.string, tags.character], class: 'hl-str' },
  { tag: [tags.number, tags.bool, tags.null], class: 'hl-num' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], class: 'hl-com' },
  { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName))], class: 'hl-fn' },
  { tag: [tags.processingInstruction, tags.meta], class: 'hl-meta' },
  { tag: tags.propertyName, class: 'hl-prop' },
]);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function cHtml(code) {
  let out = '';
  highlightCode(code, cppLanguage.parser.parse(code), HL,
    (text, cls) => { out += cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text); },
    () => { out += '\n'; });
  return out;
}

// "command     →  result" / "before  →  after"
function exampleHtml(code) {
  return code.split('\n').map((line) => {
    const m = line.match(/^(.*?)(\s*→\s*)(.*)$/);
    const left = m ? m[1] : line;
    let html = esc(left);
    if (/^(gcc|cc|\.\/)/.test(left)) {
      html = html.replace(/^(\S+)/, '<span class="hl-cmd">$1</span>').replace(/(\| cat -e)/, '<span class="hl-pipe">$1</span>');
    }
    return m ? `${html}<span class="hl-arrow">${m[2]}</span><span class="hl-out">${esc(m[3])}</span>` : html;
  }).join('\n');
}

const isExample = (code) => code.includes('→') || /^(gcc|cc|\.\/)/m.test(code);

/** Colour every plain <pre> under root (those with markup inside are left alone). */
export function highlightPres(root) {
  for (const pre of root.querySelectorAll('pre')) {
    if (pre.dataset.hl || pre.className || pre.children.length || pre.closest('.cmp, .tests, .mock')) continue;
    const code = pre.textContent;
    pre.innerHTML = isExample(code) ? exampleHtml(code) : cHtml(code);
    pre.dataset.hl = '1';
  }
}

/** Keep colouring the code blocks (and drawing the diagrams) the app renders from now on. */
export function watchCodeBlocks(root = document.body) {
  let queued = false;
  const run = () => { queued = false; highlightPres(root); mountDiagrams(root); };
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(run); } })
    .observe(root, { childList: true, subtree: true });
  run();
}
