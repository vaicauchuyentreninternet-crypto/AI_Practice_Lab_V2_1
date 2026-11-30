"""Exercise the static app via its real browser UI, without external lab or Rust services."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root))
)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/site/"
sample = root / "skills/learning-compiler/example.json"

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
        for width in (360, 390, 1440):
            ctx = browser.new_context(viewport={"width": width, "height": 900}, reduced_motion="reduce")
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(base + "#essay")
            expect(page.locator("h1")).to_have_text("Luyện tự luận")
            select = page.locator("#essayPick")
            expect(select).to_be_visible()
            assert select.bounding_box()["x"] + select.bounding_box()["width"] <= width
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            print(f"PASS essay fits {width}px", flush=True)

            page.goto(base + "#exam/mock")
            page.locator("#count").fill("1")
            page.locator("#setup button").click()
            expect(page.locator("#clock")).to_be_visible()
            page.locator("#flag").click()
            expect(page.locator("#flag")).to_have_attribute("aria-pressed", "true")
            page.reload()
            expect(page.locator("#flag")).to_have_attribute("aria-pressed", "true")
            page.locator("#submit").click()
            page.locator("#finish").click()
            expect(page.locator("h1")).to_have_text("Kết quả của bạn")
            print(f"PASS exam reload and submit {width}px", flush=True)

            page.goto(base + "#analytics")
            expect(page.locator("h1")).to_have_text("Tiến độ học tập")
            expect(page.locator(".stat").filter(has_text="Điểm thi thử trên hồ sơ này")).to_contain_text("Chờ chấm tự luận")
            page.goto(base + "#career")
            expect(page.locator("h1")).to_have_text("Từ người học đến kỹ sư AI")
            expect(page.locator(".stat").filter(has_text="Điểm thi thử gần nhất")).to_contain_text("Chờ chấm tự luận")
            expect(page.locator(".stat").filter(has_text="Câu đã trả lời").locator("b")).to_have_text("0")
            expect(page.get_by_text("Không dùng các điểm này để xét chuyển cấp.", exact=False)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            print(f"PASS local progress, blank answers and pending mock {width}px", flush=True)

            page.goto(base + "#personal")
            page.locator('input[type=file]').set_input_files(str(sample))
            page.get_by_role("button", name="Lưu vào thư viện").click()
            pack_button = page.get_by_role("button", name="on-tap-ti-le · 1.1.0")
            pack_button.click()
            page.get_by_label("75%", exact=True).check()
            page.get_by_role("button", name="Kiểm tra", exact=True).click()
            expect(page.get_by_text("Chính xác", exact=True)).to_be_visible()
            page.reload()
            pack_button.click()
            expect(page.get_by_text("Lần gần nhất: Chính xác")).to_be_visible()
            with page.expect_download() as download:
                page.get_by_role("button", name="Xuất JSON").click()
            assert Path(download.value.path()).read_bytes() == sample.read_bytes()
            page.locator('input[type=file]').set_input_files(str(sample))
            page.get_by_role("button", name="Lưu vào thư viện").click()
            expect(page.get_by_text("Phiên bản này đã có trong thư viện.")).to_be_visible()
            assert pack_button.count() == 1
            assert not errors, errors
            print(f"PASS import, practice, reload, export and duplicate protection {width}px", flush=True)
            ctx.close()
        browser.close()
finally:
    server.shutdown()
