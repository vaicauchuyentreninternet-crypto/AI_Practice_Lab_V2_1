"""Local-only teaching, exam privacy and historical-data checks with real Chromium.

Optional: CHROMIUM_PATH=/path/to/chromium and QA_SCREENSHOT_DIR=/absolute/path.
No Python-in-browser download or external service is required by this suite.
"""
import json
import os
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'site/data'
read = lambda name: json.loads((DATA / (name + '.json')).read_text(encoding='utf-8'))
current = {q['id']: q for m in 'ABCD' for q in read(m)}
legacy = read('legacy-options')
old = {rev: {q['id']: q for m in 'ABCD' for q in read(f'revisions/{rev}/{m}')} for rev in (2, 3, 4)}
shots = Path(os.environ.get('QA_SCREENSHOT_DIR', str(ROOT.parent / 'qa')))
shots.mkdir(parents=True, exist_ok=True)
ORDER = [3, 2, 0, 1]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/site/'
checks = []

def passed(label):
    checks.append(label)
    print('PASS', label, flush=True)

def snapshot(pg, filename, width):
    pg.set_viewport_size({'width': width, 'height': 900})
    expect(pg.locator('main')).to_be_visible()
    assert pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), (filename, width, 'horizontal overflow')
    pg.screenshot(path=str(shots / filename), full_page=True)

def seed(pg, q, revision=5, answer=-1, checked=False, mode='practice', policy=None, essay=None):
    order = ORDER if len(q['options']) == 4 else list(reversed(range(len(q['options']))))
    pg.evaluate('''async cfg => {
      const {state, save}=await import('./core.js');
      const {stopClock}=await import('./exam.js'); stopClock();
      const now=Date.now();
      state.session={bankRevision:cfg.revision,mode:cfg.mode,ids:[cfg.id],orders:[cfg.order],
        answers:[cfg.answer],flags:[true],times:[3],checked:cfg.checked?{0:true}:{},weights:{B:100},
        idx:0,start:now,deadline:cfg.mode==='mock'?now+600000:0,opened:0,
        policy:cfg.policy,essay:cfg.essay};
      await save();
    }''', {'id': q['id'], 'revision': revision, 'mode': mode, 'answer': answer,
           'checked': checked, 'order': order, 'policy': policy, 'essay': essay})
    pg.goto(base + '#session')
    pg.reload()
    expect(pg.locator('h2.question')).to_have_text(q['prompt'])
    return order

def clear_session(pg):
    pg.evaluate('''async()=>{const {stopClock}=await import('./exam.js');stopClock();
      const {state,save}=await import('./core.js');state.session=null;await save()}''')

try:
    with sync_playwright() as pw:
        path = os.environ.get('CHROMIUM_PATH') or os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')
        if not path and not Path(pw.chromium.executable_path).is_file():
            path = shutil.which('chromium') or shutil.which('chromium-browser')
        browser = pw.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
        context.route('**/*', lambda route: route.continue_() if urlparse(route.request.url).hostname in ('127.0.0.1', 'localhost') or route.request.url.startswith(('data:', 'blob:')) else route.abort())
        pg = context.new_page()
        errors = []
        pg.on('pageerror', lambda error: errors.append(str(error)))
        pg.goto(base + '#home')
        expect(pg.locator('h1')).to_be_visible()

        # A real practice answer and check reveals the authored explanation only afterwards.
        q = current['B039']
        order = seed(pg, q)
        expect(pg.locator('.question-code code')).to_have_text(q['code'])
        expect(pg.locator('.teaching-guide')).to_have_count(0)
        expect(pg.locator('.solution-steps')).to_have_count(0)
        assert pg.locator('h2.question code').count() == 0
        displayed = pg.locator('[data-choice]')
        assert [int(x.get_attribute('data-choice')) for x in displayed.all()] == order
        for position, choice in enumerate(order):
            expect(displayed.nth(position).locator('span')).to_have_text(chr(65 + position))
            expect(displayed.nth(position)).to_contain_text(q['options'][choice])
        pg.locator('[data-choice="3"]').click()  # deliberately select a wrong value, shown as A
        pg.locator('#check').click()
        expect(pg.locator('.teaching-guide')).to_be_visible()
        expect(pg.locator('.solution-steps li')).to_have_text(q['teaching']['steps'])
        expect(pg.locator('.term-list')).to_contain_text('enumerate')
        for term in q['teaching']['terms']:
            expect(pg.locator('.teaching-guide')).to_contain_text(term['definition'])
        pg.get_by_text('Phân tích các lựa chọn', exact=True).click()
        details = pg.locator('details').filter(has=pg.get_by_text('Phân tích các lựa chọn', exact=True))
        labels = details.locator('p > b').all_text_contents()
        assert labels == [f'{chr(65+i)}. {q["options"][key]}' for i, key in enumerate(order)], labels
        for key in order:
            expect(details).to_contain_text(q['reasons'][key])
        snapshot(pg, 'teaching-enumerate-1440.png', 1440)
        snapshot(pg, 'teaching-enumerate-390.png', 390)
        pg.reload()
        expect(pg.locator('.solution-steps li')).to_have_text(q['teaching']['steps'])
        expect(pg.locator('[data-choice="3"]')).to_have_attribute('aria-pressed', 'true')
        expect(pg.locator('#flag')).to_have_attribute('aria-pressed', 'true')
        passed('practice: separate code, no premature hints, own steps/terms, shuffled letters, persisted selection')

        # The second user-reported example must render the explanation that distinguishes label from value.
        q2 = current['B191']
        seed(pg, q2)
        pg.locator(f'[data-choice="{q2["key"]}"]').click()
        pg.locator('#check').click()
        expect(pg.locator('.solution-steps li')).to_have_text(q2['teaching']['steps'])
        expect(pg.locator('.teaching-guide')).to_contain_text('idxmax() trả 1, không trả 8')
        passed('idxmax: label and value are distinguished in the actual reviewed question')

        clear_session(pg)
        pg.goto(base + '#bank/B039')
        expect(pg.locator('#query')).to_have_value('B039')
        expect(pg.locator('#bm')).to_have_value('')
        cards = pg.locator('#matches > details')
        expect(cards).to_have_count(1)
        cards.locator('summary').first.click()
        expect(cards.locator('.question-code code')).to_have_text(q['code'])
        expect(cards.locator('.solution-steps li')).to_have_text(q['teaching']['steps'])
        pg.locator('#query').fill('idxmax')
        expect(pg.locator('#matches')).to_contain_text('B191')
        passed('catalog: direct ID route and Python operation search show the same authored solution')

        pg.goto(base + '#glossary')
        expect(pg.locator('h1')).to_have_text('Thuật ngữ dễ hiểu')
        pg.locator('#glossary-query').fill('enumerate')
        expect(pg.locator('#glossary-items')).to_contain_text('enumerate')
        matching = pg.locator('.glossary-card').filter(has=pg.locator('dt').filter(has_text='enumerate')).first
        expect(matching.locator('dd')).to_be_visible()
        snapshot(pg, 'glossary-enumerate-1440.png', 1440)
        snapshot(pg, 'glossary-enumerate-390.png', 390)
        link = matching.get_by_role('link', name='Xem câu minh họa', exact=False)
        destination = link.get_attribute('href').split('/')[-1]
        link.click()
        expect(pg.locator('#query')).to_have_value(destination)
        expect(pg.locator('#matches > details')).to_have_count(1)
        passed('glossary: searchable plain definitions, examples and working question links at 390/1440 widths')

        # Mock exams must not expose the same terms via the local glossary or review UI until submission.
        policy = {'total': 100, 'objectivePercent': 90, 'minutes': 90, 'perModule': 4, 'completeForHints': True}
        essay = {'question': read('essays')[0], 'text': '', 'review': None}
        seed(pg, q, mode='mock', policy=policy, essay=essay)
        expect(pg.locator('#check')).to_have_count(0)
        expect(pg.locator('.teaching-guide')).to_have_count(0)
        expect(pg.locator('.term-list')).to_have_count(0)
        pg.goto(base + '#glossary')
        expect(pg).to_have_url(base + '#session')
        expect(pg.locator('#glossary-query')).to_have_count(0)
        pg.locator(f'[data-choice="{q["key"]}"]').click()
        pg.locator('#essay-answer').fill('Hai kênh có tổng 110 đơn trên 1.000 lượt, tỷ lệ chung là 11%.')
        expect(pg.locator('.teaching-guide')).to_have_count(0)
        pg.locator('#submit').click()
        pg.locator('#finish').click()
        expect(pg.locator('h1')).to_have_text('Kết quả của bạn')
        expect(pg.locator('#correction-list > details')).to_have_count(1)
        pg.locator('#correction-list > details > summary').click()
        # The essay report also has an independent .solution-steps list.
        expect(pg.locator('#correction-list .solution-steps li')).to_have_text(q['teaching']['steps'])
        pg.get_by_text('Đối chiếu các lựa chọn', exact=True).click()
        reviewed_options = pg.locator('#correction-list details').filter(has=pg.get_by_text('Đối chiếu các lựa chọn', exact=True)).last
        assert reviewed_options.locator('p > b').all_text_contents() == [
            f'{chr(65+i)}. {q["options"][key]}' for i, key in enumerate(ORDER)]
        saved = pg.evaluate('''async()=>{const {state}=await import('./core.js');return state.history.at(-1)}''')
        assert saved['bankRevision'] == 5 and saved['rows'][0]['choice'] == q['key']
        assert saved['rows'][0]['order'] == ORDER
        passed('mock: glossary navigation blocked, hints hidden before submission, complete submission reveals review')

        seed(pg, q, mode='mock', policy=policy, essay=essay)
        pg.locator('#submit').click()
        pg.locator('#finish').click()
        expect(pg.locator('#correction-count')).to_contain_text('còn phần bỏ trống')
        expect(pg.locator('.teaching-guide')).to_have_count(0)
        passed('incomplete mock: existing no-hint rule remains enforced after submission')

        # Deliberately non-recomputed scores show that rendering never rewrites previously saved results.
        fixtures = [(1, legacy['B001']), (2, old[2]['B039']), (3, old[3]['B039']), (4, old[4]['C001']), (5, current['C001'])]
        histories = []
        for revision, question in fixtures:
            order = list(reversed(range(len(question['options']))))
            answer = question['key']
            histories.append({'bankRevision': revision, 'mode': 'practice', 'at': 1780000000000,
                              'duration': 42, 'score': 37.5, 'rows': [{'id': question['id'], 'choice': answer,
                              'right': True, 'blank': False, 'flagged': True, 'time': 12, 'order': order}]})
        pg.evaluate('''async histories=>{const {state,save}=await import('./core.js');state.session=null;
          state.history=histories;await save()}''', histories)
        for idx, (revision, question) in enumerate(fixtures):
            pg.goto(base + f'#result/{idx}')
            pg.reload()
            expect(pg.locator('h1')).to_have_text('Kết quả của bạn')
            card = pg.locator('#correction-list > details')
            card.locator('summary').first.click()
            expect(card.locator('span.question')).to_have_text(question['prompt'])
            right = question['options'][question['key']] if question['options'] else str(question['key'])
            expect(card.locator('.note')).to_contain_text(right)
            expect(card.locator('.note')).to_contain_text(question['reasons'][question['key'] if question['options'] else 0])
            if revision < 4:
                expect(card.locator('.teaching-guide')).to_have_count(0)
            else:
                expect(card.locator('.teaching-guide')).to_be_visible()
            assert pg.evaluate('''async()=>{const {state}=await import('./core.js');return state.history}''') == histories
        passed('history revisions 1/2/3/4/5: original prompts, choices, explanations and saved 37.5 scores preserved')

        for revision, question in fixtures[:4]:
            seed(pg, question, revision=revision, answer=question['key'], checked=True)
            if question['options']:
                expect(pg.locator('[data-choice]')).to_have_count(len(question['options']))
                expect(pg.locator(f'[data-choice="{question["key"]}"]')).to_have_attribute('aria-pressed', 'true')
            else:
                expect(pg.locator('#written')).to_have_value(str(question['key']))
                expect(pg.locator('[data-choice]')).to_have_count(0)
            expect(pg.locator('.note')).to_contain_text(question['reasons'][question['key'] if question['options'] else 0])
            state = pg.evaluate('''async()=>{const {state}=await import('./core.js');return {session:state.session,history:state.history}}''')
            assert state['session']['bankRevision'] == revision
            assert state['session']['answers'] == [question['key']]
            assert state['history'] == histories
        passed('active revisions 1/2/3/4: legacy, written and four-choice sessions restore original answer formats')

        assert not errors, errors
        print(f'PASS teaching browser: {len(checks)} behavioral groups; screenshots in {shots}', flush=True)
        context.close()
        browser.close()
finally:
    server.shutdown()
