src=open('/home/claude/w/art.py').read().split("N='#13235F'")[0]; exec(src)
W='#FAF9F6'; N='#15295F'; G='#6A7180'
def front(n,acc,t1,t2,sub,cnt):
    a=A(.62,1.34,W,1500); a.rect(0,.70,1,1,acc); a.mark(.30,.085,.26,N)
    a.text(.10,.25,t1,.088,N,600,anchor='lm'); a.text(.10,.325,t2,.088,N,600,anchor='lm'); a.rect(.10,.39,.26,.394,acc); a.text(.10,.435,sub,.036,G,500,anchor='lm')
    a.text(.10,.87,cnt,.085,'#FFFFFF',600,anchor='lm'); a.text(.10,.925,'film-coated tablets',.032,'#FFFFFF',500,anchor='lm'); a.save(n)
def side(n,acc):
    a=A(.34,1.34,W,1500); a.rect(0,.70,1,1,acc)
    for i,l in enumerate(('Batch','Expiry')): a.text(.14,.13+i*.05,l,.026,N,600,anchor='lm'); a.rect(.46,.118+i*.05,.86,.142+i*.05,'#E4E2DB')
    for i in range(6): a.rect(.14,.27+i*.026,.86 if i%3 else .70,.276+i*.026,'#CFCDC6')
    a.save(n)
front('ph1','#1E4E8C','Immune','Support','Vitamin C, D and zinc','60'); side('ps1','#1E4E8C')
front('ph2','#C4705A','Daily','Energy','Vitamin B complex','30'); side('ps2','#C4705A')
