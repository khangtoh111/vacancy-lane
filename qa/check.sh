cd "$(dirname "$0")/.."; python3 - <<'P'
import re
h=open('index.html').read();fs=re.findall(r'src="(js/[^"]+)"',h)
open('/tmp/all.js','w').write('\n'.join(open(f).read() for f in fs))
P
node --check /tmp/all.js 2>&1 | head -4
