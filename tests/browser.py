import os
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

handler = partial(SimpleHTTPRequestHandler, directory="public")
with (
    ThreadingHTTPServer(("127.0.0.1", 0), handler) as server,
    sync_playwright() as driver,
):
    Thread(target=server.serve_forever, daemon=True).start()
    browser = driver.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    p = browser.new_page(viewport={"width": 1320, "height": 840})
    p.set_default_timeout(4000)
    errors = []
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.goto(f"http://127.0.0.1:{server.server_port}")
    p.locator(".card").first.wait_for()
    p.screenshot(path="docs/board.png", full_page=True)
    p.click("#add")
    p.fill("[name=company]", "<b>Local</b>")
    p.fill("[name=role]", "Tester")
    p.fill("[name=cv]", "Test v2")
    p.get_by_text("Save application").click()
    p.reload()
    p.fill("#query", "tester")
    p.get_by_text("<b>Local</b>").click()
    assert p.input_value("[name=cv]") == "Test v2"
    p.select_option("select", "Offer")
    p.get_by_text("Save application").click()
    assert "Tester" in p.locator("section").nth(2).inner_text()
    p.get_by_text("Tester").click()
    p.on("dialog", lambda d: d.accept())
    p.click("#remove")
    assert not p.get_by_text("Tester").count()
    p.set_viewport_size({"width": 375, "height": 780})
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    server.shutdown()
