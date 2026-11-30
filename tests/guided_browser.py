"""Run the guided lesson from the real dashboard and as an offline HTML file."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import expect, sync_playwright

root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()

def check_attempt(page, form, option):
    form.locator(f'input[value="{option}"]').check()
    btn=form.get_by_role("button")
    btn.click()
    expect(btn).to_be_enabled()

try:
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        demo=Path(tmp)/"demo.html"
        subprocess.run([sys.executable,str(root/"tools/build-guided-demo.py"),str(demo)],check=True)
        browser=pw.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
        urls=(f"http://127.0.0.1:{server.server_port}/site/",demo.as_uri())
        for width in (360,390,1440):
            for is_file,url in enumerate(urls):
                context=browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce",offline=bool(is_file))
                page=context.new_page()
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(url)
                if not is_file:
                    page.locator("main").get_by_role("link",name="Học có hướng dẫn",exact=False).first.click()
                expect(page.locator("h1")).to_have_text("Đọc cảnh báo của mô hình AI")
                expect(page.locator("#guided-progress")).to_contain_text("0 / 10")
                page.get_by_role("link",name="Bắt đầu học").click()
                expect(page.locator("h1")).to_have_text("AI báo đúng hay tìm đủ?")
                expect(page.get_by_text('Vẫn còn 12 khách chưa được báo.',exact=False)).to_be_visible()
                form=page.locator('[data-question="groups-1"]')
                form.get_by_role("button").click()
                expect(form.locator(".guided-feedback")).to_have_text("Chọn một phương án trước.")
                check_attempt(page,form,0)
                expect(form.locator(".guided-feedback")).to_contain_text("Chia 9 cho 12 ra 75%")
                page.reload()
                expect(form.locator(".guided-feedback")).to_contain_text("Chưa đúng")
                expect(form.locator('input[value="0"]')).to_be_checked()
                check_attempt(page,form,1)
                expect(page.locator("#guided-progress")).to_contain_text("1 / 10 câu đã làm đúng · 0 đúng ngay lần đầu")
                expect(form.locator('.guided-feedback')).to_contain_text('9 chia 15 = 60%')
                check_attempt(page,page.locator('[data-question="groups-2"]'),0)
                page.get_by_role("link",name="Tất cả 5 chặng").click()
                expect(page.locator("#guided-progress")).to_contain_text("2 / 10 câu đã làm đúng · 1 đúng ngay lần đầu")
                expect(page.get_by_role('link',name='Tiếp tục học',exact=True)).to_be_visible()
                page.get_by_role("link",name="Báo ít hơn thì có bỏ sót nhiều hơn?").click()
                expect(page.locator("#threshold-result")).to_contain_text("60%")
                page.get_by_label("Khó bật cảnh báo").check()
                expect(page.locator("#threshold-result")).to_contain_text("80%")
                expect(page.locator("#threshold-result")).to_contain_text("40%")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                for route,keys in [('rare',(1,3)),('threshold',(2,1)),('cost',(2,0)),('transfer',(2,1))]:
                    page.goto(url+'#guided/'+route)
                    for i,key in enumerate(keys,1):check_attempt(page,page.locator(f'[data-question="{route}-{i}"]'),key)
                page.get_by_role("link",name="Xem tiến độ").click()
                expect(page.locator("#guided-progress")).to_contain_text("10 / 10 câu đã làm đúng · 9 đúng ngay lần đầu")
                page.reload()
                expect(page.locator("#guided-progress")).to_contain_text("10 / 10")
                assert not errors, errors
                if not is_file:
                    assert page.evaluate("""async ()=>{const {state}=await import('./core.js');return state.history.length===0&&Object.keys(state.reviews).length===0}""")
                context.close()
                print(f"PASS {'offline HTML' if is_file else 'app'} {width}px: first visit, feedback, retry, threshold, complete all 10, reload",flush=True)
        browser.close()
finally:server.shutdown()
