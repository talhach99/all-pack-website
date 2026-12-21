from PIL import Image,ImageDraw,ImageFont,ImageFilter
M=Image.open('tex/mark.png')
def font(sz,w=500):
    f=ImageFont.truetype('tex/pjs.ttf',sz); f.set_variation_by_axes([w]); return f
class A:
    """face artwork: colour picture + foil mask"""
    def __init__(s,w,h,bg,px=1000): s.k=px; s.w,s.h=int(w*px),int(h*px); s.c=Image.new('RGB',(s.w,s.h),bg); s.f=Image.new('L',(s.w,s.h),0); s.dc=ImageDraw.Draw(s.c); s.df=ImageDraw.Draw(s.f)
    def mark(s,cx,cy,w,col=None):
        W=int(w*s.k); m=M.resize((W,int(W*M.height/M.width)),Image.LANCZOS); p=(int(cx*s.w-W/2),int(cy*s.h-m.height/2))
        if col: s.c.paste(Image.new('RGB',m.size,col),p,m)
        else: s.f.paste(255,p+(p[0]+m.width,p[1]+m.height),m)
    def text(s,cx,cy,t,sz,col=None,w=500,tr=0,anchor='mm'):
        f=font(int(sz*s.k),w); d=s.dc if col else s.df; c=col or 255
        if tr:
            W=sum(f.getlength(ch)+tr*s.k for ch in t)-tr*s.k; x=cx*s.w-(W/2 if anchor[0]=='m' else 0)
            for ch in t: d.text((x,cy*s.h),ch,font=f,fill=c,anchor='lm'); x+=f.getlength(ch)+tr*s.k
        else: d.text((cx*s.w,cy*s.h),t,font=f,fill=c,anchor=anchor)
    def rect(s,x0,y0,x1,y1,col=None,line=0):
        d=s.dc if col else s.df; b=[int(x0*s.w),int(y0*s.h),int(x1*s.w),int(y1*s.h)]
        if line: d.rectangle(b,outline=col or 255,width=max(1,int(line*s.k)))
        else: d.rectangle(b,fill=col or 255)
    def inset(s,m,line,col=None):
        d=s.dc if col else s.df; q=int(m*s.k); d.rectangle([q,q,s.w-q,s.h-q],outline=col or 255,width=max(1,int(line*s.k)))
    def save(s,n): s.c.save(f'tex/{n}_c.png'); s.f.save(f'tex/{n}_f.png')
N='#13235F';W='#F6F3EC';K='#C49A68'
# folding carton fronts (0.62 x 1.5)
a=A(.62,1.5,W); a.rect(0,.70,1,1,N); a.rect(0,.695,1,.702); a.mark(.5,.17,.40); a.text(.5,.36,'Vitamin C',.074,N,600); a.text(.5,.42,'Brightening serum',.036,'#535A6B',400); a.rect(.42,.475,.58,.478); a.text(.5,.80,'30 ml',.05,None,600); a.text(.5,.86,'1.0 fl oz',.03,None,400); a.save('fc1')
a=A(.5,1.5,W); a.rect(0,.70,1,1,N); a.rect(0,.695,1,.702)
for i,l in enumerate(('Apply two to three drops','to clean skin. Follow with','moisturizer. For external','use only.')): a.text(.14,.18+i*.033,l,.027,'#535A6B',400,anchor='lm')
a.text(.14,.42,'Batch',.024,N,600,anchor='lm');a.text(.14,.45,'Expiry',.024,N,600,anchor='lm');a.rect(.42,.412,.86,.428,'#E3DED2');a.rect(.42,.442,.86,.458,'#E3DED2')
import random;random.seed(2);x=.2;a.rect(.14,.78,.86,.92,'#FFFFFF')
while x<.8: q=random.choice([.006,.012,.018]);a.rect(x,.79,min(.8,x+q),.90,'#10131F');x+=q+random.choice([.007,.012])
a.save('fs1')
a=A(.62,1.5,N); a.inset(.035,.005); a.inset(.05,.0022); a.mark(.5,.30,.42); a.text(.5,.52,'Night cream',.066,None,500); a.text(.5,.575,'Rich repair formula',.034,None,400); a.rect(.40,.63,.60,.632); a.text(.5,.87,'50 ml',.042,None,600); a.save('fc2')
a=A(.62,.62,W); a.rect(0,.72,1,1,N); a.rect(0,.71,1,.722); a.mark(.5,.30,.38); a.text(.5,.50,'Eye cream',.055,N,600); a.text(.5,.86,'15 ml',.04,None,600); a.save('fc3')
# bottle label (wraps)
a=A(1.2,.34,W,1200); a.mark(.5,.30,.27,N); a.text(.5,.56,'Vitamin C',.05,N,600); a.text(.5,.76,'30 ml',.03,'#535A6B',400); a.save('lab')
# rigid lid top and mailer lid inside
a=A(2.0,1.4,N,900); a.inset(.09,.008); a.inset(.115,.003); a.mark(.5,.33,1.02); a.text(.5,.45,'THE PACKAGING EXPERTS',.036,None,500,.014); a.save('lid')
a=A(2.2,1.5,N,900); a.mark(.5,.44,1.15); a.text(.5,.60,'Made for your brand',.075,None,500); a.save('ml')
a=A(.95,.62,W,1200); a.inset(.03,.004); a.text(.5,.40,'Thank you',.12,N,500); a.mark(.5,.68,.34); a.save('card')
# bags
a=A(1.2,1.62,N,1000); a.mark(.5,.50,.80); a.rect(0,.93,1,.934); a.save('bag1')
a=A(.86,1.1,W,1000); a.mark(.5,.50,.58); a.rect(0,.92,1,.925); a.save('bag2')
# shipping carton sides, ink only (transparent mask in f)
def ship(w,h,n,logo):
    a=A(w,h,K,900); a.mark(.5,.45,logo); d=a.df;k=a.k
    def up(x,y,z):
        d.rectangle([x,y,x+z,y+z],outline=255,width=int(.008*k))
        for q in(.3,.7): c=x+z*q; d.rectangle([c-z*.05,y+z*.38,c+z*.05,y+z*.72],fill=255); d.polygon([(c-z*.15,y+z*.40),(c+z*.15,y+z*.40),(c,y+z*.17)],fill=255)
        d.rectangle([x+z*.15,y+z*.78,x+z*.85,y+z*.84],fill=255)
    def glass(x,y,z):
        d.rectangle([x,y,x+z,y+z],outline=255,width=int(.008*k)); d.polygon([(x+z*.28,y+z*.16),(x+z*.72,y+z*.16),(x+z*.64,y+z*.5),(x+z*.36,y+z*.5)],fill=255); d.rectangle([x+z*.47,y+z*.5,x+z*.53,y+z*.78],fill=255); d.rectangle([x+z*.32,y+z*.77,x+z*.68,y+z*.83],fill=255)
    z=.15*k; up(a.w-z*2.6,a.h-z*1.45,z); glass(a.w-z*1.45,a.h-z*1.45,z)
    a.text(.065,.895,'5-ply corrugated',.045,None,600,anchor='lm'); a.save(n)
ship(1.9,1.2,'sh1',1.0); ship(1.4,1.2,'sh2',.8); ship(1.25,.8,'sh3',.68); ship(.95,.8,'sh4',.55)
