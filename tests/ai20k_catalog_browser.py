"""Browser checks for the integrated source catalog, including all five item types."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def item(id, kind, **details):
    return dict(id=id, type=kind, module='A', points=1, prompt=f'Câu {id}', explanation='Lời giải mẫu') | details


def written(id, kind):
    return item(id, kind, model_answer='Bài mẫu kiểm thử', rubric=[dict(criterion='Có lập luận', points=1)])


table = '| Giá trị | Kết quả |\n| --- | --- |\n| $x^2$ | 4 |'
diagram = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 45" onload="throw Error(1)">'
           '<circle cx="20" cy="20" r="8"/><image href="https://example.invalid/tracker"/>'
           '<text x="34" y="24">Mẫu</text></svg>')
questions = [
    item('Q1', 'mcq', options=[dict(key=k, text=f'Phương án {k}: $x^2$') for k in 'ABCD'], answer='C',
         prompt=r'Cho $f(x) = (2x + 1)^3$. Giá trị đạo hàm $f\prime(1)$ là:' + '\n\n' + table,
         long=table + '\n\n' + r'$$\frac{1}{2}$$' + '\n\n' + diagram +
         '\n\n```python\nprice = "$4"\n```'),
    item('Q2', 'numeric', value=0.125, tol=0.001),
    item('Q3', 'output', value='Alpha\nBeta', accept=[], ignore_case=True),
    written('Q4', 'essay'),
    written('Q5', 'code'),
]
demo = dict(id='E01', kind='full', code='E01', title='Đề kiểm thử', duration_minutes=1,
            total_points=5, questions=questions)
topic = dict(id='T01', kind='topic', code='T01', title='Chuyên đề kiểm thử', duration_minutes=45,
             total_points=1, questions=[dict(questions[0], id='TQ1')])
fixtures = '<script>const EXAMS=' + json.dumps([demo, topic]) + ';throw Error("Must not execute")</script>'
SOURCE = 'https://raw.githubusercontent.com/hieubui2409/ai20k-exam-prep/**/index.html'
SITE = Path(__file__).resolve().parents[1] / 'site'
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=SITE))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'))
        for width in (390, 768, 1440):
            ctx = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
            ctx.route(SOURCE, lambda route: route.fulfill(
                body=fixtures, content_type='text/html', headers={'access-control-allow-origin': '*'},
            ))
            page = ctx.new_page()
            page.clock.install()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(base + '#exam')
            page.locator('#mode').select_option('test')
            page.get_by_role('link', name='Làm 18 đề AI20K trong Lab').click()
            expect(page.locator('h1')).to_have_text('Bộ đề AI20K')
            page.get_by_role('link', name='E01 · Đề kiểm thử').click()
            expect(page.locator('#ai20k-clock')).to_have_count(0)
            page.get_by_role('button', name='Bắt đầu làm đề').click()
            expect(page.locator('#ai20k-jump button')).to_have_count(5)
            for i in range(5):
                page.locator('#ai20k-jump button').nth(i).click()
                prompt = page.locator('#ai20k-prompt').inner_text()
                if 'Trắc nghiệm' in prompt:
                    expect(page.locator('#ai20k-question .exam-content > p math')).to_have_count(2)
                    expect(page.locator('#ai20k-question th')).to_have_count(2)
                    expect(page.locator('#ai20k-question td math')).to_be_visible()
                    expect(page.locator('[data-choice="C"] math')).to_be_visible()
                    expect(page.locator('#ai20k-question .exam-content > p')).not_to_contain_text('$')
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                    page.locator('[data-choice="C"]').click()
                elif 'Điền số' in prompt:
                    page.locator('#ai20k-answer').fill('12,5%')
                elif 'Điền kết quả' in prompt:
                    page.locator('#ai20k-answer').fill('alpha\nbeta')
                else:
                    page.locator('#ai20k-answer').fill('Bài đã làm')
            expect(page.locator('#ai20k-answered')).to_have_text('5/5 câu đã trả lời')
            expect(page.get_by_text('Bài mẫu kiểm thử', exact=True)).to_have_count(0)
            page.reload()
            expect(page.locator('#ai20k-answered')).to_have_text('5/5 câu đã trả lời')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if width == 390:
                page.get_by_role('button', name='Nộp bài', exact=True).click()
                page.get_by_role('button', name='Xác nhận nộp').click()
            else:
                page.clock.fast_forward(61_000)
            expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 3/5')
            expect(page.locator('#ai20k-score')).to_contain_text('2 điểm chờ tự chấm')
            review = page.locator('details.panel').filter(has_text='Trắc nghiệm')
            review.locator('summary').first.click()
            review.get_by_text('Giải thích chi tiết từ nguồn', exact=True).click()
            expect(review.locator('details th')).to_have_count(2)
            expect(review.locator('math[display="block"]')).to_be_visible()
            expect(review.locator('svg.exam-diagram circle')).to_be_visible()
            expect(review.locator('svg image,svg[onload]')).to_have_count(0)
            expect(review.locator('pre code')).to_have_text('price = "$4"\n')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            for form in page.locator('[data-rubric]').all():
                form.locator('xpath=..').locator('summary').first.click()
                form.locator('input').check()
                form.locator('button').click()
            expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 5/5')
            page.reload()
            expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 5/5')
            assert not errors, errors
            ctx.close()
        ctx = browser.new_context(viewport={'width': 390, 'height': 900}, reduced_motion='reduce')
        ctx.route(SOURCE, lambda route: route.fulfill(
            body=fixtures, content_type='text/html', headers={'access-control-allow-origin': '*'},
        ))
        page = ctx.new_page()
        page.goto(base + '#ai20k')
        page.get_by_role('link', name='Lộ trình hằng ngày 95–100').click()
        expect(page.locator('h1')).to_have_text('Lộ trình AI20K 95–100')
        expect(page.locator('a[href^="#ai20k/plan/"][aria-current]')).to_have_count(1)
        expect(page.locator('section li > a[href^="#ai20k/plan/"]')).to_have_count(70)
        page.goto(base + '#ai20k/plan/2026-12-02')
        expect(page.locator('#ai20k-day-title')).to_contain_text('02/12/2026')
        expect(page.get_by_role('link', name='Mở E01 · Đề kiểm thử')).to_be_visible()
        page.goto(base + '#ai20k/plan/2026-12-03')
        expect(page.locator('#ai20k-day-title')).to_contain_text('03/12/2026')
        page.get_by_role('checkbox', name='Đã hoàn tất phần ôn và chữa bài ngày này').check()
        expect(page.locator('#ai20k-save-status')).to_have_text('Đã đánh dấu hoàn tất.')
        page.reload()
        expect(page.locator('#ai20k-day-title')).to_contain_text('03/12/2026', timeout=15000)
        expect(page.locator('#ai20k-day-done')).to_be_checked()
        page.get_by_role('link', name='Làm bài tập ngày này', exact=False).click()
        page.get_by_role('button', name='Bắt đầu làm đề').click()
        page.locator('[data-choice="C"]').click()
        page.get_by_role('button', name='Nộp bài', exact=True).click()
        page.get_by_role('button', name='Xác nhận nộp', exact=True).click()
        expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 1/1')
        page.reload()
        expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 1/1')
        page.get_by_role('link', name='Về lộ trình', exact=True).click()
        expect(page.locator('#ai20k-day-title')).to_contain_text('03/12/2026')
        expect(page.get_by_role('link', name='Xem lượt nộp gần nhất')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        ctx.close()
        print('PASS 70-day plan, daily exercises, saved review checkbox and daily history')
        page = browser.new_page(viewport={'width': 390, 'height': 900})
        page.goto(base + '#vinuni')
        page.get_by_role('link', name='Làm chuyên đề VinUni').click()
        expect(page.locator('h1')).to_have_text('Chuyên đề VinUni')
        expect(page.locator('main a[href^="#vinuni-topics/exam/"]')).to_have_count(4)
        for module in 'ABCD':
            page.locator(f'main a[href="#vinuni-topics/exam/VT{module}"]').click()
            expect(page.get_by_text('30 câu · 45 phút · 100 điểm', exact=True)).to_be_visible()
            if module != 'D':
                page.get_by_role('link', name='Về chuyên đề VinUni').click()
        page.get_by_role('button', name='Bắt đầu làm đề').click()
        expect(page.locator('#ai20k-jump button')).to_have_count(30)
        page.get_by_role('button', name='Nộp bài', exact=True).click()
        page.get_by_role('button', name='Xác nhận nộp', exact=True).click()
        expect(page.locator('#ai20k-score')).to_contain_text('10 điểm chờ tự chấm')
        expect(page.get_by_role('link', name='Về chuyên đề VinUni')).to_be_visible()
        page.reload()
        expect(page.locator('#ai20k-score')).to_contain_text('10 điểm chờ tự chấm')
        page.close()
        print('PASS four VinUni topic papers, 30-slot exam, and separate persistent result')
        if os.environ.get('AI20K_VERIFY_UPSTREAM') == '1':
            for width in (390, 768, 1440):
                page = browser.new_page(viewport={'width': width, 'height': 900})
                page.goto(os.environ.get('AI20K_SITE_URL', base) + '#ai20k')
                page.set_default_timeout(15000)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                expect(page.get_by_text('18 đề · 720 câu', exact=False)).to_be_visible(timeout=25000)
                expect(page.locator('main a[href^="#ai20k/exam/"]')).to_have_count(18)
                page.locator('main a[href="#ai20k/exam/E01"]').click()
                page.get_by_role('button', name='Bắt đầu làm đề').click()
                expect(page.locator('#ai20k-jump button')).to_have_count(60)
                order = page.evaluate("""() => {
                    const key = Object.keys(localStorage).find(key => key.startsWith('apl-ai20k:'));
                    return JSON.parse(localStorage.getItem(key)).active.order;
                }""")
                page.locator('#ai20k-jump button').nth(order.index('E01-A06')).click()
                prompt = page.locator('#ai20k-question .exam-content').first
                expect(prompt).to_contain_text('Giá trị đạo hàm')
                expect(prompt.locator('math')).to_have_count(2)
                expect(prompt.locator('msup')).to_have_count(2)
                expect(prompt.locator('msup').first).to_be_visible()
                snapshots = os.environ.get('AI20K_SCREENSHOTS')
                if snapshots:
                    prompt.screenshot(path=Path(snapshots) / f'formula-{width}.png')
                page.locator('#ai20k-jump button').nth(order.index('E01-A09')).click()
                table_view = page.locator('#ai20k-question .exam-table-scroll').first
                expect(table_view.locator('th').first).to_be_visible()
                expect(table_view.locator('tbody td').first).to_be_visible()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                if snapshots:
                    table_view.screenshot(path=Path(snapshots) / f'table-{width}.png')
                page.get_by_role('button', name='Nộp bài', exact=True).click()
                page.get_by_role('button', name='Xác nhận nộp', exact=True).click()
                review = page.locator('details.panel').nth(order.index('E01-A02'))
                review.locator('summary').first.click()
                review.get_by_text('Giải thích chi tiết từ nguồn', exact=True).click()
                expect(review.locator('table th').first).to_be_visible()
                expect(review.locator('table math').first).to_be_visible()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                assert not errors, errors
                page.close()
            print('PASS live GitHub source: 18 papers, 720 questions, E01 formula and tables on three widths')
        print('PASS AI20K integration at 390/768/1440 px: five types, formatting, reload, timing, grading and rubric')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
