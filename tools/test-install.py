"""Home-screen installation: a manifest scoped to wherever the site is served, and icons that load."""
import io,json,os,re,sys
from urllib.parse import urljoin
from urllib.request import urlopen
from PIL import Image

url=sys.argv[1] if len(sys.argv)>1 else os.environ.get('BASE_URL','http://localhost:3000/')
html=urlopen(url).read().decode()
def link(rel):
 tag=re.search(r'<link rel="%s"[^>]*href="([^"]+)"'%rel,html)
 assert tag,'no '+rel+' link'
 # Relative, so the same build works at /sailing-sim/ and under a preview folder.
 assert not tag.group(1).startswith('/') and '://' not in tag.group(1),tag.group(1)
 return urljoin(url,tag.group(1))
where=link('manifest')
manifest=json.loads(urlopen(where).read())
assert manifest['display']=='standalone' and manifest['name'] and len(manifest['short_name'])<=12
for key in ('start_url','scope','id'):
 assert manifest[key]=='./',(key,manifest[key])
# Served from the GitHub Pages path, the app starts and stays inside it.
pages='https://nurkkala.github.io/sailing-sim/'
relative=where[len(url):]
assert urljoin(urljoin(pages,relative),manifest['start_url'])==pages
assert urljoin(urljoin(pages+'preview/',relative),manifest['scope'])==pages+'preview/'
sizes=set()
for icon in manifest['icons']:
 image=Image.open(io.BytesIO(urlopen(urljoin(where,icon['src'])).read()))
 assert '%dx%d'%image.size==icon['sizes'] and image.format=='PNG',icon
 # iOS and Android fill transparent corners with black or white, so icons are opaque.
 assert image.mode=='RGB',(icon,image.mode)
 sizes.add((icon['sizes'],icon.get('purpose','any')))
assert {('192x192','any'),('512x512','any'),('512x512','maskable')}<=sizes,sizes
touch=Image.open(io.BytesIO(urlopen(link('apple-touch-icon')).read()))
assert touch.size==(180,180) and touch.mode=='RGB'
for name in ('apple-mobile-web-app-capable','mobile-web-app-capable','apple-mobile-web-app-title','theme-color'):
 assert '<meta name="%s"'%name in html,name
print('Manifest, icons and iPhone tags passed')
