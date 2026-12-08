import json, math

conns=json.load(open('work/eda/conns.json',encoding='utf-8'))
G=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
PADS=G['pads']
BX0,BX1=-6847.4,6847.4
BY0,BY1=-4394.9,4430.7
M=150.0      # pad bbox to board edge
GAP=180.0    # connector spacing along edge
HOLE=70.0

def rot_off(dx,dy,deg):
    a=math.radians(deg); c=math.cos(a); s=math.sin(a)
    return (c*dx - s*dy, s*dx + c*dy)

# pad half sizes for obstacles (non-connector comps)
J=set(c['d'] for c in conns)
def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        else: w=h=float(sh[1]) if len(sh)>1 else 20.0
    except: w=h=20.0
    if int(p.get('rot') or 0)%180==90: w,h=h,w
    return w/2.0,h/2.0

obst=[]
for p in PADS:
    if p['comp'] in J: continue
    hw,hh=pad_half(p)
    obst.append((p['x']-hw,p['x']+hw,p['y']-hh,p['y']+hh))

def overlap(a,b,pad=20):
    return not (a[1]+pad<b[0] or b[1]+pad<a[0] or a[3]+pad<b[2] or b[3]+pad<a[2])

info=[]
for c in conns:
    ox,oy=c['x'],c['y']
    offs=[(p['x']-ox,p['y']-oy) for p in c['pads']]
    xs=[o[0] for o in offs]; ys=[o[1] for o in offs]
    bx0,bx1,by0,by1=min(xs),max(xs),min(ys),max(ys)
    cx,cy=(bx0+bx1)/2,(by0+by1)/2
    # distances to edges
    dist={'left':abs((ox+bx0)-BX0),'right':abs(BX1-(ox+bx1)),'bottom':abs((oy+by0)-BY0),'top':abs(BY1-(oy+by1))}
    edge=min(dist,key=dist.get)
    info.append({'c':c,'offs':offs,'bbox':(bx0,bx1,by0,by1),'center':(cx,cy),'edge':edge,'dist':dist})

edges={'bottom':[],'top':[],'left':[],'right':[]}
for it in info: edges[it['edge']].append(it)

plan=[]
for edge,items in edges.items():
    if edge in ('bottom','top'):
        r=180
        items.sort(key=lambda it: it['c']['x'])
        # compute rotated offsets and width
        for it in items:
            it['noffs']=[rot_off(dx,dy,r-180) for dx,dy in it['offs']]
            xs=[o[0] for o in it['noffs']]; ys=[o[1] for o in it['noffs']]
            it['nb']=(min(xs),max(xs),min(ys),max(ys))
            it['w']=it['nb'][1]-it['nb'][0]
        cursor=BX0+M
        for it in items:
            w=it['w']
            cx=cursor+w/2+ (GAP/2)
            # try positions, shift until no obstacle overlap
            for attempt in range(120):
                dminx=it['nb'][0]; dmaxx=it['nb'][1]
                x0=cx+dminx; x1=cx+dmaxx
                if edge=='bottom':
                    y0=BY0+M; y1=BY0+M+(it['nb'][3]-it['nb'][2])
                else:
                    y1=BY1-M; y0=y1-(it['nb'][3]-it['nb'][2])
                box=(x0,x1,y0,y1)
                if box[0] < BX0+40 or box[1] > BX1-40 or box[2] < BY0+40 or box[3] > BY1-40:
                    cx += 100; continue
                bad=False
                for ob in obst:
                    if overlap(box,ob): bad=True; break
                if bad: cx += 100; continue
                for hx,hy in [(6423,4156),(-6423,4156),(6423,-4156),(-6423,-4156)]:
                    if math.hypot((x0+x1)/2-hx,(y0+y1)/2-hy) < HOLE+max(x1-x0,y1-y0)/2: bad=True; break
                if bad: cx += 100; continue
                break
            # origin
            ox = cx - (it['nb'][0]+it['nb'][1])/2
            if edge=='bottom': oy = (BY0+M) - it['nb'][2]
            else: oy = (BY1-M) - it['nb'][3]
            plan.append({'d':it['c']['d'],'x':round(ox,1),'y':round(oy,1),'rot':r,'edge':edge})
            cursor = cx + w/2 + GAP
    else:
        r=90 if edge=='right' else 270
        items.sort(key=lambda it: it['c']['y'])
        for it in items:
            it['noffs']=[rot_off(dx,dy,r-180) for dx,dy in it['offs']]
            xs=[o[0] for o in it['noffs']]; ys=[o[1] for o in it['noffs']]
            it['nb']=(min(xs),max(xs),min(ys),max(ys))
            it['h']=it['nb'][3]-it['nb'][2]
        cursor=BY0+M
        for it in items:
            h=it['h']
            cy=cursor+h/2+(GAP/2)
            for attempt in range(120):
                dminy=it['nb'][2]; dmaxy=it['nb'][3]
                y0=cy+dminy; y1=cy+dmaxy
                if edge=='left':
                    x0=BX0+M; x1=BX0+M+(it['nb'][1]-it['nb'][0])
                else:
                    x1=BX1-M; x0=x1-(it['nb'][1]-it['nb'][0])
                box=(x0,x1,y0,y1)
                if box[2] < BY0+40 or box[3] > BY1-40 or box[0] < BX0+40 or box[1] > BX1-40:
                    cy += 100; continue
                bad=False
                for ob in obst:
                    if overlap(box,ob): bad=True; break
                if bad: cy += 100; continue
                for hx,hy in [(6423,4156),(-6423,4156),(6423,-4156),(-6423,-4156)]:
                    if math.hypot((x0+x1)/2-hx,(y0+y1)/2-hy) < HOLE+max(x1-x0,y1-y0)/2: bad=True; break
                if bad: cy += 100; continue
                break
            oy = cy - (it['nb'][2]+it['nb'][3])/2
            if edge=='left': ox = (BX0+M) - it['nb'][0]
            else: ox = (BX1-M) - it['nb'][1]
            plan.append({'d':it['c']['d'],'x':round(ox,1),'y':round(oy,1),'rot':r,'edge':edge})
            cursor = cy + h/2 + GAP

for p in plan: print(p)
json.dump(plan,open('work/eda/conn_edge_plan.json','w'))
print('total',len(plan))
