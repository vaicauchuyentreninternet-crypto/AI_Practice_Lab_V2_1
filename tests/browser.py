import os
"""Exercise the packaged site below a project subpath, as on GitHub Pages."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
import re

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/site/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'))
        page = browser.new_page()
        errors = []
        page.on('pageerror',lambda e: errors.append(str(e)))
        for width in (1440,768,390):
            page.set_viewport_size({'width':width,'height':850})
            routes = {
                'home': re.compile(r'^Học về AI,'), 'career': 'Từ người học đến kỹ sư AI',
                'bank': 'Ngân hàng câu hỏi', 'exam': 'Luyện thi AI', 'learn': 'Lộ trình học',
                'lab': 'Phòng lập trình', 'dataset': 'Phòng dữ liệu', 'review': 'Ôn tập hôm nay',
                'analytics': 'Tiến độ học tập', 'plan': 'Kế hoạch học', 'settings': 'Cài đặt dữ liệu',
                'inquiry': 'Hỏi học liệu', 'essay': 'Luyện tự luận',
            }
            for route, heading in routes.items():
                page.goto(base+'#'+route)
                # Hash navigation can still show the previous screen while fetching route data.
                expect(page.locator('main h1')).to_have_text(heading)
                sizes = page.evaluate('({actual:document.documentElement.scrollWidth, viewport:innerWidth})')
                assert sizes['actual'] <= sizes['viewport'], (width,route,sizes)
        page.goto(base+'#career')
        expect(page.locator('h1')).to_contain_text('Từ người học đến kỹ sư AI')
        expect(page.locator('.career-level')).to_have_count(5)
        page.goto(base+'#exam/mock')
        page.locator('#count').fill('1')
        page.locator('#setup button').click()
        expect(page.locator('#clock')).to_be_visible()
        page.locator('#flag').click()
        expect(page.locator('#flag')).to_have_attribute('aria-pressed','true')
        page.reload()
        expect(page.locator('#flag')).to_have_attribute('aria-pressed','true')
        page.locator('#submit').click()
        page.locator('#finish').click()
        expect(page.locator('h1')).to_have_text('Kết quả của bạn')
        labs=json.loads((root/'site/data/labs.json').read_text())
        for track in ('Python','NumPy','Pandas'):
            exercise=next(x for x in labs if x['track']==track)
            page.goto(base+'#lab/'+exercise['id'])
            expect(page.locator('#pick')).to_have_value(exercise['id'])
            page.locator('#code').fill(exercise['solution'])
            page.locator('#run').click()
            expect(page.locator('#console')).to_contain_text('2/2 ca đạt',timeout=100000)
        assert not errors,errors
        browser.close()
finally:
    server.shutdown()

