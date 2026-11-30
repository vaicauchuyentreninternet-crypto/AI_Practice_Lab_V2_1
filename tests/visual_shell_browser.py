"""Verify the public layout and navigation with phone and desktop browser sizes."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/site/"
glyphs = re.compile(r"[✳↗→←↓↑➜➡⬅]")
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
        for width in (320, 390, 1440):
            page = browser.new_page(viewport={"width":width,"height":850})
            errors=[]
            page.on("pageerror", lambda e:errors.append(str(e)))
            page.goto(base)
            expect(page.locator("h1")).to_contain_text("Học về AI,")
            expect(page.locator(".hero-art img")).to_be_visible()
            assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--wine').trim()")=="#7d1840"
            logo=page.locator("header .brand img")
            expect(logo).to_be_visible()
            assert logo.get_attribute("src")=="./assets/mark-v2.svg"
            assert logo.evaluate("(image) => image.complete && image.naturalWidth > 0")
            assert not glyphs.search(page.locator("body").inner_text())
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert page.locator('.row .chevron').count()>=8
            page.locator('#theme').click()
            expect(page.locator('html')).to_have_attribute('data-theme','dark')
            page.locator('#menu').click()
            expect(page.locator('#drawer')).to_be_visible()
            page.locator("#drawer").get_by_role("link",name="Học có hướng dẫn").click()
            expect(page.locator("h1")).to_have_text("Đọc cảnh báo của mô hình AI")
            expect(page.locator("#drawer")).to_be_hidden()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not errors,errors
            page.close()
            print(f"PASS {width}px: SVG logo, no emoji arrows, theme, menu and first lesson")
        browser.close()
finally:
    server.shutdown()
