import json, math

g=json.load(open('work/eda/geom_now.json',encoding='utf-8'))
PADS=g['pads']
comps={}
for p in PADS: comps.setdefault(p['comp'],[]).append(p)

# names for ESP32 detection
names={}
try:
    raw=open('work/eda/comps_full.json','rb').read()
    try: C=json.loads(raw.decode('utf-8'))
    except: C=json.loads(raw.decode('gbk'))
    for c in C:
        comp=c.get('comp')
        if isinstance(comp,dict): names[c['d']]=comp.get('name') or ''
except Exception as e:
    print('names warn',e)

BX,BY=351.06110636/0.0254,225.8741228/0.0254
IX0,IX1=-BX/2+170,BX/2-170
IY0,IY1=-BY/2+170,BY/2-170

POWER={'24V_IN','24V_F','24V_P','5V','3V3','6V','EXC_5V','48V_IN','USB_VBUS'}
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
DOW={'DO':DO,'DI':DI,'ADC':ADC,'COMM':COMM}

def half(p):
    sh=p.get('shape') or []
    try:
        if len(sh)>=3: w,h=float(sh[1]),float(sh[2])
        elif len(sh)==2: w=h=float(sh[1])
        else: w,h=20,20
    except: w,h=20,20
    return w/2,h/2

def bbox(c):
    xs=[];ys=[]
    for p in comps[c]:
        hw,hh=half(p); xs += [p['x']-hw,p['x']+hw]; ys += [p['y']-hh,p['y']+hh]
    return (min(xs),max(xs),min(ys),max(ys))

def votes(c):
    v={k:0 for k in DOW}; v['POWER']=0
    for p in comps[c]:
        n=p['net'] or ''
        for k,s in DOW.items():
            if n in s: v[k]+=1
        if n in POWER: v['POWER']+=1
    return v

def domain(c):
    nm=names.get(c,'') or ''
    if 'ESP32' in nm: return 'MCU'
    if c.startswith('K'): return 'DO'
    v=votes(c)
    best=max(v,key=v.get)
    if v[best]==0: return 'MISC'
    if best=='POWER' and v['POWER']<=1 and v['COMM']>0: return 'COMM'
    return best

# zones (mil)
Z={
 'POWER':(-6600,-2300, 250, 4200),
 'DO':(-6600,-2300, -4200, 150),
 'DI':(-2200,2200, 250, 4200),
 'MISC':(-2200,2200, -4200, 150),
 'ADC':(2300,6600, 250, 4200),
 'COMM':(2300,6600, -4200, 150),
 'MCU':(2500,4300, -800, 800),
}

J=[c for c in comps if c.startswith('J')]
others=[c for c in comps if not c.startswith('J')]

occ=[]
for c in J:
    x0,x1,y0,y1=bbox(c)
    occ.append((x0-140,x1+140,y0-140,y1+140))
# mounting holes
HOLES=[(6423,4156),(-6423,4156),(6423,-4156),(-6423,-4156)]

def ov(a,b):
    return not (a[1]<b[0] or b[1]<a[0] or a[3]<b[2] or b[3]<a[2])

def hole_ok(box):
    for hx,hy in HOLES:
        dx=max(abs((box[0]+box[1])/2-hx)-(box[1]-box[0])/2,0)
        dy=max(abs((box[2]+box[3])/2-hy)-(box[3]-box[2])/2,0)
        if math.hypot(dx,dy)<150: return False
    return True

GAP=300.0
def place_in_zone(c,zx0,zx1,zy0,zy1):
    x0,x1,y0,y1=bbox(c); w,h=x1-x0,y1-y0
    cx=(zx0+zx1)/2; cy=(zy0+zy1)/2
    for ring in range(0,140):
        rr=max(1,ring*8)
        for k in range(rr):
            a=2*math.pi*k/rr if ring>0 else 0
            nx=cx+ring*90*math.cos(a); ny=cy+ring*90*math.sin(a)
            box=(nx-w/2,nx+w/2,ny-h/2,ny+h/2)
            if box[0]<zx0 or box[1]>zx1 or box[2]<zy0 or box[3]>zy1: continue
            if box[0]<IX0 or box[1]>IX1 or box[2]<IY0 or box[3]>IY1: continue
            if any(ov((box[0]-GAP/2,box[1]+GAP/2,box[2]-GAP/2,box[3]+GAP/2),o) for o in occ): continue
            if not hole_ok(box): continue
            return (nx,ny)
    return None

plan=[]
groups={}
for c in others: groups.setdefault(domain(c),[]).append(c)
for k,cs in groups.items():
    zx0,zx1,zy0,zy1=Z.get(k,(-2000,2000,-2000,2000))
    cs=sorted(cs,key=lambda c:-(bbox(c)[1]-bbox(c)[0])*(bbox(c)[3]-bbox(c)[2]))
    for c in cs:
        pos=place_in_zone(c,zx0,zx1,zy0,zy1)
        if pos is None:
            # fallback: whole board
            pos=place_in_zone(c,IX0,IX1,IY0,IY1)
        if pos:
            plan.append({'d':c,'x':round(pos[0],2),'y':round(pos[1],2)})
            bx0,bx1,by0,by1=bbox(c); w=bx1-bx0; h=by1-by0
            occ.append((pos[0]-w/2-GAP, pos[0]+w/2+GAP, pos[1]-h/2-GAP, pos[1]+h/2+GAP))
        else:
            print('FAILED',k,c)
    print(k,len(cs),'done',flush=True)

json.dump(plan,open('work/eda/spread_plan.json','w'))
print('placed',len(plan),'of',len(others))
