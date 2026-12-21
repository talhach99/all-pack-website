import sys; sys.path.insert(0,'/home/claude/w'); import lib; from lib import *
w,h,s=map(int,sys.argv[1:4])
sc=reset(w,h,s,bg='#0A1433',strength=.5)
navy=mat('navy','#12236A',.5,spec=.25,bump=.9,scale=170); foil=decal('foil','#DB9F45',.26); gold=mat('gold','#DB9F45',.26,1); iv=mat('iv','#EFE8D8',.6,bump=.4,scale=200)
box(4.0,2.8,.9,navy,(0,0,-.9),bevel=.03); 
mark(2.3,foil,(0,0,.0015),TOP)
for (sx,sy,ox,oy) in((3.6,.018,0,1.2),(3.6,.018,0,-1.2),(.018,2.4,1.8,0),(.018,2.4,-1.8,0)): quad(sx,sy,gold,(ox,oy,.0015),TOP)
area((.5,7,3.3),(0,0,0),11,215,'#FFFFFF',2.8); area((-4,-1,3),(0,0,0),2,70,'#FFFFFF'); 
cam((-2.0,-1.75,.95),(-.15,.05,-.02),60,fstop=1.1,focus=2.25)
render(f'/home/claude/w/r/{sys.argv[4]}.png')
