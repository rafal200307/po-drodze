# Posrednie ksztalty ust: prawdziwe przesuniecie warg i brody (przeplyw obrazu), nie przenikanie dwoch zdjec
import cv2,numpy as np
from PIL import Image
rd=lambda p:np.array(Image.open(p).convert('RGB'))
from warstwy import b,xx,yy,X0,Y0,X1,Y1
S=4;x0,y0,x1,y1=X0-16,Y0-16,X1+16,Y1+16
up=lambda i:cv2.resize(i[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
R=up(b);g=lambda i:cv2.cvtColor(i,cv2.COLOR_RGB2GRAY)
H,W=R.shape[:2];gx,gy=np.meshgrid(np.arange(W),np.arange(H));gx=gx.astype('f4');gy=gy.astype('f4')
def prz(a,c):
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(1);d.setVariationalRefinementIterations(20)
    f=d.calc(g(a),g(c),None);return cv2.GaussianBlur(f,(0,0),5)
wz={}
for k in 'AEOU':
    K=up(rd(f'war/pelna_{k}.png'));f=prz(K,R);h=prz(R,K)
    # g: gdzie punkt klatki K lezy w spoczynku; warp K w strone spoczynku o (1-t)
    for t in(.3,.6):
        def cof(img,fl,s):# odwrotne odwzorowanie iteracyjnie
            mx,my=gx.copy(),gy.copy()
            for _ in range(12):
                u=cv2.remap(fl,mx,my,cv2.INTER_LINEAR);mx=gx-s*u[...,0];my=gy-s*u[...,1]
            return cv2.remap(img,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        kk=cof(K,f,1-t);rr=cof(R,h,t);w=min(1,t*1.5)
        wz[k,t]=(kk*w+rr*(1-w)).clip(0,255).astype('u1')
rows=[]
for k in 'AEOU':rows.append(np.hstack([R,wz[k,.3],wz[k,.6],up(rd(f'war/pelna_{k}.png'))]))
Image.fromarray(np.vstack(rows)).resize((W*2,H*2)).save('t/morf.png');print(W,H)
# ---- klatki do aplikacji: otwarcie A15..A80, zaokraglenie U50,U100,O100
def cof(img,fl,s):
    mx,my=gx.copy(),gy.copy()
    for _ in range(12):
        u=cv2.remap(fl,mx,my,cv2.INTER_LINEAR);mx=gx-s*u[...,0];my=gy-s*u[...,1]
    return cv2.remap(img,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def kl(k,t):
    K=up(rd(f'war/pelna_{k}.png'))
    if t>=1:return K
    w=min(1,t*1.5);return (cof(K,prz(K,R),1-t).astype('f4')*w+cof(R,prz(R,K),t).astype('f4')*(1-w)).clip(0,255).astype('u1')
tw=(((xx-188)/54.)**2+((yy-199)/45.)**2<1).astype(np.uint8)*255;al=cv2.GaussianBlur(cv2.erode(tw,np.ones((9,9),np.uint8)),(0,0),4)[Y0:Y1,X0:X1]
import subprocess
for n,k,t in[('a1','A',.14),('a2','A',.28),('a3','A',.42),('a4','A',.58),('a5','A',.78),('u1','U',.5),('u2','U',1),('u3','O',1)]:
    f=cv2.resize(kl(k,t),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)[16:-16,16:-16];Image.fromarray(np.dstack([f,al])).save(f'war/{n}.png')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'war/{n}.png','-c:v','libwebp','-quality','90',f'pod/{n}.webp'],check=True)
