import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {parseExams} from '../site/ai20k-catalog.js';
import {examContent, examInline} from '../site/exam-content.js';

const occurrences = (value, expression) => [...value.matchAll(expression)].length;

test('formats inline and display math, tables and code together', () => {
  const html = examContent(String.raw`Cho $f(x) = (2x + 1)^3$. Tính $f'(1)$.

| Giá trị | Kết quả |
| --- | --- |
| $x^2$ | 4 |

$$
\frac{1}{2}
$$

~~~python
price = "$4"
~~~`);
  assert.equal(occurrences(html, /<math\b/g), 4);
  assert.match(html, /<msup>/);
  assert.match(html, /<math[^>]+display="block"/);
  assert.match(html, /<table>\s*<thead>[\s\S]*<tbody>[\s\S]*<\/table>/);
  assert.match(html, /<pre><code class="language-python">price = &quot;\$4&quot;/);
  assert.match(examInline(String.raw`\(x^2\) và $x = $ số giao dịch`), /<msup>/);
  assert.equal(examContent(12.5), '<div class="exam-content"><p>12.5</p>\n</div>');
});

test('keeps examples inert and avoids interactive links inside options', () => {
  const html = examContent(String.raw`<img src=x onerror=alert(1)>
[Liên kết](javascript:alert%281%29)
![Mẫu](https://example.invalid/track.svg)
$\href{https://example.invalid}{x}$
`);
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<(img|a)\b/);
  assert.doesNotMatch(examInline('[Tài liệu](https://example.com)'), /<a\b/);
  assert.match(examInline('$5 và $10'), /\$5 và \$10/);
  assert.match(examInline('`a$b$c`'), /<code>a\$b\$c<\/code>/);
});

test('audits displayed authored content across the 720 pinned source questions', {
  skip: !process.env.AI20K_SOURCE_HTML,
}, t => {
  const papers = parseExams(readFileSync(process.env.AI20K_SOURCE_HTML, 'utf8'));
  let fields = 0, tables = 0, math = 0, blocks = 0;
  for (const {questions} of papers) for (const q of questions) {
    const htmlFields = [
      ...[q.prompt, q.explanation, q.long, q.model_answer, ...Object.values(q.distractors ?? {})]
        .filter(Boolean).map(examContent),
      ...(q.options ?? []).map(o => examInline(o.text)),
      ...(q.rubric ?? []).map(r => examInline(r.criterion)),
    ];
    for (const html of htmlFields) {
      assert.doesNotMatch(html, /class="exam-math-source"/, q.id);
      fields++;
      tables += occurrences(html, /<table>/g);
      math += occurrences(html, /<math\b/g);
      blocks += occurrences(html, /<pre>/g);
    }
  }
  assert.equal(papers.length, 18);
  assert.equal(papers.reduce((sum, paper) => sum + paper.questions.length, 0), 720);
  assert(tables > 700 && math > 9000 && blocks > 600);
  t.diagnostic(`${fields} fields, ${tables} tables, ${math} math expressions, ${blocks} code blocks`);
});
