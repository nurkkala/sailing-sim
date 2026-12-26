"""Turn the Vite build into one local, self-contained HTML file."""
import base64,json,mimetypes,re,sys
from pathlib import Path

def data(path):
    encoded=base64.b64encode(path.read_bytes()).decode()
    kind='image/webp' if path.suffix=='.webp' else mimetypes.guess_type(path)[0]
    return 'data:'+kind+';base64,'+encoded

build=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
assets=build/'assets'
html=(build/'index.html').read_text()
css=next(assets.glob('*.css')).read_text()
js=next(assets.glob('*.js')).read_text()
for font in assets.glob('*.woff2'):
    css=re.sub(r'(?:/?assets/|\./)?'+re.escape(font.name),lambda _:data(font),css)
images={p.name:data(p) for p in build.glob('*') if p.suffix in ('.jpg','.png','.webp')}
notices=(build/'THIRD_PARTY_NOTICES.txt').read_text()
html=re.sub('<link rel="stylesheet".*?>',lambda _:'<style>'+css+'</style>',html)
# The single file has no neighbours, so it cannot offer a home-screen manifest or icons.
html=re.sub('<link rel="(?:manifest|apple-touch-icon|icon)".*?>\n?','<link rel="icon" href="data:,">',html,count=1)
html=re.sub('<link rel="(?:manifest|apple-touch-icon|icon)" href="(?!data:).*?>\n?','',html)
inline='<script>window.sailingAssets='+json.dumps(images)+'</script><script type="module">'+js.replace('</script','<\\/script')+'</script>'
html=re.sub('<script type="module".*?</script>',lambda _:inline,html)
html+='\n<!--'+notices.replace('--','—')+'-->'
# A reload during packaging should see the complete previous or next build.
target=Path(sys.argv[2] if len(sys.argv)>2 else 'Apostle-Islands.html')
staged=build/'standalone.html.tmp'
staged.write_text(html)
staged.replace(target)
print('Ready to reload',target)
