"""Shared Chromium launch for the browser tests."""
import os
from pathlib import Path

def chromium(p,extra=(),soft=False,profile=None):
 # CHROMIUM names the browser. Without a usable path Playwright's own Chromium is launched.
 paths=[os.environ.get('CHROMIUM'),'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome']
 path=next((x for x in paths if x and Path(x).exists()),None)
 # SwiftShader gives WebGL on machines without a GPU. GPU=1 uses the real one: faster, but not what CI runs.
 # soft=True is for a test that needs slow frames, whatever the machine.
 # Headless Chromium falls back to SwiftShader unless told otherwise, so the flag must be explicit.
 gl=['--enable-gpu'] if os.environ.get('GPU')=='1' and not soft else ['--enable-unsafe-swiftshader','--use-angle=swiftshader']
 options=dict(executable_path=path,args=['--no-sandbox',*gl,*extra])
 if profile:return p.chromium.launch_persistent_context(profile,**options)
 return p.chromium.launch(**options)
