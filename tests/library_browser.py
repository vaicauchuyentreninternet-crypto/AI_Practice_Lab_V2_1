"""Against a seeded local pilot. Exercises browser IndexedDB and actual catalog requests."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

sample = Path("skills/learning-compiler/example.json")
base = os.environ.get("PILOT_TEST_ORIGIN", "http://127.0.0.1:3100")
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (390, 1440):
        ctx = browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce")
        page = ctx.new_page()
        page.goto(base+"/#personal")
        page.locator('input[type=file]').set_input_files(sample)
        page.get_by_role("button",name="Lưu vào thư viện").click()
        open_pack=page.get_by_role("button",name="on-tap-ti-le · 1.1.0")
        open_pack.click()
        page.get_by_label("75%", exact=True).check()
        practice = page.get_by_role("region", name="Luyện tập")
        practice.get_by_role("button", name="Kiểm tra", exact=True).click()
        expect(page.get_by_text("Chính xác", exact=True)).to_be_visible()
        page.close()
        page=ctx.new_page()
        page.goto(base+"/#personal")
        page.get_by_role("button",name="on-tap-ti-le · 1.1.0").click()
        expect(page.get_by_text("Lần gần nhất: Chính xác")).to_be_visible()
        expect(page.get_by_role("heading", name="7. Ứng dụng thực tế")).to_be_visible()
        with page.expect_download() as file:
            page.get_by_role("button",name="Xuất JSON").click()
        assert Path(file.value.path()).read_bytes() == sample.read_bytes()
        page.locator('input[type=file]').set_input_files(file.value.path())
        page.get_by_role("button",name="Lưu vào thư viện").click()
        expect(page.get_by_text("Phiên bản này đã có trong thư viện.")).to_be_visible()
        page.once("dialog", lambda dialog: dialog.accept())
        page.get_by_role("button",name="Xóa",exact=True).click()
        expect(page.get_by_text("Thư viện chưa có gói học liệu.")).to_be_visible()
        page.goto(base+"/#content")
        page.get_by_role("button",name="Ngân hàng luyện tập Intern · 802 câu").click()
        first=page.locator("form.panel").first
        first.get_by_role("radio").first.check()
        first.get_by_role("button", name="Kiểm tra", exact=True).click()
        expect(first.locator(".teaching-guide")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        ctx.close()
    browser.close()
