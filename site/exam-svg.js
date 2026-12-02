const namespace = 'http://www.w3.org/2000/svg';
const tags = new Set('svg text rect line circle g path tspan polyline marker defs polygon ellipse'.split(' '));
const attributes = new Set(('viewBox x y x1 y1 x2 y2 cx cy r rx ry d points width height ' +
  'font-size text-anchor stroke-width fill-opacity opacity stroke-opacity stroke-dasharray ' +
  'font-weight font-family refX refY markerWidth markerHeight orient transform aria-label').split(' '));
const colour = /^(?:#[\da-f]{3,8}|[a-z]+)$/i;
const fragment = /^[a-z][\w-]*$/i;
let diagramNumber = 0;

export function svgBlock(state, start, end, silent) {
  if (state.sCount[start] - state.blkIndent >= 4) return false;
  const lines = [];
  for (let i = start; i < end; i++) {
    const line = state.src.slice(state.bMarks[i] + state.tShift[i], state.eMarks[i]);
    if (i === start && !/^<svg(?:\s|>)/.test(line)) return false;
    lines.push(line);
    if (!/<\/svg>\s*$/.test(line)) continue;
    if (!silent) {
      state.push('exam_svg', '', 0).content = lines.join('\n');
      state.line = i + 1;
    }
    return true;
  }
  return false;
}

export function examSvg(source) {
  if (typeof DOMParser === 'undefined') return '';
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
  if (parsed.namespaceURI !== namespace || parsed.localName !== 'svg') return '';
  const prefix = 'apl-diagram-' + ++diagramNumber + '-';

  function copy(node) {
    const target = document.createElementNS(namespace, node.localName);
    for (const {name, value} of node.attributes) {
      if (attributes.has(name) || ((name === 'fill' || name === 'stroke') && colour.test(value))) {
        target.setAttribute(name, value);
      } else if (name === 'id' && fragment.test(value)) {
        target.setAttribute(name, prefix + value);
      } else if (name === 'marker-end') {
        const match = /^url\(#([a-z][\w-]*)\)$/i.exec(value);
        if (match) target.setAttribute(name, 'url(#' + prefix + match[1] + ')');
      }
    }
    for (const child of node.childNodes) {
      if (child.nodeType === 3) target.append(child.textContent);
      if (child.namespaceURI === namespace && tags.has(child.localName)) target.append(copy(child));
    }
    return target;
  }

  const diagram = copy(parsed);
  diagram.classList.add('exam-diagram');
  diagram.setAttribute('role', 'img');
  if (!diagram.hasAttribute('aria-label')) diagram.setAttribute('aria-label', 'Hình minh họa');
  return diagram.outerHTML;
}
