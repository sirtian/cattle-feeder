import json, math, heapq
import numpy as np

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
TR=g['tracks']; VS=g['vias']; PADS=g['pads']

p=r'C:\Users\ADMINI~1\AppData\Local\Temp\2\easyeda-copilot-mcp\responses\a146afcf-5453-4f9d-be13-b524b2b7305b.json'
d=json.load(open(p,encoding='utf-8'))['result']
errs=[]
for top in d['sample']:
    for grp in top['list']:
        for e in grp['list']:
            if e.get('net')=='GND':
                errs.append({'name':e['obj1']['suffix'].split(': ')[-1],'type':e['errorObjType'],
                             'x':e['pos']['x']*10,'y':e['pos']['y']*10,'id':e['objs'][0]})
fail_names=['U37_5','U37_17','C101_2','C34_2','C7_2','C78_2']
bad_suffix=set(e['id'][-6:] for e in errs if e['type']=='Via')
targets=[v for v in VS if v['net']=='GND' and v['id'][-6:] not in bad_suffix]

STEP=3.0; OUR=4.0; CLR=5.0
res=[]

def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        else: w=h=float(sh[1]) if len(sh)>1 else 20.0
    except: w=h=20.0
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2.0,h/2.0

def dseg(px,py,x1,y1,x2,y2):
    dx,dy=x2-x1,y2-y1; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,((px-x1)*dx+(py-y1)*dy)/L))
    return math.hypot(px-(x1+t*dx),py-(y1+t*dy))

def rect_dist(px,py,cx,cy,hw,hh):
    return math.hypot(max(abs(px-cx)-hw,0),max(abs(py-cy)-hh,0))

for name in fail_names:
    comp,num=name.split('_')
    m=[p for p in PADS if p['comp']==comp and p['num']==num]
    if not m: print('no pad',name); continue
    pad=m[0]; sx,sy=pad['x'],pad['y']
    tgts=sorted(targets,key=lambda v: math.hypot(sx-v['x'],sy-v['y']))[:8]
    ok=False
    for v in tgts:
        tx,ty=v['x'],v['y']
        dist=math.hypot(tx-sx,ty-sy)
        if dist>2200: continue
        X0,X1=min(sx,tx)-120,max(sx,tx)+120; Y0,Y1=min(sy,ty)-120,max(sy,ty)+120
        NX=int((X1-X0)/STEP)+1; NY=int((Y1-Y0)/STEP)+1
        if NX*NY>1400000: continue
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
            mark_seg(t['x1'],t['y1'],t['x2'],t['y2'],(t.get('w') or 8)/2.0+CLR+OUR)
        for q in VS:
            if q['net']=='GND': continue
            mark_disk(q['x'],q['y'],(q.get('d') or 24)/2.0+CLR+OUR)
        for q in PADS:
            if q['net']=='GND': continue
            hw,hh=pad_half(q)
            mark_disk(q['x'],q['y'],max(hw,hh)+CLR+OUR)
        # unblock start and target disks (same-net pad / via)
        # clear a small pocket around goal via
        ix,iy=0,0
        gx0,gy0=int((tx-X0)/STEP),int((ty-Y0)/STEP)
        rr=int(18/STEP)+1
        for iy in range(max(0,gy0-rr),min(NY,gy0+rr+1)):
            for ix in range(max(0,gx0-rr),min(NX,gx0+rr+1)):
                pxq=X0+ix*STEP; pyq=Y0+iy*STEP
                if math.hypot(pxq-tx,pyq-ty)<=18: grid[iy,ix]=False
        pass
        sc=cell(sx,sy); gc=cell(tx,ty)
        for iy in range(max(0,sc[1]-6),min(NY,sc[1]+7)):
            for ix in range(max(0,sc[0]-6),min(NX,sc[0]+7)):
                pxq=X0+ix*STEP; pyq=Y0+iy*STEP
                if math.hypot(pxq-sx,pyq-sy)<=12: grid[iy,ix]=False
        # ensure a free start: carve disk radius max(pad half)+OUR+2
        hw,hh=pad_half(pad); r0=max(hw,hh)+2
        for iy in range(max(0,sc[1]-int(r0/STEP)-1),min(NY,sc[1]+int(r0/STEP)+2)):
            for ix in range(max(0,sc[0]-int(r0/STEP)-1),min(NX,sc[0]+int(r0/STEP)+2)):
                x=X0+ix*STEP; y=Y0+iy*STEP
                if math.hypot(x-sx,y-sy)<=r0: grid[iy,ix]=False
        def free(x,y): return 0<=x<NX and 0<=y<NY and not grid[y,x]
        if not (0<=sc[0]<NX and 0<=sc[1]<NY and 0<=gc[0]<NX and 0<=gc[1]<NY): continue
        if not free(*gc): continue
        # A*
        start=sc; goal=gc
        if not free(*start):
            # find nearest free cell to start
            found=None
            for rr in range(1,30):
                for ax in range(-rr,rr+1):
                    for ay in (-rr,rr):
                        if free(start[0]+ax,start[1]+ay): found=(start[0]+ax,start[1]+ay); break
                if found: break
            if not found: continue
            start=found
        openh=[(0.0,start)]; came={}; gs={start:0.0}
        nbrs=[(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)]
        found=False
        while openh:
            f,cur=heapq.heappop(openh)
            if cur==goal: found=True; break
            cx,cy=cur
            for dx,dy in nbrs:
                nx,ny=cx+dx,cy+dy
                if not free(nx,ny): continue
                step=STEP*(1.4142 if dx and dy else 1.0)
                ng=gs[cur]+step
                if (nx,ny) not in gs or ng<gs[(nx,ny)]-1e-9:
                    gs[(nx,ny)]=ng; came[(nx,ny)]=cur
                    h=math.hypot(nx-goal[0],ny-goal[1])*STEP
                    heapq.heappush(openh,(ng+h,(nx,ny)))
        if not found: continue
        # reconstruct
        path=[goal]
        while path[-1]!=start:
            path.append(came[path[-1]])
        path.reverse()
        pts=[(X0+ix*STEP,Y0+iy*STEP) for ix,iy in path]
        pts[0]=(sx,sy); pts[-1]=(tx,ty)
        # simplify collinear
        simp=[pts[0]]
        for i in range(1,len(pts)-1):
            x0,y0=simp[-1]; x1,y1=pts[i]; x2,y2=pts[i+1]
            if abs((x1-x0)*(y2-y1)-(y1-y0)*(x2-x1))>1e-6: simp.append((x1,y1))
        simp.append(pts[-1])
        res.append({'name':name,'target':v['id'][-6:],'pts':simp})
        print(name,'->',v['id'][-6:],'dist',round(dist,0),'pts',len(simp), flush=True)
        ok=True
        break
    if not ok: print(name,'NO PATH', flush=True)

json.dump(res,open('work/eda/gnd_astar_plan.json','w'))
print('planned',len(res))
