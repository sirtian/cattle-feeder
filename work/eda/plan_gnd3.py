import json, math, heapq
import numpy as np

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']

DRC=r'C:\Users\ADMINI~1\AppData\Local\Temp\2\easyeda-copilot-mcp\responses\257793dd-e5c9-4d90-9b50-bc99816c2e9f.json'
d=json.load(open(DRC,encoding='utf-8'))['result']
errs=[]
for top in d['sample']:
    for grp in top['list']:
        for e in grp['list']:
            if e.get('net')=='GND' and e.get('errorObjType') in ('SMD Pad','TH Pad','Via'):
                errs.append({'name':e['obj1']['suffix'].split(': ')[-1],'type':e['errorObjType'],
                             'x':e['pos']['x']*10,'y':e['pos']['y']*10,'id':e['objs'][0]})
bad_vias=set(e['id'][-6:] for e in errs if e['type']=='Via')
print('errs',len(errs),'bad vias',len(bad_vias), flush=True)

# obstacles: mounting holes (mil)
HOLES=[(6423,4156),(-6423,4156),(6423,-4156),(-6423,-4156)]

def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        else: w=h=float(sh[1]) if len(sh)>1 else 20.0
    except: w=h=20.0
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2.0,h/2.0

CLR=5.0; OUR=4.0
STEP=3.0

# global spatial grids for track obstacles on layer1
CELL=100.0
def key(x,y): return (int(math.floor(x/CELL)),int(math.floor(y/CELL)))
from collections import defaultdict
gtr=defaultdict(list); gvia=defaultdict(list); gpad=defaultdict(list)
for t in TR:
    k0=key(min(t['x1'],t['x2']),min(t['y1'],t['y2'])); k1=key(max(t['x1'],t['x2']),max(t['y1'],t['y2']))
    for kx in range(k0[0],k1[0]+1):
        for ky in range(k0[1],k1[1]+1): gtr[(kx,ky)].append(t)
for v in VS: gvia[key(v['x'],v['y'])].append(v)
for p in PADS: gpad[key(p['x'],p['y'])].append(p)

def near(x,y,r=80):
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

def rect_dist(px,py,cx,cy,hw,hh):
    return math.hypot(max(abs(px-cx)-hw,0),max(abs(py-cy)-hh,0))

def path_ok(pts):
    for i in range(len(pts)-1):
        x1,y1=pts[i]; x2,y2=pts[i+1]
        L=math.hypot(x2-x1,y2-y1); n=max(2,int(L/2))
        for k in range(n+1):
            t=k/n; sx=x1+(x2-x1)*t; sy=y1+(y2-y1)*t
            ts,vs,ps=near(sx,sy)
            for tr in ts:
                if tr['net']=='GND' or tr['layer']!=1: continue
                if dseg(sx,sy,tr['x1'],tr['y1'],tr['x2'],tr['y2']) < tr['w']/2.0+CLR+OUR: return False
            for v in vs:
                if v['net']=='GND': continue
                if math.hypot(sx-v['x'],sy-v['y']) < CLR+(v.get('d') or 24)/2.0+OUR: return False
            for q in ps:
                if q['net']=='GND': continue
                hw,hh=pad_half(q)
                if rect_dist(sx,sy,q['x'],q['y'],hw,hh) < CLR+OUR: return False
            for hx,hy in HOLES:
                if math.hypot(sx-hx,sy-hy) < 80+OUR: return False
    return True

def pad_of(e):
    nm=e['name']
    if '_' in nm and not nm.startswith('e'):
        comp,num=nm.split('_')
        m=[p for p in PADS if p['comp']==comp and p['num']==num]
        if m: return m[0]
    # nearest GND pad to error pos
    m=sorted((p for p in PADS if p['net']=='GND'),key=lambda p: math.hypot(e['x']-p['x'],e['y']-p['y']))[:1]
    return m[0] if m else None

# targets: connected GND vias (not in bad_vias) and connected TH GND pads
target_vias=[v for v in VS if v['net']=='GND' and v['id'][-6:] not in bad_vias]
target_ths=[p for p in PADS if p['net']=='GND' and p.get('layer')==12 and (p['comp']+'_'+p['num']) not in {e['name'] for e in errs}]

res=[]
for e in errs:
    pad=pad_of(e)
    if not pad: print('no pad',e['name']); continue
    sx,sy=pad['x'],pad['y']
    cands=[(v['x'],v['y'],'via') for v in target_vias]+[(p['x'],p['y'],'th') for p in target_ths]
    cands.sort(key=lambda c: (c[0]-sx)**2+(c[1]-sy)**2)
    got=None
    for tx,ty,kind in cands[:25]:
        if path_ok([(sx,sy),(tx,ty)]):
            got=[(sx,sy),(tx,ty)]; break
    if not got:
        # A* window to nearest 6 targets
        for tx,ty,kind in cands[:6]:
            X0,X1=min(sx,tx)-100,max(sx,tx)+100; Y0,Y1=min(sy,ty)-100,max(sy,ty)+100
            NX=int((X1-X0)/STEP)+1; NY=int((Y1-Y0)/STEP)+1
            if NX*NY>1600000: continue
            grid=np.zeros((NY,NX),dtype=bool)
            def cell(x,y): return int(round((x-X0)/STEP)),int(round((y-Y0)/STEP))
            def mark_disk(cx,cy,r):
                ix,iy=cell(cx,cy); rr=int(r/STEP)+1
                x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
                if x0>=x1 or y0>=y1: return
                xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
                mx,my=np.meshgrid(xs,ys); grid[y0:y1,x0:x1] |= (mx-cx)**2+(my-cy)**2 <= r*r
            def mark_seg(x1,y1,x2,y2,r):
                L=math.hypot(x2-x1,y2-y1); n=max(2,int(L/1.5))
                for i in range(n+1):
                    t=i/n; mark_disk(x1+(x2-x1)*t,y1+(y2-y1)*t,r)
            for t in TR:
                if t['net']=='GND' or t['layer']!=1: continue
                mark_seg(t['x1'],t['y1'],t['x2'],t['y2'],t['w']/2.0+CLR+OUR)
            for v in VS:
                if v['net']=='GND': continue
                mark_disk(v['x'],v['y'],(v.get('d') or 24)/2.0+CLR+OUR)
            for q in PADS:
                if q['net']=='GND': continue
                hw,hh=pad_half(q); mark_disk(q['x'],q['y'],max(hw,hh)+CLR+OUR)
            for hx,hy in HOLES:
                mark_disk(hx,hy,80+OUR)
            # clear pockets at start and goal
            def clear(cx,cy,r):
                ix,iy=cell(cx,cy); rr=int(r/STEP)+1
                for yy in range(max(0,iy-rr),min(NY,iy+rr+1)):
                    for xx in range(max(0,ix-rr),min(NX,ix+rr+1)):
                        if math.hypot(X0+xx*STEP-cx,Y0+yy*STEP-cy)<=r: grid[yy,xx]=False
            hw,hh=pad_half(pad)
            clear(sx,sy,max(hw,hh)+2)
            clear(tx,ty,13)
            sc=cell(sx,sy); gc=cell(tx,ty)
            if not (0<=sc[0]<NX and 0<=sc[1]<NY and 0<=gc[0]<NX and 0<=gc[1]<NY): continue
            def free(x,y): return 0<=x<NX and 0<=y<NY and not grid[y,x]
            if not free(*sc) or not free(*gc): continue
            openh=[(0.0,sc)]; came={}; gs={sc:0.0}; found=False
            nbrs=[(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)]
            while openh:
                f,cur=heapq.heappop(openh)
                if cur==gc: found=True; break
                cx,cy=cur
                for dx,dy in nbrs:
                    nx,ny=cx+dx,cy+dy
                    if not free(nx,ny): continue
                    st=STEP*(1.4142 if dx and dy else 1.0); ng=gs[cur]+st
                    if (nx,ny) not in gs or ng<gs[(nx,ny)]-1e-9:
                        gs[(nx,ny)]=ng; came[(nx,ny)]=cur
                        heapq.heappush(openh,(ng+math.hypot(nx-gc[0],ny-gc[1])*STEP,(nx,ny)))
            if not found: continue
            path=[gc]
            while path[-1]!=sc: path.append(came[path[-1]])
            path.reverse()
            pts=[(X0+ix*STEP,Y0+iy*STEP) for ix,iy in path]
            pts[0]=(sx,sy); pts[-1]=(tx,ty)
            simp=[pts[0]]
            for i in range(1,len(pts)-1):
                x0,y0=simp[-1]; x1,y1=pts[i]; x2,y2=pts[i+1]
                if abs((x1-x0)*(y2-y1)-(y1-y0)*(x2-x1))>1e-6: simp.append((x1,y1))
            simp.append(pts[-1])
            got=simp
            break
    if got:
        res.append({'name':e['name'],'pts':got})
        print(e['name'],'->',len(got),'pts',flush=True)
    else:
        print(e['name'],'NO PATH',flush=True)

json.dump(res,open('work/eda/gnd_paths.json','w'))
print('planned',len(res))
