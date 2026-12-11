// Likely causes of a failed grademe test, shown in practice mode under the test that failed.
// Returns at most two hints: what is wrong with the output, then what is special about the test.
import { t } from './i18n.js';

const squash = (s) => s.replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').trim();

/**
 * @param opts.expected  expected stdout (undefined when the program crashed or timed out)
 * @param opts.got       obtained stdout
 * @param opts.args      the test's arguments
 * @param opts.exercise  the exercise (kind 'program' or 'function')
 */
export function hintsFor({ expected, got, args, exercise }) {
  const out = [];
  if (expected !== undefined && got !== undefined) {
    if (got === '' && expected !== '') out.push(t('hint.nothing'));
    else if (got + '\n' === expected) out.push(t('hint.missingNl'));
    else if (got === expected + '\n') out.push(t('hint.extraNl'));
    else if (expected === '\n' && exercise.kind === 'program') out.push(t('hint.onlyNl'));
    else if (squash(got) === squash(expected)) out.push(t('hint.spaces'));
    else if (got.toLowerCase() === expected.toLowerCase()) out.push(t('hint.case'));
    else if (got && expected.startsWith(got)) out.push(t('hint.cut'));
    else if (expected && got.startsWith(expected)) out.push(t('hint.tooMuch'));
  }
  // What is special about this test (program arguments, or the values given to the function).
  if (/(^|[^0-9])-?214748364[78]($|[^0-9])/.test(args.join(' '))) out.push(t('hint.intLimits'));
  else if (exercise.kind === 'program' && args.length === 0) out.push(t('hint.noArgs'));
  else if (args.some((a) => a === '')) out.push(t('hint.emptyStr'));
  else if (args.some((a) => a !== '' && /^[ \t]+$/.test(a))) out.push(t('hint.onlySpaces'));
  else if (exercise.kind === 'program' && expected === '\n' && args.length > 1) out.push(t('hint.manyArgs', args.length));
  else if (args.some((a) => a.includes('\t'))) out.push(t('hint.tabs'));
  return out.slice(0, 2);
}
