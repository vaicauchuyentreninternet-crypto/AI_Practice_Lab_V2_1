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
    return dict(id=id, type=kind, module='A', points=1, prompt=f'Câu {id}', explanation='Lời giải mẫu', **details)


def written(id, kind):
    return item(id, kind, model_answer='Bài mẫu kiểm thử', rubric=[dict(criterion='Có lập luận', points=1)])


questions = [
    item('Q1', 'mcq', options=[dict(key=k, text=f'Phương án {k}') for k in 'ABCD'], answer='C'),
    item('Q2', 'numeric', value=0.125, tol=0.001),
    item('Q3', 'output', value='Alpha\nBeta', accept=[], ignore_case=True),
    written('Q4', 'essay'),
    written('Q5', 'code'),
]
demo = dict(id='E01', kind='full', code='E01', title='Đề kiểm thử', duration_minutes=1,
            total_points=5, questions=questions)
fixtures = '<script>const EXAMS=' + json.dumps([demo]) + ';throw Error("Must not execute")</script>'
SOURCE = 'https://raw.githubusercontent.com/hieubui2409/ai20k-exam-prep/**/index.html'
SITE = Path(__file__).resolve().parents[1] / 'site'
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=SITE))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'))
        for width in (390, 1440):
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
            for form in page.locator('[data-rubric]').all():
                form.locator('xpath=..').locator('summary').first.click()
                form.locator('input').check()
                form.locator('button').click()
            expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 5/5')
            page.reload()
            expect(page.locator('#ai20k-score')).to_contain_text('Điểm đã tính: 5/5')
            assert not errors, errors
            ctx.close()
        if os.environ.get('AI20K_VERIFY_UPSTREAM') == '1':
            page = browser.new_page(viewport={'width': 390, 'height': 900})
            page.goto(base + '#ai20k')
            expect(page.get_by_text('18 đề · 720 câu', exact=False)).to_be_visible(timeout=25000)
            expect(page.locator('main a[href^="#ai20k/exam/"]')).to_have_count(18)
            page.locator('main a[href="#ai20k/exam/E01"]').click()
            page.get_by_role('button', name='Bắt đầu làm đề').click()
            expect(page.locator('#ai20k-jump button')).to_have_count(60)
            print('PASS live GitHub source: 18 papers, 720 questions, E01 renders 60 slots')
        print('PASS AI20K integration at 390 and 1440 px: all five types, reload, timing, grading and persisted rubric')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
