import json, os
p='work/eda/routes5.json'
if not os.path.exists(p):
    print('no routes yet'); raise SystemExit
r=json.load(open(p))
segs=[]; vias=[]
for net in r:
    for s in net['segs']:
        pts=s['pts']
        for i in range(len(pts)-1):
            segs.append({'net':net['net'],'layer':s['layer'],'x1':pts[i][0],'y1':pts[i][1],'x2':pts[i+1][0],'y2':pts[i+1][1]})
    for v in net['vias']:
        vias.append({'net':net['net'],'x':v[0],'y':v[1]})
js = "const segs=%s;\nconst vias=%s;\nconst made=[];\nfor(const s of segs){made.push(await eda.pcb_PrimitiveLine.create(s.net, s.layer, s.x1, s.y1, s.x2, s.y2, 8, false));}\nfor(const v of vias){made.push(await eda.pcb_PrimitiveVia.create(v.net, v.x, v.y, 12.2, 24));}\nreturn {segs:segs.length, vias:vias.length, made:made.filter(Boolean).length};" % (json.dumps(segs), json.dumps(vias))
open('work/eda/apply5.js','w').write(js)
print('segs',len(segs),'vias',len(vias))
