"""Serve the built simulator at a Pages project path and verify the helm and chart."""
import functools
import http.server
import pathlib
import tempfile
import threading
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as root:
    pathlib.Path(root, 'sailing-sim').symlink_to(pathlib.Path('docs').resolve(), target_is_directory=True)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
        errors, assets = [], set()
        page.on('pageerror', lambda error: errors.append(str(error)))
        def check(response):
            assets.add(response.url.split('/')[-1])
            if response.status >= 400 or '/sailing-sim/' not in response.url:
                errors.append((response.status, response.url))
        page.on('response', check)
        page.goto(f'http://127.0.0.1:{server.server_port}/sailing-sim/')
        page.wait_for_function("document.querySelector('#pressure').textContent.includes('inHg')", timeout=60000)
        page.locator('#map').tap(timeout=60000)
        page.locator('#atlas').wait_for(state='visible')
        print('Chart position', page.locator('#boatCoords').inner_text())
        assert {'pine.webp', 'detail.webp', 'sky.webp', 'water.jpg', 'stone.webp'} <= assets, assets
        assert any(asset.endswith('.woff2') for asset in assets)
        assert not errors, errors
        print('Passed Pages path, textures, fonts, helm and chart')
        browser.close()
        server.shutdown()
