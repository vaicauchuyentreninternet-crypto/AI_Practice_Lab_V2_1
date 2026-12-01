"""Check the AI20K source card in the real Practice Test UI."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

SITE = Path(__file__).resolve().parents[1] / "site"
SOURCE = "https://hieubui2409.github.io/ai20k-exam-prep/"
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=SITE))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
        for width in (360, 390, 1440):
            context = browser.new_context(viewport={"width": width, "height": 900}, reduced_motion="reduce")
            page = context.new_page()
            errors, source_requests = [], []
            page.on("pageerror", lambda error: errors.append(str(error)))
            context.on("request", lambda req: source_requests.append(req.url) if req.url.startswith(SOURCE) else None)
            # Verify the popup destination without depending on a third-party site in CI.
            context.route(SOURCE, lambda route: route.fulfill(status=200, body="AI20K destination"))
            page.goto(base + "#exam")
            expect(page.locator("#setup")).to_be_visible()
            card = page.get_by_role("region", name="Đề luyện AI20K")
            expect(card).to_be_hidden()
            page.locator("#mode").select_option("test")
            expect(card).to_be_visible()
            expect(card).to_contain_text("6 đề tổng hợp")
            expect(card).to_contain_text("12 chuyên đề")
            expect(card).to_contain_text("không phải đề thi thật")
            expect(card).to_contain_text("không đồng bộ với AI Practice Lab")
            card.get_by_text("Lộ trình ôn đến 14/02/2027 (mốc giả định)", exact=True).click()
            expect(card.get_by_text("Đo điểm xuất phát", exact=False)).to_be_visible()
            card.get_by_text("12 câu tự soạn có đáp án: 8 câu nền và 4 câu nâng cao", exact=True).click()
            expect(card.locator("article")).to_have_count(12)
            advanced = card.locator("article").filter(has_text="A-03")
            expect(advanced.get_by_text("A. A, chi phí 598", exact=True)).to_be_hidden()
            advanced.get_by_text("Xem đáp án và giải thích", exact=True).click()
            expect(advanced.get_by_text("A. A, chi phí 598", exact=True)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            link = card.get_by_role("link", name="Mở bộ đề AI20K gốc (tab mới)")
            expect(link).to_have_attribute("href", SOURCE)
            expect(link).to_have_attribute("target", "_blank")
            assert set(link.get_attribute("rel").split()) >= {"noopener", "noreferrer"}
            assert not source_requests, source_requests
            with page.expect_popup() as popup_info:
                link.click()
            popup = popup_info.value
            expect(popup.locator("body")).to_have_text("AI20K destination")
            assert popup.url == SOURCE and popup.evaluate("window.opener === null")
            popup.close()
            expect(page.locator("#mode")).to_have_value("test")
            page.goto(base + "#exam/test")
            expect(card).to_be_visible()
            page.locator("#count").fill("1")
            page.get_by_role("button", name="Bắt đầu làm bài").click()
            expect(page).to_have_url(base + "#session")
            expect(page.locator(".question")).to_be_visible()
            assert not errors, errors
            print(f"PASS AI20K source and built-in Practice Test at {width}px", flush=True)
            context.close()
        browser.close()
finally:
    server.shutdown()
