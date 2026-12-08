import json, math
from collections import defaultdict

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']
NETS=['AIN1','AIN3','BMS_TX','CHG_TX','MCP_DI7']

CELL=100.0
def key(x,y): return (int(math.floor(x/CELL)),int(math.floor(y/CELL)))
gtr=defaultdict(list); gvia=defaultdict(list); gpad=defaultdict(list)
for t in TR:
    k0=key(min(t['x1'],t['x2']),min(t['y1'],t['y2'])); k1=key(max(t['x1'],t['x2']),max(t['y1'],t['y2']))
    for kx in range(k0[0],k1[0]+1):
        for ky in range(k0[1],k1[1]+1): gtr[(kx,ky)].append(t)
for v in VS: gvia[key(v['x'],v['y'])].append(v)
for q in PADS: gpad[key(q['x'],q['y'])].append(q)

def near(x,y,r=140):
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

CLR=6.5; VIA_R=12.0; TRK=4.0
def via_ok(x,y,net):
    if abs(x)>6700 or abs(y)>4280: return False
    ts,vs,ps=near(x,y)
    for t in ts:
        if t['net']==net: continue
        if dseg(x,y,t['x1'],t['y1'],t['x2'],t['y2']) < t['w']/2.0+CLR+VIA_R: return False
    for v in vs:
        if v['net']==net: continue
        if math.hypot(x-v['x'],y-v['y']) < VIA_R+CLR+VIA_R: return False
    for q in ps:
        if q['net']==net: continue
        hw,hh=pad_half(q)
        if rect_dist(x,y,q['x'],q['y'],hw,hh) < VIA_R+CLR: return False
    return True

def track_ok(px,py,x,y,net):
    L=math.hypot(x-px,y-py); n=max(2,int(L/2))
    for i in range(n+1):
        t=i/n; sx=px+(x-px)*t; sy=py+(y-py)*t
        ts,vs,ps=near(sx,sy)
        for tr in ts:
            if tr['layer']!=1 or tr['net']==net: continue
            if dseg(sx,sy,tr['x1'],tr['y1'],tr['x2'],tr['y2']) < tr['w']/2.0+CLR+TRK: return False
        for v in vs:
            if v['net']==net: continue
            if math.hypot(sx-v['x'],sy-v['y']) < CLR+(v.get('d') or 24)/2.0+TRK: return False
        for q in ps:
            if q['net']==net: continue
            if q.get('layer') in (1,2) and q['layer']!=1: continue
            hw,hh=pad_half(q)
            if rect_dist(sx,sy,q['x'],q['y'],hw,hh) < CLR+TRK: return False
    return True

plan=[]
for net in NETS:
    for q in PADS:
        if q['net']!=net: continue
        px,py=q['x'],q['y']
        # escape along pad long axis (perpendicular to pad row)
        hw,hh=pad_half(q)
        dirs=[(0,1),(0,-1)] if hw>hh else [(1,0),(-1,0)]
        if q['comp']=='U40': dirs=[(0,1),(0,-1)]
        found=None
        for dx,dy in dirs:
            for rad in range(60,201,5):
                x=px+dx*rad; y=py+dy*rad
                if not via_ok(x,y,net): continue
                if not track_ok(px,py,x,y,net): continue
                found=(x,y); break
            if found: break
        if not found:
            for rad in range(40,201,5):
                for k in range(48):
                    a=2*math.pi*k/48
                    x=px+rad*math.cos(a); y=py+rad*math.sin(a)
                    if not via_ok(x,y,net): continue
                    if not track_ok(px,py,x,y,net): continue
                    found=(x,y); break
                if found: break
        if found:
            plan.append({'net':net,'comp':q['comp'],'num':q['num'],'px':px,'py':py,'vx':found[0],'vy':found[1]})
            print(net,q['comp'],q['num'],'via',round(found[0],1),round(found[1],1),flush=True)
        else:
            print(net,q['comp'],q['num'],'FAILED',flush=True)

json.dump(plan,open('work/eda/escape_plan.json','w'))
print('planned',len(plan))
