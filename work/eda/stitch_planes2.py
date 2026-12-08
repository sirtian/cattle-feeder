import json, math
G=json.load(open('work/eda/geom_final340.json'))
TR,VS=G['tracks'],G['vias']
PADS=json.load(open('work/eda/pad_shapes340.json'))
# map pad shapes by comp,num
PS={}
for p in PADS: PS[(p['comp'],p['num'])]=p
pads=G['pads']
jobs=[p for p in pads if p['net'] in ('GND','24V_P') and not p['comp'].startswith(('J','K'))]
CLR=5.0; OUR=4.0; VR=12.0
def half(p):
    sh=p.get('shape') if p else None
    try:
        if sh and len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        elif sh and len(sh)==2: w=h=float(sh[1])
        else: w=h=20.0
    except: w=h=20.0
    if int((p or {}).get('rot') or 0)%180==90: w,h=h,w
    return w/2,h/2
def rdist(px,py,cx,cy,hw,hh): return math.hypot(max(abs(px-cx)-hw,0),max(abs(py-cy)-hh,0))
def dseg(px,py,x1,y1,x2,y2):
    dx,dy=x2-x1,y2-y1; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((px-x1)*dx+(py-y1)*dy)/L))
    return math.hypot(px-(x1+t*dx),py-(y1+t*dy))
# spatial grid for tracks/vias/pads
CELL=40.0
grid=defaultdict=None
from collections import defaultdict
gtr=defaultdict(list); gvia=defaultdict(list); gpad=defaultdict(list)
def key(x,y): return (int(math.floor(x/CELL)),int(math.floor(y/CELL)))
for t in TR:
    x1,y1,x2,y2=t['x1'],t['y1'],t['x2'],t['y2']
    kx0,ky0=key(min(x1,x2),min(y1,y2)); kx1,ky1=key(max(x1,x2),max(y1,y2))
    for kx in range(kx0,kx1+1):
        for ky in range(ky0,ky1+1): gtr[(kx,ky)].append(t)
for v in VS: gvia[key(v['x'],v['y'])].append(v)
for p in pads:
    pp=PS.get((p['comp'],p['num']))
    gpad[key(p['x'],p['y'])].append(p)
newvias=[]; news=[]
def near(cx,cy):
    kx0,ky0=key(cx-40,cy-40); kx1,ky1=key(cx+40,cy+40)
    ts=[];vs=[];ps=[]
    for kx in range(kx0,kx1+1):
        for ky in range(ky0,ky1+1):
            ts+=gtr.get((kx,ky),[]); vs+=gvia.get((kx,ky),[]); ps+=gpad.get((kx,ky),[])
    return ts,vs,ps
def via_ok(x,y,net):
    ts,vs,ps=near(x,y)
    for t in ts:
        if t['net'] in (net,'GND','24V_P'): continue
        if dseg(x,y,t['x1'],t['y1'],t['x2'],t['y2']) < (t.get('w') or 8)/2+CLR+VR: return False
    for v in vs:
        if math.hypot(x-v['x'],y-v['y']) < 30: return False
    for q in ps:
        if q['net'] in (net,): continue
        pp=PS.get((q['comp'],q['num'])); hw,hh=half(pp)
        if rdist(x,y,q['x'],q['y'],hw,hh) < VR+(0 if q['net'] in ('GND','24V_P') else CLR): return False
    return True
def track_ok(px,py,x,y,net):
    L=math.hypot(x-px,y-py); n=max(2,int(L/2))
    for i in range(n+1):
        t=i/n; sx=px+(x-px)*t; sy=py+(y-py)*t
        ts,vs,ps=near(sx,sy)
        for tr in ts:
            if tr['net'] in (net,) or tr['layer'] not in (1,): continue
            if dseg(sx,sy,tr['x1'],tr['y1'],tr['x2'],tr['y2']) < (tr.get('w') or 8)/2+CLR+OUR: return False
        for v in vs:
            if v['net'] in (net,): continue
            if math.hypot(sx-v['x'],sy-v['y']) < CLR+(v.get('d') or 24)/2+OUR: return False
        for q in ps:
            if q['net'] in (net,): continue
            pp=PS.get((q['comp'],q['num'])); hw,hh=half(pp)
            if rdist(sx,sy,q['x'],q['y'],hw,hh) < CLR+OUR: return False
    return True
out=[]
for p in jobs:
    net=p['net']; px,py=p['x'],p['y']; found=None
    for rad in range(30,181,10):
        for k in range(36):
            a=2*math.pi*k/36; x=px+rad*math.cos(a); y=py+rad*math.sin(a)
            if via_ok(x,y,net) and track_ok(px,py,x,y,net): found=(x,y); break
        if found: break
    if found:
        gvia[key(found[0],found[1])].append({'x':found[0],'y':found[1],'net':net,'d':24.0})
        gtr[key((px+found[0])/2,(py+found[1])/2)].append({'net':net,'layer':1,'x1':px,'y1':py,'x2':found[0],'y2':found[1],'w':8.0})
        out.append({'comp':p['comp'],'num':p['num'],'net':net,'pad':[px,py],'via':[round(found[0],1),round(found[1],1)]})
    else:
        out.append({'comp':p['comp'],'num':p['num'],'net':net,'pad':[px,py],'via':None})
json.dump(out,open('work/eda/plane_stitch.json','w'))
print('ok',len(out),'found',sum(1 for o in out if o['via']))
miss=[o for o in out if not o['via']]
print('missing',len(miss),[(o['comp'],o['num'],o['net']) for o in miss[:15]])
