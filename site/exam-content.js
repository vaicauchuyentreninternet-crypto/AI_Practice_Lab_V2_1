// Browser distributions from markdown-it 15.0.3 and KaTeX 0.19.1 (licenses in vendor/).
import MarkdownIt from './vendor/markdown-it.mjs';
import katex from './vendor/katex.mjs';
import {examSvg, svgBlock} from './exam-svg.js';

const md = new MarkdownIt({html: false, breaks: true});
const whitespace = /\s/;

function inlineMath(state, silent) {
  const start = state.pos;
  const source = state.src;
  const opening = source.startsWith('$$', start) ? '$$' : source[start] === '$' ? '$' :
    source.startsWith('\\(', start) ? '\\(' : source.startsWith('\\[', start) ? '\\[' : '';
  if (!opening) return false;
  const closing = opening === '\\(' ? '\\)' : opening === '\\[' ? '\\]' : opening;
  const from = start + opening.length;
  if (opening === '$' && whitespace.test(source[from] ?? ' ')) return false;
  for (let end = from; end < state.posMax; end++) {
    if (opening === '$' && source[end] === '\n') return false;
    if (source.startsWith(closing, end)) {
      if (opening === '$' && (source[end + 1] === '$' || /\d/.test(source[end + 1] ?? ''))) return false;
      const formula = source.slice(from, end).trim();
      if (!formula) return false;
      if (!silent) {
        const token = state.push('exam_math', '', 0);
        token.content = formula;
        token.meta = {displayMode: opening === '$$' || opening === '\\['};
      }
      state.pos = end + closing.length;
      return true;
    }
    if (source[end] === '\\') end++;
  }
  return false;
}

function blockMath(state, start, end, silent) {
  const line = index => state.src.slice(state.bMarks[index] + state.tShift[index], state.eMarks[index]);
  const first = line(start);
  const closing = first.startsWith('$$') ? '$$' : first.startsWith('\\[') ? '\\]' : '';
  if (!closing || state.sCount[start] - state.blkIndent >= 4) return false;
  const tail = first.slice(2).trimEnd();
  if (tail && !tail.endsWith(closing)) return false;
  let last = start;
  const lines = [];
  if (tail) lines.push(tail.slice(0, -2));
  else {
    while (++last < end && !line(last).trimEnd().endsWith(closing)) lines.push(line(last));
    if (last === end) return false;
    lines.push(line(last).trimEnd().slice(0, -2));
  }
  const formula = lines.join('\n').trim();
  if (!formula) return false;
  if (silent) return true;
  const token = state.push('exam_math', '', 0);
  token.content = formula;
  token.meta = {displayMode: true};
  state.line = last + 1;
  return true;
}

md.inline.ruler.before('escape', 'exam_math', inlineMath);
md.block.ruler.before('fence', 'exam_math', blockMath, {alt: ['paragraph']});
md.block.ruler.before('html_block', 'exam_svg', svgBlock, {alt: ['paragraph']});
md.renderer.rules.exam_svg = (tokens, index) => examSvg(tokens[index].content);
md.renderer.rules.exam_math = (tokens, index) => {
  const {content, meta} = tokens[index];
  try {
    return katex.renderToString(content, {
      output: 'mathml', displayMode: meta.displayMode, trust: false, strict: 'ignore',
      maxExpand: 100, maxSize: 10,
    });
  } catch {
    return '<code class="exam-math-source">' + md.utils.escapeHtml(content) + '</code>';
  }
};

md.renderer.rules.table_open = () => '<div class="exam-table-scroll" role="region" aria-label="Bảng dữ liệu" tabindex="0"><table>';
md.renderer.rules.table_close = () => '</table></div>\n';
md.renderer.rules.link_open = (tokens, index, options, env, renderer) => env.plainLinks ? '' :
  renderer.renderToken(tokens, index, options);
md.renderer.rules.link_close = (tokens, index, options, env, renderer) => env.plainLinks ? '' :
  renderer.renderToken(tokens, index, options);

const renderImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const image = tokens[index];
  if (env.plainLinks || !image.attrGet('src')?.startsWith('https://upload.wikimedia.org/wikipedia/commons/')) {
    return md.utils.escapeHtml(image.content);
  }
  image.attrSet('loading', 'lazy');
  image.attrSet('referrerpolicy', 'no-referrer');
  return renderImage(tokens, index, options, env, renderer);
};

export const examInline = text => md.renderInline(String(text ?? ''), {plainLinks: true});
export const examContent = text => '<div class="exam-content">' + md.render(String(text ?? '')) + '</div>';
