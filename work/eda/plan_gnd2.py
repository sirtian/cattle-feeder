import json, math, re
from collections import defaultdict

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']

CELL=100.0
def key(x,y): return (int(math.floor(x/CELL)),int(math.floor(y/CELL)))
gtr=defaultdict(list); gvia=defaultdict(list); gpad=defaultdict(list)
for t in TR:
    k0=key(min(t['x1'],t['x2']),min(t['y1'],t['y2'])); k1=key(max(t['x1'],t['x2']),max(t['y1'],t['y2']))
    for kx in range(k0[0],k1[0]+1):
        for ky in range(k0[1],k1[1]+1): gtr[(kx,ky)].append(t)
for v in VS: gvia[key(v['x'],v['y'])].append(v)
for p in PADS: gpad[key(p['x'],p['y'])].append(p)

def near(x,y,r=150):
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

CLR=6.5; VIA_R=12.0; TRK_HW=4.0

def pad_blocks_layer(p, layer):
    if p.get('layer')==1 and layer==2: return False
    if p.get('layer')==2 and layer==1: return False
    return True

def via_ok(x,y):
    ts,vs,ps=near(x,y)
    for t in ts:
        if t['net']=='GND': continue
        if dseg(x,y,t['x1'],t['y1'],t['x2'],t['y2']) < (t.get('w') or 8)/2.0+CLR+VIA_R: return False
    for v in vs:
        if v['net']=='GND': continue
        if math.hypot(x-v['x'],y-v['y']) < VIA_R+CLR+VIA_R: return False
    for q in ps:
        if q['net']=='GND': continue
        hw,hh=pad_half(q)
        if rect_dist(x,y,q['x'],q['y'],hw,hh) < VIA_R+CLR: return False
    return True

def track_ok(px,py,x,y,layer):
    L=math.hypot(x-px,y-py); n=max(2,int(L/2))
    for i in range(n+1):
        t=i/n; sx=px+(x-px)*t; sy=py+(y-py)*t
        ts,vs,ps=near(sx,sy)
        for tr in ts:
            if tr['net']=='GND': continue
            if tr['layer']!=layer: continue
            if dseg(sx,sy,tr['x1'],tr['y1'],tr['x2'],tr['y2']) < (tr.get('w') or 8)/2.0+CLR+TRK_HW: return False
        for v in vs:
            if v['net']=='GND': continue
            if math.hypot(sx-v['x'],sy-v['y']) < CLR+(v.get('d') or 24)/2.0+TRK_HW: return False
        for q in ps:
            if q['net']=='GND': continue
            if not pad_blocks_layer(q,layer): continue
            hw,hh=pad_half(q)
            if rect_dist(sx,sy,q['x'],q['y'],hw,hh) < CLR+TRK_HW: return False
    return True

def path_ok(pts, layer):
    for i in range(len(pts)-1):
        if not track_ok(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],layer): return False
    return True

p=r'C:\Users\ADMINI~1\AppData\Local\Temp\2\easyeda-copilot-mcp\responses\50f62030-aef6-4cc3-93e0-5deab45dfe33.json'
d=json.load(open(p,encoding='utf-8'))['result']
errs=[]
for top in d['sample']:
    for grp in top['list']:
        for e in grp['list']:
            if e.get('net')=='GND':
                errs.append({'name':e['obj1']['suffix'].split(': ')[-1],'type':e['errorObjType'],
                             'x':e['pos']['x']*10,'y':e['pos']['y']*10,'id':e['obj1']['obj1'] if False else e['objs'][0]})
errs_by_suffix={}
for e in errs:
    errs_by_suffix[e['id'][-6:]]=e
err_suffixes=set(errs_by_suffix)

GND_VIAS=[v for v in VS if v['net']=='GND']
bad_suffix=set()
for e in errs:
    if e['type']=='Via':
        bad_suffix.add(e['id'][-6:])
targets=[v for v in GND_VIAS if v['id'][-6:] not in bad_suffix]
print('errors',len(errs),'targets',len(targets), flush=True)

plan={'vias':[],'tracks':[],'notes':[]}

def route_pad(pad, via_point):
    px,py=pad['x'],pad['y']; vx,vy=via_point
    pts=[(px,py),(vx,vy)]
    if path_ok(pts,1):
        plan['tracks'].append({'layer':1,'x1':px,'y1':py,'x2':vx,'y2':vy}); return True
    if path_ok(pts,2) and (pad.get('layer')==12):
        plan['tracks'].append({'layer':2,'x1':px,'y1':py,'x2':vx,'y2':vy}); return True
    return False

for e in errs:
    nm=e['name']
    if e['type']=='Via':
        continue
    if '_' not in nm:
        # unnamed pad: find nearest GND pad
        m=sorted((p for p in PADS if p['net']=='GND'),key=lambda p: math.hypot(e['x']-p['x'],e['y']-p['y']))[:1]
        comp,num=(m[0]['comp'],m[0]['num']) if m else ('?','?')
    else:
        comp,num=nm.split('_')
    m=[p for p in PADS if p['comp']==comp and p['num']==num]
    if not m: plan['notes'].append('missing '+nm); continue
    pad=m[0]; px,py=pad['x'],pad['y']
    # candidate vias: nearby existing GND vias first
    cands=sorted(targets,key=lambda v: math.hypot(px-v['x'],py-v['y']))
    done=False
    for v in cands[:40]:
        d0=math.hypot(px-v['x'],py-v['y'])
        if d0>1200: break
        for layer in (1,2) if pad.get('layer')==12 else (1,):
            if path_ok([(px,py),(v['x'],v['y'])],layer):
                plan['tracks'].append({'layer':layer,'x1':px,'y1':py,'x2':v['x'],'y2':v['y'],'target':v['id'][-6:]})
                plan['notes'].append(f'{nm} -> {v["id"][-6:]} L{layer} {d0:.0f}mil')
                done=True; break
        if done: break
    if done: continue
    # place new via near pad then route to a target
    for rad in range(28,146,6):
        for k in range(72):
            a=2*math.pi*k/72
            x=px+rad*math.cos(a); y=py+rad*math.sin(a)
            if not via_ok(x,y): continue
            if not path_ok([(px,py),(x,y)],1): continue
            if not (abs(x)<6600 and abs(y)<4250): continue
            plan['vias'].append({'x':x,'y':y,'for':nm})
            plan['tracks'].append({'layer':1,'x1':px,'y1':py,'x2':x,'y2':y})
            # connect new via to nearest target via on bottom
            got=False
            for v in sorted(targets,key=lambda v: math.hypot(x-v['x'],y-v['y']))[:60]:
                if math.hypot(x-v['x'],y-v['y'])>1500: break
                if path_ok([(x,y),(v['x'],v['y'])],2):
                    plan['tracks'].append({'layer':2,'x1':x,'y1':y,'x2':v['x'],'y2':v['y'],'target':v['id'][-6:]})
                    plan['notes'].append(f'{nm} new via({x:.0f},{y:.0f}) -> {v["id"][-6:]} L2')
                    got=True; break
            if not got:
                for v in sorted(targets,key=lambda v: math.hypot(x-v['x'],y-v['y']))[:60]:
                    if math.hypot(x-v['x'],y-v['y'])>1500: break
                    if path_ok([(x,y),(v['x'],v['y'])],1):
                        plan['tracks'].append({'layer':1,'x1':x,'y1':y,'x2':v['x'],'y2':v['y'],'target':v['id'][-6:]})
                        plan['notes'].append(f'{nm} new via({x:.0f},{y:.0f}) -> {v["id"][-6:]} L1')
                        got=True; break
            if not got:
                plan['notes'].append(f'{nm} new via({x:.0f},{y:.0f}) UNROUTED')
            done=True; break
        if done: break
    if not done:
        plan['notes'].append(nm+' FAILED')

for n in plan['notes']: print(n, flush=True)
json.dump(plan,open('work/eda/gnd_fix_plan2.json','w'))
print('vias',len(plan['vias']),'tracks',len(plan['tracks']))
