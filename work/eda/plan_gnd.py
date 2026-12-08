import json, math, re
from collections import defaultdict

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']
fills=json.load(open('work/eda/gnd_data.json',encoding='utf-8'))['fills']

def parse(src):
    subs=[src] if src and isinstance(src[0],(int,float)) else src
    out=[]
    for sub in subs:
        pts=[]; i=0; n=len(sub)
        x,y=sub[0],sub[1]; pts.append((x,y)); i=2
        while i<n:
            tok=sub[i]; i+=1
            if tok=='L': x,y=sub[i],sub[i+1]; i+=2
            elif tok=='ARC': a=sub[i]; x,y=sub[i+1],sub[i+2]; i+=3
            elif isinstance(tok,(int,float)): x=float(tok); y=sub[i]; i+=1
            else: break
            pts.append((x,y))
        out.append(pts)
    return out

def inside(p, rings):
    cnt=0; x,y=p
    for pts in rings:
        m=len(pts)
        for i in range(m):
            x1,y1=pts[i]; x2,y2=pts[(i+1)%m]
            if (y1>y)!=(y2>y):
                xin=(x2-x1)*(y-y1)/(y2-y1)+x1
                if xin>x: cnt+=1
    return cnt%2==1

POLYS=[parse(f['src']) for f in fills]
def fill_containing(x,y):
    return [i for i in range(len(POLYS)) if inside((x,y),POLYS[i])]

CELL=100.0
def key(x,y): return (int(math.floor(x/CELL)),int(math.floor(y/CELL)))
gtr=defaultdict(list); gvia=defaultdict(list); gpad=defaultdict(list)
for t in TR:
    k0=key(min(t['x1'],t['x2']),min(t['y1'],t['y2'])); k1=key(max(t['x1'],t['x2']),max(t['y1'],t['y2']))
    for kx in range(k0[0],k1[0]+1):
        for ky in range(k0[1],k1[1]+1): gtr[(kx,ky)].append(t)
for v in VS: gvia[key(v['x'],v['y'])].append(v)
for p in PADS: gpad[key(p['x'],p['y'])].append(p)

def near(x,y,r=120):
    ts=[];vs=[];ps=[]
    k0=key(x-r,y-r); k1=key(x+r,y+r)
    for kx in range(k0[0],k1[0]+1):
        for ky in range(k0[1],k1[1]+1):
            ts+=gtr.get((kx,ky),[]); vs+=gvia.get((kx,ky),[]); ps+=gpad.get((kx,ky),[])
    return ts,vs,ps

def dseg(px,py,x1,y1,x2,y2):
    dx,dy=x2-x1,y2-y1; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((px-x1)*dx+(py-y1)*dy)/L))
    return math.hypot(px-(x1+t*dx),py-(y1+t*dy))

def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        else: w=h=float(sh[1]) if len(sh)>1 else 20.0
    except: w=h=20.0
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2.0,h/2.0

def rect_dist(px,py,cx,cy,hw,hh):
    return math.hypot(max(abs(px-cx)-hw,0),max(abs(py-cy)-hh,0))

CLR=5.0; VIA_R=12.0; TRK_HW=4.0
def via_ok(x,y,net='GND'):
    ts,vs,ps=near(x,y)
    for t in ts:
        if t['net']=='GND': continue
        if dseg(x,y,t['x1'],t['y1'],t['x2'],t['y2']) < (t.get('w') or 8)/2.0+CLR+VIA_R: return False
    for v in vs:
        if v['net']==net: continue
        if math.hypot(x-v['x'],y-v['y']) < VIA_R+CLR+VIA_R: return False
    for q in ps:
        if q['net']==net: continue
        hw,hh=pad_half(q)
        if rect_dist(x,y,q['x'],q['y'],hw,hh) < VIA_R+CLR: return False
    return True

def track_ok(px,py,x,y,net='GND'):
    L=math.hypot(x-px,y-py); n=max(2,int(L/2))
    for i in range(n+1):
        t=i/n; sx=px+(x-px)*t; sy=py+(y-py)*t
        ts,vs,ps=near(sx,sy)
        for tr in ts:
            if tr['net']=='GND': continue
            if tr['layer'] not in (1,): continue
            if dseg(sx,sy,tr['x1'],tr['y1'],tr['x2'],tr['y2']) < (tr.get('w') or 8)/2.0+CLR+TRK_HW: return False
        for v in vs:
            if v['net']==net: continue
            if math.hypot(sx-v['x'],sy-v['y']) < CLR+(v.get('d') or 24)/2.0+TRK_HW: return False
        for q in ps:
            if q['net']==net: continue
            hw,hh=pad_half(q)
            if rect_dist(sx,sy,q['x'],q['y'],hw,hh) < CLR+TRK_HW: return False
    return True

p=r'C:\Users\ADMINI~1\AppData\Local\Temp\2\easyeda-copilot-mcp\responses\a146afcf-5453-4f9d-be13-b524b2b7305b.json'
d=json.load(open(p,encoding='utf-8'))['result']
errs=[]
for top in d['sample']:
    for grp in top['list']:
        for e in grp['list']:
            if e.get('net')=='GND':
                errs.append({'name':e['obj1']['suffix'].split(': ')[-1],'type':e['errorObjType'],
                             'x':e['pos']['x']*10,'y':e['pos']['y']*10})
print('errors',len(errs), flush=True)

island_fill=None
for i in range(1,len(fills)):
    xs=[pt[0] for ring in POLYS[i] for pt in ring]; ys=[pt[1] for ring in POLYS[i] for pt in ring]
    if max(xs)-min(xs) > 50:
        island_fill=i
print('island fill', island_fill, flush=True)
plan={'vias':[],'tracks':[]}

if island_fill is not None:
    cands=[v for v in VS if v['net']=='GND' and inside((v['x'],v['y']),POLYS[island_fill])]
    print('island vias',[(v['id'][-6:],round(v['x'],1),round(v['y'],1)) for v in cands][:6], flush=True)
    if cands:
        v0=cands[0]
        best=None
        for rad in range(30,800,10):
            for k in range(72):
                a=2*math.pi*k/72
                x=v0['x']+rad*math.cos(a); y=v0['y']+rad*math.sin(a)
                if 0 in fill_containing(x,y) and via_ok(x,y) and track_ok(v0['x'],v0['y'],x,y):
                    best=(x,y); break
            if best: break
        print('bridge target',best, flush=True)
        if best:
            plan['vias'].append({'x':best[0],'y':best[1]})
            plan['tracks'].append({'x1':v0['x'],'y1':v0['y'],'x2':best[0],'y2':best[1]})

for it in errs:
    nm=it['name']
    if not re.match(r'^[A-Z]+\d+_\d+$', nm):
        continue
    comp,num=nm.split('_')
    m=[p for p in PADS if p['comp']==comp and p['num']==num]
    if not m: print('MISSING pad',nm); continue
    pad=m[0]; px,py=pad['x'],pad['y']
    nearv=sorted(((math.hypot(px-v['x'],py-v['y']),v) for v in VS if v['net']=='GND'))
    done=False
    for dist,v in nearv[:6]:
        if dist<=80 and track_ok(px,py,v['x'],v['y']):
            plan['tracks'].append({'x1':px,'y1':py,'x2':v['x'],'y2':v['y']})
            print(nm,'-> existing via',v['id'][-6:],round(dist,1), flush=True); done=True; break
    if done: continue
    found=None
    for rad in range(28,121,6):
        for k in range(72):
            a=2*math.pi*k/72
            x=px+rad*math.cos(a); y=py+rad*math.sin(a)
            fc=fill_containing(x,y)
            if not fc: continue
            if not via_ok(x,y): continue
            if not track_ok(px,py,x,y): continue
            found=(x,y,fc); break
        if found: break
    if found:
        plan['vias'].append({'x':found[0],'y':found[1]})
        plan['tracks'].append({'x1':px,'y1':py,'x2':found[0],'y2':found[1]})
        print(nm,'-> new via',round(found[0],1),round(found[1],1),'fill',found[2], flush=True)
    else:
        print(nm,'FAILED', flush=True)

json.dump(plan,open('work/eda/gnd_fix_plan.json','w'))
print('vias',len(plan['vias']),'tracks',len(plan['tracks']))
