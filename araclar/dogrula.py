import sys
HU,SU,SA,OW,OH,KOSU,G,DM,ZP,CZ,FPS=24,40,14,14,20,4,1,12,-11,-10,30
W,H=HU*SU,HU*SA; TUR=1
def kodCoz(k):
    d,s="",""
    for ch in k[4:]:
        if ch.isdigit(): s+=ch; continue
        d+=ch*(int(s) if s else 1); s=""
    return [list(r) for r in d.split('/')]
def ozet(k):
    t=0
    for i,ch in enumerate(k): t=(t+(i+1)*ord(ch))%65536
    return f"{t:04x}"
def tekrarCoz(k):
    p=k.split('-'); hm=[]; s=""
    for ch in p[2]:
        if ch.isdigit(): s+=ch; continue
        hm+=["abcdef".index(ch)]*(int(s) if s else 1); s=""
    return p[1],hm,p[3] if len(p)==4 else None
HAM=[(0,0),(-1,0),(1,0),(0,1),(-1,1),(1,1)]
def kati(b,c,r,o): return 0<=r<SA and 0<=c<SU and (b[r][c]=='#' or (b[r][c]=='D' and not o['anahtar']))
def kutu(b,x,y,o):
    for r in range(y//HU,(y+OH-1)//HU+1):
        for c in range(x//HU,(x+OW-1)//HU+1):
            if kati(b,c,r,o): return True
    return False
def kes(ax,ay,aw,ah,bx,by,bw,bh): return ax<bx+bw and ax+aw>bx and ay<by+bh and ay+ah>by
def tavan(b,c,r): return TUR>=2 and r>0 and b[r-1][c]=='#' and not (r+1<SA and b[r+1][c]=='#')
def yeni(b):
    for r in range(SA):
        for c in range(SU):
            if b[r][c]=='S': return dict(x=c*HU+(HU-OW)//2,y=(r+1)*HU-OH,vy=0,yerde=False,hh=1,coin=set(),kare=0,bitti=None,yc=1,anahtar=False)
def adim(b,o,yon,z):
    if o['bitti']: return
    o['kare']+=1; vx=yon*KOSU
    if z:
        if o['yerde']: o['vy']=ZP*o['yc']; o['yerde']=False
        elif o['hh']>0: o['vy']=CZ*o['yc']; o['hh']-=1
    o['vy']=max(-DM,min(o['vy']+G*o['yc'],DM))
    if vx:
        nx=max(0,min(W-OW,o['x']+vx))
        if kutu(b,nx,o['y'],o):
            nx=((nx+OW-1)//HU)*HU-OW if vx>0 else (nx//HU+1)*HU
        o['x']=nx
    ny=o['y']+o['vy']; o['yerde']=False
    if kutu(b,o['x'],ny,o):
        if o['vy']>0:
            ny=((ny+OH-1)//HU)*HU-OH
            if o['yc']>0: o['yerde']=True; o['hh']=1
        else:
            ny=(ny//HU+1)*HU
            if o['yc']<0: o['yerde']=True; o['hh']=1
        o['vy']=0
    o['y']=ny
    if o['y']>H or (o['yc']<0 and o['y']+OH<0): o['bitti']='oldu'; return
    x,y=o['x'],o['y']
    for r in range(y//HU,(y+OH-1)//HU+1):
        for c in range(x//HU,(x+OW-1)//HU+1):
            if not(0<=r<SA and 0<=c<SU): continue
            t=b[r][c]; hx,hy=c*HU,r*HU
            if t=='^' and kes(x,y,OW,OH,hx+4,hy if tavan(b,c,r) else hy+10,16,14): o['bitti']='oldu'; return
            if t=='o' and kes(x,y,OW,OH,hx+6,hy+6,12,12): o['coin'].add((c,r))
            if t=='F' and kes(x,y,OW,OH,hx+4,hy,16,24): o['bitti']='kazandi'
pb,pr=sys.argv[1],sys.argv[2]
b=kodCoz(pb); oz,hm,og=tekrarCoz(pr)
print("özet kod:",oz,"bölüm:",ozet(pb),"eşleşiyor" if oz==ozet(pb) else "EŞLEŞMİYOR")
o=yeni(b)
for h in hm:
    adim(b,o,*HAM[h])
    if o['bitti']: break
tc=sum(1 for r in b for c in r if c=='o')
print(f"sonuç={o['bitti']} kare={o['kare']}/{len(hm)} süre={o['kare']/FPS:.1f}sn coin={len(o['coin'])}/{tc} öğrenme oyunu={og}")
