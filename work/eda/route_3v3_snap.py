import json, math, heapq
import numpy as np

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']
NET='3V3'
pads=[p for p in PADS if p['net']==NET]
n=len(pads)
# MST
inm=[False]*n; inm[0]=True
edges=[]
for _ in range(n-1):
    best=None
    for i in range(n):
        if not inm[i]: continue
        for j in range(n):
            if inm[j]: continue
            d=(pads[i]['x']-pads[j]['x'])**2+(pads[i]['y']-pads[j]['y'])**2
            if best is None or d<best[0]: best=(d,i,j)
    inm[best[2]]=True
    edges.append((pads[best[1]],pads[best[2]]))

STEP=6.0; OUR=4.0; CLR=8.0; VR=12.0
LAYERS=[1,2,17,18]
LI={l:i for i,l in enumerate(LAYERS)}

def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        elif len(sh)==2: w=h=float(sh[1])
        else: w,h=20,20
    except: w,h=20,20
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2,h/2

def build_window(x0,x1,y0,y1):
    NX=int((x1-x0)/STEP)+1; NY=int((y1-y0)/STEP)+1
    grid=np.zeros((len(LAYERS),NY,NX),dtype=bool)
    vg=np.zeros((len(LAYERS),NY,NX),dtype=bool)
    def cell(x,y): return int(round((x-x0)/STEP)),int(round((y-y0)/STEP))
    def mark(arr,cx,cy,r):
        ix,iy=cell(cx,cy); rr=int(r/STEP)+2
        a0,a1=max(0,ix-rr),min(NX,ix+rr+1); b0,b1=max(0,iy-rr),min(NY,iy+rr+1)
        if a0>=a1 or b0>=b1: return
        xs=x0+np.arange(a0,a1)*STEP; ys=y0+np.arange(b0,b1)*STEP
        mx,my=np.meshgrid(xs,ys)
        arr[b0:b1,a0:a1]|=(mx-cx)**2+(my-cy)**2<=r*r
    def mseg(arr,x1_,y1_,x2_,y2_,r):
        bx0=min(x1_,x2_)-r; bx1=max(x1_,x2_)+r; by0=min(y1_,y2_)-r; by1=max(y1_,y2_)+r
        if bx1<x0 or bx0>x1 or by1<y0 or by0>y1: return
        a0=max(0,int(math.floor((bx0-x0)/STEP))); a1=min(NX-1,int(math.ceil((bx1-x0)/STEP)))
        b0=max(0,int(math.floor((by0-y0)/STEP))); b1=min(NY-1,int(math.ceil((by1-y0)/STEP)))
        if a0>a1 or b0>b1: return
        xs=x0+np.arange(a0,a1+1)*STEP; ys=y0+np.arange(b0,b1+1)*STEP
        mx,my=np.meshgrid(xs,ys)
        dx=x2_-x1_; dy=y2_-y1_; L2=dx*dx+dy*dy
        t=np.zeros_like(mx) if L2==0 else np.clip(((mx-x1_)*dx+(my-y1_)*dy)/L2,0,1)
        d=np.hypot(mx-(x1_+t*dx),my-(y1_+t*dy))
        arr[b0:b1+1,a0:a1+1]|=(d<=r)
    def mrect(arr,q,r):
        hw,hh=pad_half(q); cx,cy=q['x'],q['y']
        ix,iy=cell(cx,cy); rr=int((max(hw,hh)+r)/STEP)+2
        a0,a1=max(0,ix-rr),min(NX,ix+rr+1); b0,b1=max(0,iy-rr),min(NY,iy+rr+1)
        if a0>=a1 or b0>=b1: return
        xs=x0+np.arange(a0,a1)*STEP; ys=y0+np.arange(b0,b1)*STEP
        mx,my=np.meshgrid(xs,ys)
        dx=np.maximum(np.abs(mx-cx)-hw,0); dy=np.maximum(np.abs(my-cy)-hh,0)
        arr[b0:b1,a0:a1]|=(np.hypot(dx,dy)<=r)
    for t in TR:
        lay=t['layer']
        if lay not in LI: continue
        l=LI[lay]
        mseg(grid[l],t['x1'],t['y1'],t['x2'],t['y2'],t['w']/2+CLR+OUR)
        mseg(vg[l],t['x1'],t['y1'],t['x2'],t['y2'],t['w']/2+CLR+VR)
    for v in VS:
        if v['net']==NET: continue
        d=(v.get('d') or 24)/2.0
        for l in range(len(LAYERS)):
            mark(grid[l],v['x'],v['y'],d+CLR+OUR)
            mark(vg[l],v['x'],v['y'],d+CLR+VR)
    for q in PADS:
        if q['net']==NET: continue
        lay=q.get('layer')
        tgt=[LI[lay]] if lay in (1,2) else list(range(len(LAYERS)))
        for l in tgt:
            mrect(grid[l],q,CLR+OUR)
            mrect(vg[l],q,CLR+VR)
    return grid,vg,NX,NY

def astar(a,b):
    x0=min(a['x'],b['x'])-500; x1=max(a['x'],b['x'])+500
    y0=min(a['y'],b['y'])-500; y1=max(a['y'],b['y'])+500
    grid,vg,NX,NY=build_window(x0,x1,y0,y1)
    def cell(x,y): return int(round((x-x0)/STEP)),int(round((y-y0)/STEP))
    def clear(q):
        hw,hh=pad_half(q); m=2.0
        ix,iy=cell(q['x'],q['y']); rr=int((max(hw,hh)+8)/STEP)+2
        a0,a1=max(0,ix-rr),min(NX,ix+rr+1); b0,b1=max(0,iy-rr),min(NY,iy+rr+1)
        if a0>=a1 or b0>=b1: return
        xs=x0+np.arange(a0,a1)*STEP; ys=y0+np.arange(b0,b1)*STEP
        mx,my=np.meshgrid(xs,ys)
        mk=(np.abs(mx-q['x'])<=hw+m)&(np.abs(my-q['y'])<=hh+m)
        for l in ([LI[q['layer']]] if q.get('layer') in (1,2) else list(range(len(LAYERS)))):
            grid[l][b0:b1,a0:a1]&=~mk
    clear(a); clear(b)
    s=cell(a['x'],a['y']); gc=cell(b['x'],b['y'])
    sl=[LI[a['layer']]] if a.get('layer') in (1,2) else list(range(len(LAYERS)))
    gl=[LI[b['layer']]] if b.get('layer') in (1,2) else list(range(len(LAYERS)))
    start=(sl[0],s[1],s[0]); goals=set((l,gc[1],gc[0]) for l in gl)
    pq=[(0.0,start)]; dist={start:0.0}; par={}
    nbrs=[(-1,0,1.0),(1,0,1.0),(0,-1,1.0),(0,1,1.0),(-1,-1,1.4142),(-1,1,1.4142),(1,-1,1.4142),(1,1,1.4142)]
    VIA=40.0
    while pq:
        f,cur=heapq.heappop(pq)
        if cur in goals:
            path=[cur]
            while path[-1] in par: path.append(par[path[-1]])
            path.reverse(); return path,x0,y0
        li,iy,ix=cur; gd=dist[cur]
        for dx,dy,c in nbrs:
            nx,ny=ix+dx,iy+dy
            if not (0<=nx<NX and 0<=ny<NY) or grid[li][ny,nx]: continue
            nc=gd+c*STEP; nk=(li,ny,nx)
            if nc<dist.get(nk,1e18)-1e-9:
                dist[nk]=nc; par[nk]=cur
                heapq.heappush(pq,(nc+math.hypot(nx-gc[0],ny-gc[1])*STEP,nk))
        if not vg[li][iy,ix]:
            for lj in range(len(LAYERS)):
                if lj==li or vg[lj][iy,ix]: continue
                nk=(lj,iy,ix); nc=gd+VIA*STEP
                if nc<dist.get(nk,1e18)-1e-9:
                    dist[nk]=nc; par[nk]=cur
                    heapq.heappush(pq,(nc+math.hypot(ix-gc[0],iy-gc[1])*STEP,nk))
    return None,None,None

def rdp(pts,tol=1.5):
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

out=[]; fail=0
for a,b in edges:
    path,x0,y0=astar(a,b)
    if path is None:
        fail+=1; print('NO PATH',a['comp'],a['num'],'->',b['comp'],b['num'],flush=True); continue
    segs=[]; vias=[]; cur=path[0][0]
    run=[(x0+path[0][2]*STEP, y0+path[0][1]*STEP)]
    for i in range(1,len(path)):
        l=path[i][0]; xy=(x0+path[i][2]*STEP, y0+path[i][1]*STEP)
        if l!=cur:
            if len(run)>1: segs.append({'layer':LAYERS[cur],'pts':run})
            vias.append(xy); cur=l; run=[xy]
        else: run.append(xy)
    if len(run)>1: segs.append({'layer':LAYERS[cur],'pts':run})
    simp=[]
    for s in segs:
        pts=rdp(s['pts'])
        if len(pts)>=2: simp.append({'layer':s['layer'],'pts':pts})
    if simp:
        simp[0]['pts'][0]=(a['x'],a['y'])
        simp[-1]['pts'][-1]=(b['x'],b['y'])
    if vias:
        sp0=(x0+path[0][2]*STEP, y0+path[0][1]*STEP)
        sp1=(x0+path[-1][2]*STEP, y0+path[-1][1]*STEP)
        if abs(vias[0][0]-sp0[0])<1e-6 and abs(vias[0][1]-sp0[1])<1e-6: vias[0]=(a['x'],a['y'])
        if abs(vias[-1][0]-sp1[0])<1e-6 and abs(vias[-1][1]-sp1[1])<1e-6: vias[-1]=(b['x'],b['y'])
    out.append({'net':NET,'segs':simp,'vias':vias})
    print('ok',a['comp'],a['num'],'->',b['comp'],b['num'],'segs',len(simp),'vias',len(vias),flush=True)

json.dump(out,open('work/eda/routes_3v3_snap.json','w'))
print('edges',len(edges),'routed',len(out),'failed',fail)
