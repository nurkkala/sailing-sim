"""Shared Chromium launch for the browser tests."""
import os,sys
from pathlib import Path

def chromium(p,extra=(),soft=False,profile=None):
 # CHROMIUM names the browser. Without a usable path Playwright's own Chromium is launched.
 paths=[os.environ.get('CHROMIUM'),'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome']
 path=next((x for x in paths if x and Path(x).exists()),None)
 # Prefer Metal on local Macs. The graphics timing test always needs slow frames.
 default='1' if sys.platform=='darwin' and not os.getenv('CI') else '0'
 gpu=os.getenv('GPU',default)=='1' and not soft
 gl=['--enable-gpu'] if gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader']
 options=dict(executable_path=path,args=['--no-sandbox',*gl,*extra])
 if profile:return p.chromium.launch_persistent_context(profile,**options)
 return p.chromium.launch(**options)
