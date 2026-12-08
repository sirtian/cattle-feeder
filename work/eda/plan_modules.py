import json, math

C=json.load(open('work/eda/comps_full.json',encoding='utf-8'))
# board size mm
BX,BY=349.44666204/0.0254,225.02038816/0.0254
IX0,IX1=-BX/2+160,BX/2-160
IY0,IY1=-BY/2+160,BY/2-160

POWER={'24V_IN','24V_F','24V_P','5V','3V3','6V','EXC_5V','48V_IN','USB_VBUS','GATE_CURR_L','GATE_CURR_R'}
DO={'COIL2_1','COIL2_2','COIL2_3','COIL2_4','COIL2_5','COIL2_6','COIL2_7','COIL2_8',
    'DO1','DO2','DO3','DO4','DO5','DO6','DO7','DO8','DRV_A','DRV_B',
    'MCP_P10','MCP_P11','MCP_P12','MCP_P13','MCP_P14','MCP_P15','MCP_P16','MCP_P17'}
DI={'OPTO_A1','OPTO_A2','OPTO_A3','OPTO_A4','OPTO_A5','OPTO_A6','OPTO_A7','OPTO_A8',
    'IN1','IN2','IN3','IN4','IN5','IN6','IN7','IN8','DI1','DI2','DI3','DI4','DI5','DI6','DI7','DI8',
    'MCP_DI7','MCP_DI8'}
ADC={'AIN0','AIN1','AIN2','AIN3','AIN0_F','AIN1_F','AIN2_F','AIN3_F','VREF','EXC_5V',
     '24V_SENSE','48V_SENSE','ADS_DRDY','RST_ADC','CLK_ADC','SPI_CS_ADC','BASEDRV','FB','OUTA','OUTB'}
COMM={'SPI_SCK','SPI_MOSI','SPI_MISO','SD_CS','USB_DM','USB_DP','RS485_TX','RS485_RX','HMI_TX','HMI_RX',
      'I2C_SCL','I2C_SDA','UART0_RX','UART0_TX','BMS_TX','BMS_RX','CHG_TX','CHG_RX','RST_SC','CLK_SC'}
COMMON={'GND','24V_P','3V3','5V','24V_F','24V_IN','48V_IN','USB_VBUS','6V','EXC_5V'}

def pad_half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        elif len(sh)==2: w=h=float(sh[1])
        else: w,h=12.0,12.0
    except: w,h=12.0,12.0
    return w/2.0,h/2.0

def bbox(c):
    if not c['pads']: return (c['x']-1,c['x']+1,c['y']-1,c['y']+1)
    xs=[]; ys=[]
    for p in c['pads']:
        hw,hh=pad_half(p)
        # pad rotation is absolute; approximate axis-aligned with max half
        r=max(hw,hh)
        xs += [p['x']-r, p['x']+r]; ys += [p['y']-r, p['y']+r]
    return (min(xs),max(xs),min(ys),max(ys))

DOW={"DO":DO,"DI":DI,"ADC":ADC,"COMM":COMM}

def votes(c):
    v={"POWER":0,"DO":0,"DI":0,"ADC":0,"COMM":0}
    for p in c['pads']:
        n=p['net'] or ''
        for k,s in DOW.items():
            if n in s: v[k]+=1
        if n in POWER: v["POWER"]+=1
    return v

def domain(c):
    d=c['d']
    nm=''
    if isinstance(c.get('comp'),dict): nm=c['comp'].get('name') or ''
    if 'ESP32' in nm: return 'MCU'
    if d.startswith('K'): return 'DO'
    v=votes(c)
    # ignore MCU for passives
    best=max(v,key=v.get)
    if v[best]==0: return 'MISC'
    if best=='POWER' and v['POWER']==1 and v['COMM']>0: return 'COMM'
    return best

groups={'MCU':[],'POWER':[],'DO':[],'DI':[],'ADC':[],'COMM':[],'MISC':[]}
conns=[]
for c in C:
    if c['d'].startswith('J'):
        conns.append(c); continue
    groups[domain(c)].append(c)

# module centers from connectors' nets
def conn_domains(c):
    v={"POWER":0,"DO":0,"DI":0,"ADC":0,"COMM":0}
    for p in c['pads']:
        n=p['net'] or ''
        for k,s in DOW.items():
            if n in s: v[k]+=1
        if n in POWER: v[k]+=1
    return v

cent={k:[] for k in groups}
for c in conns:
    v=conn_domains(c)
    best=max(v,key=v.get)
    if v[best]>0:
        cent.setdefault(best,[]).append((c['x'],c['y']))
def center(k):
    pts=cent.get(k,[])
    if not pts:
        return {'POWER':(-2400,-3200),'DO':(-4000,-1600),'DI':(3500,2400),'ADC':(1600,-3200),'COMM':(3900,400),'MCU':(0,800),'MISC':(0,0)}[k]
    return (sum(p[0] for p in pts)/len(pts), sum(p[1] for p in pts)/len(pts))

occ=[]  # (x0,x1,y0,y1)
def overlap(a,b,m=90.0):
    return not (a[1]+m<b[0] or b[1]+m<a[0] or a[3]+m<b[2] or b[3]+m<a[2])

# connectors occupy
for c in conns:
    x0,x1,y0,y1=bbox(c)
    occ.append((x0-10,x1+10,y0-10,y1+10))

def place(comp, cx, cy):
    x0,x1,y0,y1=bbox(comp)
    w=x1-x0; h=y1-y0
    step=60.0
    for ring in range(0,120):
        for k in range(max(1,ring*8)):
            a=2*math.pi*k/max(1,ring*8) if ring>0 else 0
            nx=cx+ring*step*math.cos(a); ny=cy+ring*step*math.sin(a)
            bx0=nx-w/2; bx1=nx+w/2; by0=ny-h/2; by1=ny+h/2
            if bx0<IX0 or bx1>IX1 or by0<IY0 or by1>IY1: continue
            box=(bx0,bx1,by0,by1)
            if any(overlap(box,o) for o in occ): continue
            occ.append(box)
            return nx,ny
    return None

plan=[]
for k,comps in groups.items():
    if not comps: continue
    cx,cy=center(k)
    cam=center('MISC') if k=='MISC' else (cx,cy)
    comps_sorted=sorted(comps,key=lambda c:-(bbox(c)[1]-bbox(c)[0])*(bbox(c)[3]-bbox(c)[2]))
    placed=0
    for c in comps_sorted:
        pos=place(c,cx,cy)
        if pos is None: pos=place(c,*cam)
        if pos:
            plan.append({'d':c['d'],'x':round(pos[0],2),'y':round(pos[1],2),'rot':c['rot'],'grp':k})
            placed+=1
        else:
            print('FAILED place',c['d'])
    print(k,len(comps),'placed',placed,'center',tuple(round(v,1) for v in (cx,cy)))

json.dump(plan,open('work/eda/module_plan.json','w'))
print('total placed',len(plan),'connectors fixed',len(conns))
