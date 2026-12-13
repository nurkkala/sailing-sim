"""Home-screen installation: a manifest scoped to wherever the site is served, and icons that load."""
import json,os,re,sys
from urllib.parse import urljoin
from urllib.request import urlopen
import struct

def png(data):
 # Width, height and whether it is opaque RGB, read from the PNG header so the test needs no image library.
 assert data[:8]==b'\x89PNG\r\n\x1a\n' and data[12:16]==b'IHDR',data[:16]
 width,height,depth,colour=struct.unpack('>IIBB',data[16:26])
 return (width,height),colour==2 and b'tRNS' not in data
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
 size,opaque=png(urlopen(urljoin(where,icon['src'])).read())
 assert '%dx%d'%size==icon['sizes'],icon
 # iOS and Android fill transparent corners with black or white, so icons are opaque.
 assert opaque,icon
 sizes.add((icon['sizes'],icon.get('purpose','any')))
assert {('192x192','any'),('512x512','any'),('512x512','maskable')}<=sizes,sizes
assert png(urlopen(link('apple-touch-icon')).read())==((180,180),True)
for name in ('apple-mobile-web-app-capable','mobile-web-app-capable','apple-mobile-web-app-title','theme-color'):
 assert '<meta name="%s"'%name in html,name
print('Manifest, icons and iPhone tags passed')
