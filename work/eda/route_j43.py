import json, math, heapq
import numpy as np

g=json.load(open('work/eda/geom3.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']

NETS=['SD_CS','SPI_MOSI','SPI_SCK','SPI_MISO']
jobs=[]
j43pads=[p for p in PADS if p['comp']=='J43' and p['net'] in NETS]
for p in j43pads:
    net=p['net']
    best=None; bd=1e18
    for t in TR:
        if t['net']!=net: continue
        for (ex,ey) in [(t['x1'],t['y1']),(t['x2'],t['y2'])]:
            dd=(ex-p['x'])**2+(ey-p['y'])**2
            if dd<bd: bd=dd; best=(ex,ey,t['layer'])
    if best:
        tp={'x':best[0],'y':best[1],'shape':['RECT',8,8],'rot':0,'layer':best[2],'net':net,'comp':'TGT','num':'1'}
        jobs.append((net,p,tp))
X0,X1=-6720,6720; Y0,Y1=-4360,4360
STEP=6.0
NX=int((X1-X0)/STEP)+1; NY=int((Y1-Y0)/STEP)+1
LAYERS=[1,2,17,18]
LI={l:i for i,l in enumerate(LAYERS)}
NL=len(LAYERS)

def cell(x,y): return int(round((x-X0)/STEP)),int(round((y-Y0)/STEP))
def cellxy(ix,iy): return X0+ix*STEP, Y0+iy*STEP

base=np.zeros((NL,NY,NX),dtype=bool)
vbase=np.zeros((NL,NY,NX),dtype=bool)

def mark(arr,cx,cy,r):
    ix,iy=cell(cx,cy); rr=int(r/STEP)+2
    x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
    if x0>=x1 or y0>=y1: return
    xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
    mx,my=np.meshgrid(xs,ys)
    arr[y0:y1,x0:x1]|=(mx-cx)**2+(my-cy)**2<=r*r

def mark_seg(arr,x1,y1,x2,y2,r):
    bx0=min(x1,x2)-r; bx1=max(x1,x2)+r; by0=min(y1,y2)-r; by1=max(y1,y2)+r
    ix0=max(0,int(math.floor((bx0-X0)/STEP))); ix1=min(NX-1,int(math.ceil((bx1-X0)/STEP)))
    iy0=max(0,int(math.floor((by0-Y0)/STEP))); iy1=min(NY-1,int(math.ceil((by1-Y0)/STEP)))
    if ix0>ix1 or iy0>iy1: return
    xs=X0+np.arange(ix0,ix1+1)*STEP; ys=Y0+np.arange(iy0,iy1+1)*STEP
    mx,my=np.meshgrid(xs,ys)
    dx=x2-x1; dy=y2-y1; L2=dx*dx+dy*dy
    t=np.zeros_like(mx) if L2==0 else np.clip(((mx-x1)*dx+(my-y1)*dy)/L2,0,1)
    d=np.hypot(mx-(x1+t*dx),my-(y1+t*dy))
    arr[iy0:iy1+1,ix0:ix1+1]|=(d<=r)

OUR=4.0; CLR=5.0; VR=12.0
def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        else: w=h=float(sh[1]) if len(sh)>1 else 20.0
    except: w=h=20.0
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2.0,h/2.0

def mark_rect(arr,q,r):
    hw,hh=pad_half(q); cx,cy=q['x'],q['y']
    ix,iy=cell(cx,cy); rr=int((max(hw,hh)+r)/STEP)+2
    x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
    if x0>=x1 or y0>=y1: return
    xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
    mx,my=np.meshgrid(xs,ys)
    dx=np.maximum(np.abs(mx-cx)-hw,0); dy=np.maximum(np.abs(my-cy)-hh,0)
    arr[y0:y1,x0:x1]|=(np.hypot(dx,dy)<=r)

# existing tracks/vias
for t in TR:
    lay=t['layer']; r=t['w']/2.0+CLR+OUR; rv=t['w']/2.0+CLR+VR
    if lay in LI:
        mark_seg(base[LI[lay]],t['x1'],t['y1'],t['x2'],t['y2'],r)
        mark_seg(vbase[LI[lay]],t['x1'],t['y1'],t['x2'],t['y2'],rv)
    else:
        for l in range(NL):
            mark_seg(base[l],t['x1'],t['y1'],t['x2'],t['y2'],r)
            mark_seg(vbase[l],t['x1'],t['y1'],t['x2'],t['y2'],rv)

for v in VS:
    if v['net'] in NETS: continue
    d=(v.get('d') or 24)/2.0
    for l in range(NL):
        mark(base[l],v['x'],v['y'],d+CLR+OUR)
        mark(vbase[l],v['x'],v['y'],d+CLR+VR)

for q in PADS:
    if q['net'] in NETS: continue
    lay=q.get('layer')
    targets=[LI[lay]] if lay in (1,2) else range(NL)
    for l in targets:
        mark_rect(base[l],q,CLR+OUR)
        mark_rect(vbase[l],q,CLR+VR)

# mounting holes
for hx,hy in [(6423,4156),(-6423,4156),(6423,-4156),(-6423,-4156)]:
    for l in range(NL):
        mark(base[l],hx,hy,63+CLR+OUR)
        mark(vbase[l],hx,hy,63+CLR+VR)
        mark(vbase[l],hx,hy,63+CLR+VR)

# board edge
for l in range(NL):
    m=int(30/STEP)+2
    base[l][:m,:]=True; base[l][-m:,:]=True; base[l][:,:m]=True; base[l][:,-m:]=True
    mv=int((12+5+15)/STEP)+2
    vbase[l][:mv,:]=True; vbase[l][-mv:,:]=True; vbase[l][:,:mv]=True; vbase[l][:,-mv:]=True

def clear_pad(grid,q):
    hw,hh=pad_half(q); r=max(hw,hh)+3
    ix,iy=cell(q['x'],q['y']); rr=int(r/STEP)+2
    x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
    if x0>=x1 or y0>=y1: return
    xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
    mx,my=np.meshgrid(xs,ys)
    m=(mx-q['x'])**2+(my-q['y'])**2<=r*r
    grid[iy if False else 0]  # no-op
    for l in ([LI[q['layer']]] if q.get('layer') in (1,2) else range(NL)):
        grid[l][y0:y1,x0:x1]&=~m

def astar(a,b,net,grid,vgrid):
    clear_pad(grid,a); clear_pad(grid,b)
    sx,sy=a['x'],a['y']; gx,gy=b['x'],b['y']
    s=cell(sx,sy); gc=cell(gx,gy)
    start_layers=[LI[a['layer']]] if a.get('layer') in (1,2) else list(range(NL))
    goal_layers=[LI[b['layer']]] if b.get('layer') in (1,2) else list(range(NL))
    start=(start_layers[0],s[1],s[0])
    goal_set=set((l,gc[1],gc[0]) for l in goal_layers)
    pq=[(0.0,start)]; dist={start:0.0}; par={}
    nbrs=[(-1,0,1.0),(1,0,1.0),(0,-1,1.0),(0,1,1.0),(-1,-1,1.4142),(-1,1,1.4142),(1,-1,1.4142),(1,1,1.4142)]
    VIA=45.0
    while pq:
        f,cur=heapq.heappop(pq)
        if cur in goal_set:
            path=[cur]
            while path[-1] in par: path.append(par[path[-1]])
            path.reverse(); return path
        li,iy,ix=cur
        gd=dist[cur]
        for dx,dy,c in nbrs:
            nx,ny=ix+dx,iy+dy
            if not (0<=nx<NX and 0<=ny<NY) or grid[li][ny,nx]: continue
            nc=gd+c*STEP; nk=(li,ny,nx)
            if nc<dist.get(nk,1e18)-1e-9:
                dist[nk]=nc; par[nk]=cur
                heapq.heappush(pq,(nc+math.hypot(nx-gc[0],ny-gc[1])*STEP,nk))
        if not vgrid[li][iy,ix]:
            for lj in range(NL):
                if lj==li or vgrid[lj][iy,ix]: continue
                nk=(lj,iy,ix); nc=gd+VIA*STEP
                if nc<dist.get(nk,1e18)-1e-9:
                    dist[nk]=nc; par[nk]=cur
                    heapq.heappush(pq,(nc+math.hypot(ix-gc[0],iy-gc[1])*STEP,nk))
    return None

def rdp(pts,tol=1.2):
    if len(pts)<3: return pts
    def perp(p,a,b):
        ax,ay=a; bx,by=b; px,py=p
        dx,dy=bx-ax,by-ay
        if dx==0 and dy==0: return math.hypot(px-ax,py-ay)
        t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)))
        return math.hypot(px-(ax+t*dx),py-(ay+t*dy))
    dmax=0; idx=0
    for i in range(1,len(pts)-1):
        d=perp(pts[i],pts[0],pts[-1])
        if d>dmax: dmax=d; idx=i
    if dmax>tol:
        left=rdp(pts[:idx+1],tol); right=rdp(pts[idx:],tol)
        return left[:-1]+right
    return [pts[0],pts[-1]]

out=[]
for net,a,b in jobs:
    print('routing',net,flush=True)
    grid=base.copy(); vgrid=vbase.copy()
    for q in PADS:
        if q['net'] in NETS and q['net']!=net:
            lay=q.get('layer')
            for l in ([LI[lay]] if lay in (1,2) else range(NL)):
                mark_rect(grid[l],q,CLR+OUR)
                mark_rect(vgrid[l],q,CLR+VR)
    path=astar(a,b,net,grid,vgrid)
    if not path:
        print(net,'NO PATH',flush=True); continue
    segs=[]; vias=[]; cur=path[0][0]; run=[cellxy(path[0][2],path[0][1])]
    for i in range(1,len(path)):
        l=path[i][0]; xy=cellxy(path[i][2],path[i][1])
        if l!=cur:
            if len(run)>1: segs.append({'layer':LAYERS[cur],'pts':run})
            vias.append(xy); cur=l; run=[xy]
        else: run.append(xy)
    if len(run)>1: segs.append({'layer':LAYERS[cur],'pts':run})
    simp=[]
    for s in segs:
        pts=rdp(s['pts'])
        if len(pts)>=2: simp.append({'layer':s['layer'],'pts':pts})
    out.append({'net':net,'segs':simp,'vias':vias})
    # mark into base
    for s in simp:
        pts=s['pts']; lay=LI[s['layer']]
        for i in range(len(pts)-1):
            mark_seg(base[lay],pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],OUR+CLR+5)
            mark_seg(vbase[lay],pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],VR+CLR+4)
    for v in vias:
        for l in range(NL):
            mark(base[l],v[0],v[1],VR+CLR+5)
            mark(vbase[l],v[0],v[1],VR+CLR+VR)
    print(net,'ok segs',len(simp),'vias',len(vias),flush=True)

json.dump(out,open('work/eda/routes_j43.json','w'))
print('done',len(out))
