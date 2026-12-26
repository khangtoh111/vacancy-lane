# build.py <version> : one self-contained html (fonts inside), a source zip, and the home-screen app in docs/
import re,sys,zipfile,os,hashlib,base64,json,shutil
v=sys.argv[1];os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));h=open('index.html').read();FD='fonts/'
assert f"VLVER = '{v}'" in open('js/app.js').read(),'js/app.js has another version'
U={'thai':'U+2BC,U+303,U+331,U+E01-E3A,U+E3F-E5B','latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
css=''.join("@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(n,w,base64.b64encode(open(FD+f,'rb').read()).decode(),U[r]) for n,w,f,r in [('Mali',w,f'mali-{r}-{w}-normal.woff2',r) for w in (500,600,700) for r in ('thai','latin')]+[('Jersey 15',400,'jersey-15-latin-400-normal.woff2','latin')])
link=re.search(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>\n?',h)[0]
one=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>\n'+open(m[1]).read().replace('</script','<\\/script')+'\n</script>',h).replace(link,'<style>'+css+'</style>\n')
url=open('qa/appurl.txt').read().strip() if os.path.exists('qa/appurl.txt') else ''
os.makedirs('out',exist_ok=True);a=f'out/vacancy-lane-v{v}.html';open(a,'w').write(one.replace('</title>','</title>\n<script>window.VL_URL=%s</script>'%json.dumps(url),1))
# the app
shutil.rmtree('docs',ignore_errors=True);os.makedirs('docs')
head='''</title>
<script>window.VL_APP=1</script>
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" type="image/png" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="ห้องว่างจ้า!"><meta name="theme-color" content="#a8dcea">
<meta name="description" content="เกมเจ้าของห้องเช่าแบบสบาย ๆ ในเมืองลอยฟ้าสไตล์ไทย / A cosy landlord game in Thai-style sky towns"><meta property="og:title" content="ห้องว่างจ้า! Vacancy Lane"><meta property="og:image" content="cover.png">'''
app=re.sub(r'<meta name="claude:search"[^>]*>\n?','',one).replace('</title>',head,1);open('docs/index.html','w').write(app)
for f in ('icon-192.png','icon-512.png','icon-mask.png','apple-touch-icon.png','cover.png'):shutil.copy('icons/'+f,'docs/'+f)
json.dump({'id':'./','name':'ห้องว่างจ้า! Vacancy Lane','short_name':'ห้องว่างจ้า!','description':'A cosy landlord game in Thai-style sky towns','lang':'th','start_url':'./','scope':'./','display':'standalone','orientation':'any','background_color':'#a8dcea','theme_color':'#a8dcea','categories':['games'],'icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png'},{'src':'icon-mask.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open('docs/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
tag=v+'-'+hashlib.sha256(app.encode()).hexdigest()[:8]
open('docs/sw.js','w').write('''/* keeps the whole game on the phone; a new build has a new name, so the browser fetches it in the background */
const V = 'vacancy-lane-%s', F = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('vacancy-lane-') && n != V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('message', e => { if (e.data == 'go') skipWaiting(); });
addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method != 'GET' || u.origin != location.origin) return; if (r.mode == 'navigate') { const root = new URL('./', location).pathname; if (u.pathname == root || u.pathname == root + 'index.html') e.respondWith(caches.open(V).then(c => c.match('./')).then(q => q || fetch(r))); return; } e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true })).then(q => q || fetch(r))); });
'''%tag);open('docs/.nojekyll','w').write('')
b=f'out/vacancy-lane-v{v}-source.zip';z=zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED)
L=['README.md','PLAN.md','index.html','qa/sim-test.js','qa/build.py']+re.findall(r'src="(js/[^"]+)"',h)+['fonts/'+f for f in sorted(os.listdir('fonts'))]+['docs/'+f for f in sorted(os.listdir('docs'))]
for f in L:z.write(f,f'vacancy-lane-v{v}/'+f)
z.close()
for f in (a,b):print(f,os.path.getsize(f),hashlib.sha256(open(f,'rb').read()).hexdigest())
print('app',tag,sum(os.path.getsize('docs/'+f) for f in os.listdir('docs')))
