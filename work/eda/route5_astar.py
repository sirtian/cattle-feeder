import json, math, heapq
import numpy as np

g=json.load(open('work/eda/geom3.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']

NETS=['BMS_TX','BMS_RX','CHG_TX','CHG_RX','CLK_SC']
U40={3:'BMS_TX',4:'BMS_RX',23:'CHG_TX',24:'CHG_RX',6:'CLK_SC'}
def pad_of(comp,num):
    for p in PADS:
        if p['comp']==comp and p['num']==str(num): return p
    return None

jobs=[]
for num,net in U40.items():
    a=pad_of('U40',num)
    b=[p for p in PADS if p['net']==net and p['comp']!='U40'][0]
    jobs.append((net,a,b))

# board bounds (mil): half x 6752, y 4390 (343x223mm)
X0,X1=-6720,6720; Y0,Y1=-4360,4360
STEP=6.0
NX=int((X1-X0)/STEP)+1; NY=int((Y1-Y0)/STEP)+1
LAYERS=[1,2]
LI={l:i for i,l in enumerate(LAYERS)}

def cell(x,y): return int(round((x-X0)/STEP)),int(round((y-Y0)/STEP))
def cellxy(ix,iy): return X0+ix*STEP, Y0+iy*STEP

grid=np.zeros((len(LAYERS),NY,NX),dtype=bool)   # track obstacle
vgrid=np.zeros((len(LAYERS),NY,NX),dtype=bool)  # via obstacle

def mark(arr,cx,cy,r):
    ix,iy=cell(cx,cy); rr=int(r/STEP)+2
    x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
    if x0>=x1 or y0>=y1: return
    xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
    mx,my=np.meshgrid(xs,ys)
    m=(mx-cx)**2+(my-cy)**2<=r*r
    arr[y0:y1,x0:x1]|=m

def mark_seg(arr,x1,y1,x2,y2,r):
    bx0=min(x1,x2)-r; bx1=max(x1,x2)+r; by0=min(y1,y2)-r; by1=max(y1,y2)+r
    ix0=max(0,int(math.floor((bx0-X0)/STEP))); ix1=min(NX-1,int(math.ceil((bx1-X0)/STEP)))
    iy0=max(0,int(math.floor((by0-Y0)/STEP))); iy1=min(NY-1,int(math.ceil((by1-Y0)/STEP)))
    if ix0>ix1 or iy0>iy1: return
    xs=X0+np.arange(ix0,ix1+1)*STEP; ys=Y0+np.arange(iy0,iy1+1)*STEP
    mx,my=np.meshgrid(xs,ys)
    dx=x2-x1; dy=y2-y1; L2=dx*dx+dy*dy
    if L2==0: t=0.0
    else: t=np.clip(((mx-x1)*dx+(my-y1)*dy)/L2,0,1)
    d=np.hypot(mx-(x1+t*dx),my-(y1+t*dy))
    arr[iy0:iy1+1,ix0:ix1+1]|= (d<=r)

OUR=4.0; CLR=5.0; VR=12.0
def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        else: w=h=float(sh[1]) if len(sh)>1 else 20.0
    except: w=h=20.0
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2.0,h/2.0

for t in TR:
    lay=t['layer']
    r=t['w']/2.0+CLR+OUR
    rv=t['w']/2.0+CLR+VR
    if lay in LI:
        mark_seg(grid[LI[lay]],t['x1'],t['y1'],t['x2'],t['y2'],r)
        mark_seg(vgrid[LI[lay]],t['x1'],t['y1'],t['x2'],t['y2'],rv)
    else:
        for l in LAYERS:
            mark_seg(grid[LI[l]],t['x1'],t['y1'],t['x2'],t['y2'],r)
            mark_seg(vgrid[LI[l]],t['x1'],t['y1'],t['x2'],t['y2'],rv)

for v in VS:
    if v['net'] in NETS: continue
    d=(v.get('d') or 24)/2.0
    for l in LAYERS:
        mark(grid[LI[l]],v['x'],v['y'],d+CLR+OUR)
        mark(vgrid[LI[l]],v['x'],v['y'],d+CLR+VR)

def mark_rect(arr,q,r):
    hw,hh=pad_half(q); cx,cy=q['x'],q['y']
    ix,iy=cell(cx,cy); rr=int((max(hw,hh)+r)/STEP)+2
    x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
    if x0>=x1 or y0>=y1: return
    xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
    mx,my=np.meshgrid(xs,ys)
    dx=np.maximum(np.abs(mx-cx)-hw,0); dy=np.maximum(np.abs(my-cy)-hh,0)
    arr[y0:y1,x0:x1]|= (np.hypot(dx,dy)<=r)

for q in PADS:
    if q['net'] in NETS: continue
    lay=q.get('layer')
    targets=[lay] if lay in (1,2) else LAYERS
    for l in targets:
        mark_rect(grid[LI[l]],q,CLR+OUR)
        mark_rect(vgrid[LI[l]],q,CLR+VR)

# board edge
for l in LAYERS:
    gx=grid[LI[l]]
    m=int(30/STEP)+2
    gx[:m,:]=True; gx[-m:,:]=True; gx[:,:m]=True; gx[:,-m:]=True
    vg=vgrid[LI[l]]
    mv=int((12+5+15)/STEP)+2
    vg[:mv,:]=True; vg[-mv:,:]=True; vg[:,:mv]=True; vg[:,-mv:]=True

def free(l,ix,iy):
    return 0<=ix<NX and 0<=iy<NY and not grid[LI[l]][iy,ix]
def vfree(l,ix,iy):
    return 0<=ix<NX and 0<=iy<NY and not vgrid[LI[l]][iy,ix]

def clear_pad(p):
    hw,hh=pad_half(p); r=max(hw,hh)+3
    for l in ([p['layer']] if p.get('layer') in (1,2) else LAYERS):
        ix,iy=cell(p['x'],p['y']); rr=int(r/STEP)+2
        x0,x1=max(0,ix-rr),min(NX,ix+rr+1); y0,y1=max(0,iy-rr),min(NY,iy+rr+1)
        if x0>=x1 or y0>=y1: continue
        xs=X0+np.arange(x0,x1)*STEP; ys=Y0+np.arange(y0,y1)*STEP
        mx,my=np.meshgrid(xs,ys)
        m=(mx-p['x'])**2+(my-p['y'])**2<=r*r
        grid[LI[l]][y0:y1,x0:x1]&=~m

def astar(start_pad, goal_pad, net):
    clear_pad(start_pad); clear_pad(goal_pad)
    sx,sy=start_pad['x'],start_pad['y']; gx_,gy_=goal_pad['x'],goal_pad['y']
    s=cell(sx,sy); gcell=cell(gx_,gy_)
    # start on pad's layer or TOP/INNER
    start_layers=[start_pad['layer']] if start_pad.get('layer') in (1,2) else LAYERS
    goal_layers=[goal_pad['layer']] if goal_pad.get('layer') in (1,2) else LAYERS
    start=(LI[start_layers[0]],s[1],s[0])
    pq=[(0.0,start,None)]
    dist={start:0.0}; par={}
    goal_set=set((LI[l],gcell[1],gcell[0]) for l in goal_layers)
    gesc=STEP*(1.4142 if True else 1)
    nbrs=[(-1,0,1.0),(1,0,1.0),(0,-1,1.0),(0,1,1.0),(-1,-1,1.4142),(-1,1,1.4142),(1,-1,1.4142),(1,1,1.4142)]
    VIA_COST=45.0
    while pq:
        f,cur,_=heapq.heappop(pq)
        if cur in goal_set:
            # reconstruct
            path=[cur]
            while path[-1] in par: path.append(par[path[-1]])
            path.reverse()
            return path
        li,iy,ix=cur
        if dist.get(cur,1e18)+1e-9 < f-1e18: pass
        for dx,dy,c in nbrs:
            nx,ny=ix+dx,iy+dy
            if not free(LAYERS[li],nx,ny): continue
            nc=dist[cur]+c*STEP
            nk=(li,ny,nx)
            if nc<dist.get(nk,1e18)-1e-9:
                dist[nk]=nc; par[nk]=cur
                h=math.hypot(nx-gcell[0],ny-gcell[1])*STEP
                heapq.heappush(pq,(nc+h,nk,None))
        # layer change
        if vfree(LAYERS[li],ix,iy):
            for lj in range(len(LAYERS)):
                if lj==li: continue
                # target layer must also allow via at same cell
                if not vfree(LAYERS[lj],ix,iy): continue
                nk=(lj,iy,ix); nc=dist[cur]+VIA_COST*STEP
                if nc<dist.get(nk,1e18)-1e-9:
                    dist[nk]=nc; par[nk]=cur
                    h=math.hypot(ix-gcell[0],iy-gcell[1])*STEP
                    heapq.heappush(pq,(nc+h,nk,None))
    return None

def add_path_to_grid(path,net):
    for i in range(len(path)-1):
        l1,y1,x1=path[i]; l2,y2,x2=path[i+1]
        if l1!=l2: continue
        mark_seg(grid[l1],cellxy(x1,y1)[0],cellxy(x1,y1)[1],cellxy(x2,y2)[0],cellxy(x2,y2)[1],OUR+CLR)
        mark_seg(vgrid[l1],cellxy(x1,y1)[0],cellxy(x1,y1)[1],cellxy(x2,y2)[0],cellxy(x2,y2)[1],VR+CLR)

out=[]
for net,a,b in jobs:
    print('routing',net,flush=True)
    path=astar(a,b,net)
    if not path:
        print(net,'NO PATH',flush=True); continue
    # build polyline per layer, vias at layer changes
    segs=[]; vias=[]
    cur_layer=path[0][0]
    run=[cellxy(path[0][2],path[0][1])]
    for i in range(1,len(path)):
        l=path[i][0]
        xy=cellxy(path[i][2],path[i][1])
        if l!=cur_layer:
            if len(run)>1: segs.append({'layer':LAYERS[cur_layer],'pts':run})
            vias.append(xy)
            cur_layer=l; run=[xy]
        else:
            run.append(xy)
    if len(run)>1: segs.append({'layer':LAYERS[cur_layer],'pts':run})
    # simplify each seg
    simp=[]
    for s in segs:
        pts=[s['pts'][0]]
        for j in range(1,len(s['pts'])-1):
            x0,y0=pts[-1]; x1,y1=s['pts'][j]; x2,y2=s['pts'][j+1]
            if abs((x1-x0)*(y2-y1)-(y1-y0)*(x2-x1))>1e-6: pts.append((x1,y1))
        pts.append(s['pts'][-1])
        if len(pts)>=2: simp.append({'layer':s['layer'],'pts':pts})
    out.append({'net':net,'segs':simp,'vias':vias})
    add_path_to_grid(path,net)
    print(net,'ok segs',len(simp),'vias',len(vias),flush=True)

json.dump(out,open('work/eda/routes5_2l.json','w'))
print('done',len(out))
