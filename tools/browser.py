"""Shared Chromium launch for the browser tests."""
import os
from pathlib import Path

def chromium(p,extra=()):
 # CHROMIUM names the browser. Without a usable path Playwright's own Chromium is launched.
 paths=[os.environ.get('CHROMIUM'),'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome']
 path=next((x for x in paths if x and Path(x).exists()),None)
 # SwiftShader gives WebGL on machines without a GPU.
 return p.chromium.launch(executable_path=path,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',*extra])
