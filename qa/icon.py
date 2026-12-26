# the app icon, drawn from the game's own sprites
from playwright.sync_api import sync_playwright
import base64
from PIL import Image
import io
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page();pg.goto('http://localhost:8123/index.html?lang=th');pg.wait_for_function("document.getElementById('load').style.display=='none'",timeout=60000);pg.evaluate("G.thm='off';THK='';redress();0")
    for name,S,dy in (('icon',188,0),('mask',228,0)):
        d=pg.evaluate("""([S,dy])=>{const c=newCanvas(S,S),x=c.getContext('2d');const B=['#8fd0e6','#a8dcea','#c3e8ee','#ddf3ef'];for(let y=0;y<S;y++){const t=y/S*3.2;for(let q=0;q<S;q++){const i=Math.floor(t),f=t-i,D=((q&1)*2+(y&1)*3)%4/4;x.fillStyle=B[Math.min(3,i+(f>D?1:0))];x.fillRect(q,y,1,1)}}
          const o=(S-172)/2,s=bSprite('house',0).body,cl=(X,Y)=>{x.fillStyle='#ffffff';for(const [a,b,w,h] of [[6,4,30,8],[12,0,16,4],[2,8,40,4]])x.fillRect(X+a,Y+b,w,h)};cl(o-8,o+34);cl(o+134,o+18);
          const X=Math.round((S-s.w)/2),Y=o+4,cx0=S/2,gy=Y+s.h-82,W0=84;/* a small floating island under the house */
          const row=(y,w,c)=>{x.fillStyle=c;x.fillRect(Math.round(cx0-w),y,Math.round(w*2),1)};
          for(let i=0;i<W0;i++){const t=i<42?i:84-i,w=t*2+4;row(gy+i,w+3,'#4a3048')}
          for(let i=0;i<46;i++){const w=Math.max(0,86-i*1.5-((i*7)%5));row(gy+44+i,w+2,'#4a3048')}
          for(let i=0;i<44;i++){const w=Math.max(0,84-i*1.5-((i*7)%5));row(gy+43+i,w,i<9?'#b98258':i<22?'#a06a4c':'#855343')}
          for(let i=0;i<W0-1;i++){const t=i<42?i:84-i,w=t*2+2;row(gy+i,w,(i>>1)%7==3?'#7fbb60':'#8cc56a')}
          x.drawImage(s.cv,X,Y);const k=icon('key'),z=5,kx=S-o-68,ky=S-o-66;x.imageSmoothingEnabled=false;for(const [a,b] of [[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,2],[-2,2],[2,-2]]){const t=newCanvas(12,12),q=t.getContext('2d');q.drawImage(k,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff8ea';q.fillRect(0,0,12,12);x.drawImage(t,kx+a*1.4,ky+b*1.4,12*z,12*z)}x.drawImage(k,kx,ky,12*z,12*z);return c.toDataURL()}""",[S,dy])
        im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
        if name=='icon':
            big=im.resize((188*8,188*8),Image.NEAREST);big.resize((512,512),Image.LANCZOS).save('icons/icon-512.png');big.resize((192,192),Image.LANCZOS).save('icons/icon-192.png');big.resize((180,180),Image.LANCZOS).save('icons/apple-touch-icon.png')
        else: im.resize((228*8,228*8),Image.NEAREST).resize((512,512),Image.LANCZOS).save('icons/icon-mask.png')
    b.close()
m=Image.new('RGB',(1120,530),'#fff');m.paste(Image.open('icons/icon-512.png'),(8,8));m.paste(Image.open('icons/icon-mask.png'),(528,8));m.paste(Image.open('icons/apple-touch-icon.png').resize((60,60),Image.LANCZOS),(1050,8));m.save('/tmp/ic1.png')
