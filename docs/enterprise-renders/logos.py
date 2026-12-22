"""Swap 'YOUR LOGO' for the ALLPACK logo on the cream product photos. Usage: logos.py <repo> <logo.jpg>"""
import sys,cv2,numpy as np
R,L=sys.argv[1:3]; K=2
# logo -> premultiplied palette layers
src=cv2.imread(L)[:,:,::-1].astype(np.float32)[425:795,45:1235]
al=np.clip((250-src[...,0])/200,0,1)
pal=np.array([[10,32,140],[43,73,255],[34,195,238],[45,55,80]],np.float32)
def logo(tag=True):
    a=al.copy(); s=src
    if not tag: a=a[:270]; s=s[:270]
    d=((s[...,None,:]-pal)**2).sum(-1); solid=a>.95
    idx=d.argmin(-1).astype(np.uint8); idx[~solid]=255
    # spread solid colours outwards so soft edges keep the right colour
    out=np.zeros(s.shape,np.float32)
    dist,lab=cv2.distanceTransformWithLabels((~solid).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(solid); lut=np.zeros(lab.max()+1,np.uint8); lut[lab[ys,xs]]=idx[ys,xs]
    return pal[lut[lab]],a
def erase(im,box,shift,thr=7):
    x0,y0,x1,y1=[v*K for v in box]; h,w=im.shape[:2]
    m=np.zeros((h,w),np.float32); m[y0:y1,x0:x1]=1
    keep=1-m
    # low frequency from the surroundings, grain from a clean patch
    y0p,y1p,x0p,x1p=y0-60,y1+60,x0-60,x1+60
    small=im[y0p:y1p,x0p:x1p].astype(np.uint8); mm=(m[y0p:y1p,x0p:x1p]*255).astype(np.uint8)
    f=4; sm=cv2.resize(cv2.GaussianBlur(small,(0,0),5),None,fx=1/f,fy=1/f,interpolation=cv2.INTER_AREA); ms=cv2.resize(cv2.dilate(mm,np.ones((25,25))),(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)
    a=sm.astype(np.float32); b=ms>0
    a[b]=a[~b].mean(0)
    for _ in range(4000):
        g=cv2.blur(a,(3,3)); a[b]=g[b]
    low=cv2.resize(a,(x1p-x0p,y1p-y0p),interpolation=cv2.INTER_CUBIC)
    if len(shift)==4:   # grain from a clean patch, mirrored out to size
        a0,b0,a1,b1=[v*K for v in shift]; p=im[b0:b1,a0:a1].astype(np.float32); p=p-cv2.GaussianBlur(p,(0,0),6)
        hh,ww=y1p-y0p,x1p-x0p; ri=np.abs((np.arange(hh)%(2*p.shape[0]-2))-(p.shape[0]-1)); ci=np.abs((np.arange(ww)%(2*p.shape[1]-2))-(p.shape[1]-1)); hi=p[ri][:,ci]
    else:
        dx,dy=shift[0]*K,shift[1]*K
        p=im[y0p+dy:y1p+dy,x0p+dx:x1p+dx].astype(np.float32); hi=p-cv2.GaussianBlur(p,(0,0),6)
    ff=cv2.GaussianBlur(cv2.dilate(mm,np.ones((9,9))).astype(np.float32)/255,(0,0),4)[...,None]
    t=im[y0p:y1p,x0p:x1p]; im[y0p:y1p,x0p:x1p]=t*(1-ff)+(low+hi)*ff
def place(im,quad,mode='ink'):
    quad,tag=quad if isinstance(quad,tuple) else (quad,True)
    c,a=logo(tag); h,w=a.shape
    H=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(quad)*K)
    q=np.float32(quad)*K; sc=np.linalg.norm(q[1]-q[0])/w
    if sc<.6: a=cv2.GaussianBlur(a,(0,0),.42/sc); c=cv2.GaussianBlur(c,(0,0),.42/sc)
    S=(im.shape[1],im.shape[0])
    A=cv2.warpPerspective(a,H,S,flags=cv2.INTER_LINEAR); C=cv2.warpPerspective(c,H,S,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    A=cv2.GaussianBlur(A,(0,0),.7)[...,None]
    if mode=='ink':
        lum=im.mean(-1,keepdims=True); sh=lum/np.maximum(cv2.GaussianBlur(lum,(0,0),25)[...,None],1)
        base=cv2.GaussianBlur(im,(0,0),3); ink=C*(.90+.10*base/255)*sh+4
        im[:]=im*(1-A*.96)+ink*A*.96
    elif mode=='light':
        lum=im.mean(-1,keepdims=True); sh=lum/np.maximum(cv2.GaussianBlur(lum,(0,0),25)[...,None],1)
        blue=(C[...,:1]<44.)&(C[...,2:]>200)
        cy=(np.abs(C-pal[2]).sum(-1,keepdims=True)<60)
        W=np.where(cy,np.float32([60,196,232]),np.float32([238,236,230]))
        im[:]=im*(1-A*.95)+W*sh*A*.95
    else:
        yy,xx=np.mgrid[0:S[1],0:S[0]].astype(np.float32)
        u=((xx-q[0,0])*(q[1,0]-q[0,0])+(yy-q[0,1])*(q[1,1]-q[0,1]))/np.sum((q[1]-q[0])**2)
        v=(yy-q[:,1].min())/np.ptp(q[:,1])
        t=.5+.5*np.sin(u*9.5+v*3.2+.6); t=(t**1.25)[...,None]
        G=np.float32([186,134,64])*(1-t)+np.float32([252,226,164])*t
        e=A[...,0]; ed=(np.roll(e,2,0)-np.roll(e,-2,0))[...,None]
        im[:]=im*(1-A)+np.clip(G-ed*38,0,255)*A
def rect(cx,cy,w,tag=True,sk=0):
    h=w*(370 if tag else 270)/1190
    return [[cx-w/2,cy-h/2],[cx+w/2,cy-h/2+sk*w],[cx+w/2,cy+h/2+sk*w],[cx-w/2,cy+h/2]],tag
def load(n):
    i=cv2.imread(f'{R}/public/photos/{n}.webp')[:,:,::-1]
    return cv2.resize(i,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
def save(im,n):
    o=np.clip(im,0,255).astype(np.uint8)[:,:,::-1]; cv2.imwrite(f'{R}/public/photos/{n}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(f'{n}.png',o)
i=load('prod-gift-box-lid'); erase(i,(352,220,667,322),(400,150,640,212))
# lid plane: map a flat rectangle on the lid
lid=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),np.float32([[319,98],[765,155],[722,385],[259,384]]))
pq=cv2.perspectiveTransform(np.float32([[[.165,.39],[.80,.39],[.80,.75],[.165,.75]]]),lid)[0]
# keep the logo's own proportions
a,b=pq[0],pq[1]; d=pq[3]-pq[0]; e=pq[2]-pq[1]; W=np.linalg.norm(b-a); k=W*370/1190/np.linalg.norm(d)
place(i,[a,b,b+e*k,a+d*k],mode='gold'); save(i,'ent-rigid-allpack-v1')
i=load('prod-cosmetic-carton'); erase(i,(348,290,562,370),(0,-78)); place(i,rect(453,330,222)); save(i,'ent-carton-allpack-v1')
i=load('prod-kraft-mailer-cream-v1'); erase(i,(350,350,614,398),(0,90)); place(i,rect(480,372,300)); save(i,'ent-mailer-allpack-v1')
i=load('prod-paper-bags')
for bx,sh in [((98,428,230,547),(75,552,240,586)),((369,374,532,514),(330,522,560,570)),((679,345,853,497),(645,505,860,565))]: erase(i,bx,sh)
place(i,rect(163,478,148,False)); place(i,rect(450,440,186,False)); place(i,rect(766,415,200,False),mode='light'); save(i,'ent-bags-allpack-v1')
i=load('prod-shipping-boxes-stacked'); erase(i,(398,218,564,256),(0,50)); erase(i,(343,493,619,543),(0,62))
place(i,rect(480,236,196,False)); place(i,rect(481,520,290)); save(i,'ent-shipping-allpack-v1')
