"""Exercise the separate pilot, stored results and timing on the static application."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import re

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


SITE = Path(__file__).resolve().parents[1] / 'site'
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=SITE))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'

try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'))
        for width in (390, 1440):
            page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
            page.clock.install()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(base + '#exam')
            page.locator('#mode').select_option('test')
            page.get_by_role('link', name='Mở VinUni Advanced Exam Center').click()
            expect(page.locator('h1')).to_contain_text('VinUni Advanced Exam Center')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.evaluate("""async () => {
              const {state, save} = await import('./core.js');
              state.history = [{mode:'practice', at:100, score:75}];
              await save();
            }""")
            page.get_by_role('button', name='Bắt đầu pilot').click()
            expect(page.locator('#vinuni-time')).to_have_text(re.compile(r'^(45:00|44:59)$'))
            options = page.locator('[data-vinuni-option]')
            expect(options).to_have_count(4)
            order = options.evaluate_all('options => options.map(o => o.dataset.vinuniOption)')
            if width == 390:
                # Simulate refreshing before IndexedDB makes the selection durable.
                page.evaluate("""() => {
                  const put = IDBObjectStore.prototype.put;
                  IDBObjectStore.prototype.put = function (value, ...keys) {
                    if (Object.keys(value.vinuniV1?.active?.answers ?? {}).length) {
                      IDBObjectStore.prototype.put = put;
                      return this.get(keys[0]);
                    }
                    return put.call(this, value, ...keys);
                  };
                }""")
            options.first.click()
            expect(page.locator('#vinuni-count')).to_have_text('1/30 câu đã trả lời')
            expect(page.get_by_text('Đáp án đúng', exact=True)).to_have_count(0)
            page.reload()
            expect(options.first).to_have_attribute('aria-pressed', 'true')
            assert order == options.evaluate_all('options => options.map(o => o.dataset.vinuniOption)')
            page.locator('#vinuni-nav button').nth(6).click()
            page.locator('#vinuni-essay').fill('Bài làm được lưu trong pilot.')
            expect(page.get_by_text('Bài làm tham khảo', exact=True)).to_have_count(0)
            if width == 390:
                page.get_by_role('button', name='Nộp bài', exact=True).click()
                page.get_by_role('button', name='Xác nhận nộp', exact=True).click()
            else:
                page.clock.fast_forward(45 * 60_000 + 1000)
            expect(page.locator('h1')).to_contain_text('Kết quả pilot VinUni')
            expect(page.locator('#vinuni-score')).to_contain_text('chờ tự đánh giá')
            first = page.locator('#vinuni-review details').first
            first.locator('summary').click()
            expect(first).to_contain_text('Bài làm được lưu trong pilot.')
            page.locator('#vinuni-review details > summary').nth(1).click()
            page.locator('#vinuni-review details > summary').nth(2).click()
            for control in page.locator('#vinuni-review select').all():
                control.select_option('1')
            page.get_by_role('button', name='Lưu điểm tự đánh giá').click()
            expect(page.locator('#vinuni-score')).to_contain_text('5/10')
            page.reload()
            expect(page.locator('#vinuni-score')).to_contain_text('5/10')
            page.get_by_role('link', name='Xem điểm yếu và bài vận dụng', exact=True).click()
            expect(page.get_by_role('heading', name='Bản đồ A–D')).to_be_visible()
            expect(page.locator('summary').filter(has_text='Ôn từ').first).to_be_visible()
            page.get_by_role('link', name='Tạo lượt ôn theo điểm yếu').click()
            expect(page.locator('h1')).to_contain_text('Lượt ôn đề xuất')
            expect(page.locator('main article')).to_have_count(6)
            expect(page.get_by_role('heading', name='Bài vận dụng').first).to_be_visible()
            old = page.evaluate("async () => (await import('./core.js')).state.history")
            assert old == [{'mode': 'practice', 'at': 100, 'score': 75}]
            assert not errors, errors
            page.close()
        print('PASS 390/1440: entry, shuffle, reload, submit, timeout, grading, review and old history')
        browser.close()
finally:
    server.shutdown()
    server.server_close()
