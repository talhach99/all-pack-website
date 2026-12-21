from PIL import Image, ImageFilter
import numpy as np
im=Image.open('/home/claude/all-pack-website/public/brand/allpack-logo.png').convert('RGBA').crop((0,0,660,101))
a=im.split()[3]
W,H=a.size;S=5
pad=6
c=Image.new('L',(W+2*pad,H+2*pad),0);c.paste(a,(pad,pad))
b=c.resize((c.width*S,c.height*S),Image.BICUBIC).filter(ImageFilter.GaussianBlur(4))
v=np.clip((np.asarray(b).astype(np.float32)-118)/20*0.5+.5,0,1)
m=Image.fromarray((v*255).astype('uint8'))
m.save('tex/mark.png');print(m.size)
