import json, math, subprocess, sys, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W,H,FPS=1920,1080,24; GLIDE=1.0; MINHOLD=1.2; DIM=0.25; FADE=0.5; CMAX=1.15
ROOT=Path(__file__).resolve().parent
WD=Path(os.environ.get('GDPVISION_TOUR_WORKSPACE', '/tmp/browser/enterprise-final-review'))
SRC=WD
world=json.load(open(ROOT/'render-world.json'))
T=json.load(open(ROOT/'timing-evidence.json'))
def ease(t):
    t=max(0.,min(1.,t)); return t*t*t*(t*(t*6-15)+10)
def word_at(seg,phrase):
    ws=T[seg]['words']; toks=[w['word'].strip().strip('.,').lower() for w in ws]
    p=[x.strip('.,').lower() for x in phrase.split()]
    for i in range(len(toks)):
        if toks[i:i+len(p)]==p: return ws[i]['start']
    raise KeyError(f'{seg}: {phrase}')
M=world['map']; A=M['anchors']; E=M['edges']; WO=M['words']; F=world['fan']['anchors']; FW=world['fan']['words']
def U(*rs):
    x0=min(r[0] for r in rs); y0=min(r[1] for r in rs); x1=max(r[0]+r[2] for r in rs); y1=max(r[1]+r[3] for r in rs)
    return [x0,y0,x1-x0,y1-y0]
a=lambda k:A['wiring-'+k]; e=lambda k:'wiring-edge-'+k
EVENT=json.load(open(ROOT/'event-measurement.json'))['event']
CORE=A['wiring-map-canvas']; TOP=U(a('node-national-data'),a('node-local-data'),a('node-brain'),a('node-egov'),a('item-chamber-10'))
# beat: (phrase, frame, spot(s), traces[(edge,phrase,dur)], extra additive spots[(rect,phrase)])
CH=[
 ('moment','map','The national challenge',[
  ('A stronger tourism economy',TOP,TOP,[],[]),
  ("The IMF's recent review",U(a('node-national-data'),a('node-brain')),a('node-national-data'),[],[]),
  ('Now imagine your government',U(a('node-chambers'),a('node-egov')),a('node-chambers'),[],[(a('item-ministry-os-tourism'),'tourism -linked'),(a('item-ministry-os-works'),'infrastructure proposal')]),
  ('Instead of treating finance',U(a('node-egov'),a('node-chambers')),a('item-ministry-os-finance'),[],[(a('item-ministry-os-tourism'),'tourism, and works'),(a('item-ministry-os-works'),'and works as')]),
  ('GDP Vision gives',TOP,a('node-brain'),[(e('brain-egov'),'connected framework',1.2),(e('brain-chambers'),'connected framework',1.2),(e('brain-activation'),'connected framework',1.2)],[]),
  ('Follow the map',U(a('node-national-data'),a('node-local-data'),a('node-brain')),a('node-brain'),[(e('nat-brain'),'Follow the map',1.2),(e('loc-brain'),'Follow the map',1.2)],[]),
  ('turn it into decisions',U(a('node-brain'),a('item-chamber-01'),a('item-chamber-10')),a('node-chambers'),[(e('brain-chambers'),'turn it into decisions',1.0)],[]),
  ('and carry those decisions',U(a('item-chamber-08'),a('node-desk'),a('node-comms')),a('node-desk'),[(e('chambers-desk'),'and carry those decisions',1.0),(e('desk-comms'),'into delivery',0.8)],[]),
  ('This is the Economic',CORE,CORE,[],[]),
 ]),
 ('evidence','map','Evidence and sovereign control',[
  ('National data gives',U(a('node-national-data'),a('node-brain')),a('node-national-data'),[],[]),
  ('Local government data',U(a('node-local-data'),a('node-brain')),a('node-local-data'),[],[]),
  ('2nd Brain',U(a('node-national-data'),a('node-local-data'),a('node-brain')),a('node-brain'),[],[]),
  ('Follow the incoming connections',U(a('node-national-data'),a('node-local-data'),a('node-brain')),U(a('node-national-data'),a('node-local-data'),a('node-brain')),[(e('nat-brain'),'incoming connections',1.2),(e('loc-brain'),'incoming connections',1.2)],[]),
  ('the Sovereign Firewall',U(a('firewall'),[354,22,602,290]),a('firewall'),[],[(WO['SOVEREIGN FIREWALL'][0],'Sovereign Firewall.')]),
  ('Only permitted material',U(a('node-brain'),a('node-egov')[:2]+[1,1],[1020,325,1,1]),a('node-brain'),[(e('brain-egov'),'is shared.',1.0),(e('brain-chambers'),'is shared.',1.0),(e('brain-activation'),'is shared.',1.0)],[]),
  ('The map describes',TOP,TOP,[],[]),
  ('It does not mean',U(a('node-egov'),a('node-chambers')),U(a('item-ministry-os-agriculture'),a('item-ministry-os-tourism')),[],[]),
 ]),
 ('chambers','map','The connected decision workspaces',[
  ('The chambers are',U(a('node-chambers')[:2]+[350,300],a('node-egov')),U(a('item-chamber-01'),a('item-chamber-10'),[348,325,350,60]),[(e('brain-chambers'),'connected digital',1.0),(e('egov-chambers'),'connected digital',1.0),(e('chambers-activation'),'connected digital',1.0)],[]),
 ]+[(ph,[43,325,977,300],a(f'item-chamber-{i:02d}'),tr,[]) for i,ph,tr in [
  (1,'National data ledger',[]),(2,'Ministry growth and delivery',[(e('egov-chambers'),'to portfolios.',0.9)]),(3,'Policy scenario engines',[]),
  (4,'Investment and resilient',[(e('chambers-activation'),'shapes the investment',1.0)]),(5,'National confidence',[]),(6,'Cabinet decisions',[]),
  (7,'Policy and leadership',[]),(8,'Mandate delivery',[]),(9,'Digital government planning',[]),(10,'Sector growth',[])]]+[
  ('Instead of asking every',U(a('node-brain'),a('item-chamber-10')),a('node-chambers')[:3]+[300],[(e('brain-chambers'),'the same evidence',1.0)],[]),
 ]),
 ('desk','map',"The Minister's desk",[
  ('Now followed the decision',U(a('item-chamber-06'),a('node-desk')),a('node-desk'),[(e('chambers-desk'),'decision down to',1.2)],[]),
  ('For finance,',U(a('node-egov'),a('node-desk')),a('item-ministry-os-finance'),[],[]),
  ('For tourism,',U(a('node-egov'),a('node-desk')),a('item-ministry-os-tourism'),[],[]),
  ('For works,',U(a('node-egov'),a('node-desk')),a('item-ministry-os-works'),[],[]),
  ('Instead of a briefing',U(a('node-desk'),[150,640,1,1],[1000,940,1,1],a('item-chamber-10')),a('node-desk'),[(e('chambers-desk'),'incoming work,',1.0),(e('egov-desk'),'incoming work,',1.0),(e('activation-desk'),'incoming work,',1.0),(e('desk-egov'),'outgoing replies,',1.0),(e('desk-comms'),'outgoing replies,',1.0)],[]),
  ('The links to',U(a('node-egov'),a('node-desk')),a('node-egov'),[(e('desk-egov'),'hand -off',1.2)],[]),
  ('Results back',U(a('node-egov'),a('node-desk')),a('node-desk'),[(e('egov-desk'),'Results back',1.2)],[]),
  ('Human officials',U(a('node-desk'),a('item-chamber-08'),a('node-comms')),a('node-desk'),[],[]),
  ('This is coordination',[0,300,1052,780],[0,300,1052,780],[],[]),
 ]),
 ('services','fan','Ministry OS and citizen services',[
  ('each ministry needs',[0,0,1342,485],[0,0,1342,485],[],[]),
  ('Finance OS',[0,0,1342,485],F['wiring-portfolio-finance'],[],[(F['wiring-portfolio-tourism'],'Tourism OS'),(F['wiring-portfolio-works'],'and Works OS')]),
  ('Instead of asking citizens',[0,0,1342,485],[0,0,1342,485],[],[]),
  ('For an illustrative permit',U(F['wiring-portfolio-works'],F['wiring-portfolio-ict_energy'],F['wiring-portfolio-education']),F['wiring-portfolio-works'],[],[(FW['Building & development permits'][0],'permit request,')]),
  ('These are service designs',[0,0,1342,485],[0,0,1342,485],[],[(FW['10 PORTFOLIOS (ATG)'][0],'recorded ministries,')]),
  ('The e -government blueprint',[0,0,1342,485],FW['WIRED TO E-GOVERNMENT BLUEPRINT'][0],[],[]),
 ]),
 ('investment','map','Activation and the investment pathway',[
  ('Investment does not',U(a('node-activation')[:2]+[282,420],a('item-chamber-04')),U(a('node-activation')[:2]+[282,60]),[],[]),
  ('Start with the verified',U(a('node-activation')[:2]+[282,420],a('item-chamber-04')),a('fdi-pipeline'),[(e('chambers-activation'),'foreign direct',0.8)],[(WO['Verified brief'][0],'verified brief,'),(EVENT,'then the event,'),(WO['Investor lead'][0],'investor lead.'),(WO['Pledge'][0],'A pledge'),(WO['FDI (Chamber 04)'][0],'foreign direct'),(a('item-chamber-04'),'foreign direct')]),
  ('Instead of judging',U(a('node-activation')[:2]+[282,420]),a('activation-reach'),[(e('chambers-activation'),'foreign direct',0.01)],[]),
  ('National reach',U(a('node-activation')[:2]+[282,420]),a('tier-national'),[],[]),
  ('Regional reach',U(a('node-activation')[:2]+[282,420]),a('tier-regional'),[],[]),
  ('Global reach',U(a('node-activation')[:2]+[282,420]),a('tier-global'),[],[]),
  ('National and global additions',U(a('node-activation')[:2]+[282,420]),a('tier-national'),[],[(a('tier-global'),'National and global additions')]),
  ('Event information',U(a('node-brain'),a('node-activation')[:2]+[282,120]),a('node-brain'),[(e('activation-brain'),'already feeds',1.2)],[]),
  ('Investor conversion',U(a('node-desk'),a('node-activation')[:2]+[282,720]),a('wiring-edge-activation-desk'[7:]) if False else A['wiring-edge-activation-desk'],[(e('activation-desk'),'Investor conversion',1.2)],[]),
 ]),
 ('result','map','The decision, the return loop, the result',[
  ('Return to our',U([330,325,420,300]),U(a('item-chamber-01'),a('item-chamber-10')),[],[]),
  ('Cabinet can compare',U([330,325,420,300]),a('item-chamber-06'),[],[]),
  ('finance checks',U(a('node-egov'),a('item-chamber-06')),a('item-ministry-os-finance'),[],[]),
  ('the investment agency',U(a('node-activation')[:2]+[282,420],a('item-chamber-04')),a('fdi-pipeline'),[],[]),
  ('Your communications team',U(a('node-desk'),a('node-comms'),[300,1060,1,1]),a('node-comms'),[(e('desk-comms'),'communications team',1.0)],[]),
  ('Follow the return',U(a('node-comms'),[90,640,1,1]),a('node-comms'),[(e('comms-brain'),'return connection',1.9)],[]),
  ('second brain.',U(a('node-brain'),[90,180,1,1],[90,560,1,1]),a('node-brain'),[(e('comms-brain'),'return connection',0.01)],[]),
  ('That feedback loop',CORE,CORE,[(e('comms-brain'),'feedback loop',0.01),(e('egov-brain'),'feedback loop',1.0),(e('activation-brain'),'feedback loop',1.0)],[]),
  ('framework linking',CORE,CORE,[],[(a('node-brain'),'linking evidence,'),(a('node-chambers'),'judgment,'),(a('node-desk'),'responsibility,'),(a('node-activation'),'investment,'),(a('node-comms'),'public communication.')]),
  ('GDP Vision equips',CORE,CORE,[],[]),
 ]),
]
def build(cid):
    seg,wname,title,beats=[c for c in CH if c[0]==cid][0]
    dur=next(c['dur'] for c in json.load(open(ROOT/'reviewed-plan.json')) if c['id']==cid)
    out=[]
    for i,(ph,fr,sp,tr,ex) in enumerate(beats):
        spoken=word_at(seg,ph); at=0.0 if i==0 else spoken
        sps=[sp] if sp and isinstance(sp[0],(int,float)) else sp
        out.append(dict(phrase=ph,spokenAt=spoken,at=at,frame=fr,spot=sps[0],
            traces=[dict(edge=t,start=word_at(seg,p),dur=d) for t,p,d in tr],
            extras=[dict(rect=r,start=word_at(seg,p)) for r,p in ex]))
    return dict(id=seg,world=wname,title=title,dur=dur,beats=out)
def validate(c):
    b=c['beats']; errs=[]
    for i in range(1,len(b)):
        if b[i]['at']-b[i-1]['at']<GLIDE+MINHOLD-1e-6: errs.append(f"{c['id']} hold<2.2 before {b[i]['phrase']} ({b[i]['at']-b[i-1]['at']:.2f})")
        if b[i]['at']>b[i]['spokenAt']+1/FPS: errs.append('late')
    if c['dur']-b[-1]['at']<MINHOLD: errs.append('closing')
    for bb in b:
        for t in bb['traces']:
            if t['dur']>0.05 and t['start']<bb['at']-0.01: errs.append(f"trace before arrival {t['edge']} {bb['phrase']}")
    return errs

BG=(238,240,244); GOLD=(196,152,68); INK=(20,38,64)
TOPB=96; VH=1064-TOPB
FONT=ImageFont.truetype('/usr/share/fonts/noto/NotoSerif.ttf',34)
FONT2=ImageFont.truetype('/usr/share/fonts/noto/NotoSans.ttf',18) if False else ImageFont.truetype('/usr/share/fonts/noto/NotoSerif.ttf',18)
WS={'map':(1052,1090.5),'fan':(1342,485)}
def fit(rect,wname):
    x,y,w,h=rect; pad=22
    c=min(CMAX,1920/(w+2*pad),VH/(h+2*pad))
    cx,cy=x+w/2,y+h/2
    Ww,Hw=WS[wname]
    vw=1920/c; left=cx-vw/2
    if vw>=Ww: left=(Ww-vw)/2
    else: left=max(0,min(Ww-vw,left))
    top=cy-(TOPB+VH/2)/c
    lo,hi=-TOPB/c,Hw-1064/c
    top=(lo+hi)/2 if hi<lo else max(lo,min(hi,top))
    return (c,left,top)
def lerp(a,b,u): return a+(b-a)*u
def cam_lerp(A,B,u):
    # interpolate log-zoom and the world point at screen centre
    ca,cb=A[0],B[0]; c=math.exp(lerp(math.log(ca),math.log(cb),u))
    pa=(A[1]+960/ca,A[2]+540/ca); pb=(B[1]+960/cb,B[2]+540/cb)
    px,py=lerp(pa[0],pb[0],u),lerp(pa[1],pb[1],u)
    return (c,px-960/c,py-540/c)
def prep(ch):
    b=ch['beats']
    for i,bb in enumerate(b):
        if i: bb['at']=max(b[i-1]['at']+GLIDE+MINHOLD, bb['spokenAt']-0.12) if bb['spokenAt']-0.12-b[i-1]['at']>=GLIDE+MINHOLD else bb['spokenAt']
        bb['cam']=fit(bb['frame'],ch['world'])
    for i,bb in enumerate(b):
        end=(b[i+1]['at']-GLIDE) if i+1<len(b) else ch['dur']
        for t in bb['traces']:
            if t['dur']>0.05: t['dur']=max(0.5,min(t['dur'],end-t['start']-0.4))
    return ch
def state(ch,t):
    b=ch['beats']; i=max(k for k in range(len(b)) if b[k]['at']<=t+1e-9)
    cur=b[i]; cam=cur['cam']; spot=cur['spot']; u=None
    layers=[]  # (beat, alpha)
    if i+1<len(b) and t>b[i+1]['at']-GLIDE:
        nxt=b[i+1]; u=ease((t-(nxt['at']-GLIDE))/GLIDE)
        cam=cam_lerp(cur['cam'],nxt['cam'],u); spot=[lerp(p,q,u) for p,q in zip(cur['spot'],nxt['spot'])]
        nedges={x['edge'] for x in nxt['traces']}
        tr=[(x,1.0 if x['edge'] in nedges else 1-u) for x in cur['traces']]+[(x,1.0) for x in nxt['traces'] if x['start']<=t]
        ex=[(x,1-u) for x in cur['extras']]
        ring=1-0.9*math.sin(math.pi*u)**2
    else:
        tr=[(x,1.0) for x in cur['traces']]; ex=[(x,1.0) for x in cur['extras']]; ring=1.0
    env=min(ease(t/FADE),ease((ch['dur']-t)/FADE))
    trs=[]
    for x,al in tr:
        p=1.0 if x['dur']<=0.05 else (t-x['start'])/x['dur']
        if p<=0: continue
        trs.append((x['edge'],round(min(1,p),3),round(al,3)))
    exs=[]
    small=[x for x,al in ex if x['rect'][3]<20]
    for x,al in ex:
        if t<x['start']: continue
        a_=min(1,(t-x['start'])/0.35)*al
        if x['rect'][3]<20:
            later=[y['start'] for y in small if y['start']>x['start'] and y['start']<=t]
            if later: a_*=max(0,1-(t-min(later))/0.35)
        exs.append((tuple(x['rect']),round(a_,3)))
    exs=[e_ for e_ in exs if e_[1]>0]
    return dict(cam=tuple(round(v,3) for v in cam),spot=tuple(round(v,2) for v in spot),ring=round(ring*env,3),dim=round(DIM*env,3),tr=trs,ex=exs)
_img={}
def world_img(n):
    if n not in _img: _img[n]=Image.open(WD/f'{n}.png').convert('RGB')
    return _img[n]
def to_s(cam,x,y,s=1):
    c,l,tp=cam; return ((x-l)*c*s,(y-tp)*c*s)
def rect_s(cam,r,pad=6,s=1):
    x0,y0=to_s(cam,r[0]-pad,r[1]-pad,s); x1,y1=to_s(cam,r[0]+r[2]+pad,r[1]+r[3]+pad,s); return [x0,y0,x1,y1]
def draw(ch,st,num):
    c,l,tp=st['cam']; im=world_img(ch['world'])
    base=im.transform((W,H),Image.Transform.AFFINE,(2/c,0,l*2,0,2/c,tp*2),resample=Image.Resampling.BICUBIC,fillcolor=BG)
    S=2
    holes=[(st['spot'],1.0)]+[(r,a_) for r,a_ in st['ex']]
    mask=Image.new('L',(W*S,H*S),0); md=ImageDraw.Draw(mask)
    for r,a_ in holes:
        pd=3 if r[3]<20 else 6
        md.rounded_rectangle(rect_s(st['cam'],r,pd,S),radius=(6 if r[3]<20 else 12)*S,fill=int(255*a_))
    mask=mask.reduce(S)
    dim=Image.new('L',(W,H),int(255*st['dim']))
    from PIL import ImageChops
    alpha=ImageChops.multiply(dim,ImageChops.invert(mask))
    ov=Image.new('RGBA',(W,H),(12,16,22,0)); ov.putalpha(alpha)
    out=Image.alpha_composite(base.convert('RGBA'),ov)
    lay=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(lay)
    # traces: measured live SVG path geometry, drawn in source->target direction
    for eid,p,al in st['tr']:
        pts=E[eid]['pts']; n=max(2,int(round(p*(len(pts)-1)))+1); seg=[to_s(st['cam'],x,y,S) for x,y in pts[:n]]
        A_=int(255*al)
        d.line(seg,fill=(255,255,255,int(A_*0.9)),width=11*S,joint='curve')
        d.line(seg,fill=GOLD+(A_,),width=5*S,joint='curve')
        hx,hy=seg[-1]
        if p<1:
            d.ellipse([hx-9*S,hy-9*S,hx+9*S,hy+9*S],fill=(255,255,255,A_)); d.ellipse([hx-6*S,hy-6*S,hx+6*S,hy+6*S],fill=GOLD+(A_,))
        else:
            px_,py_=seg[-4] if len(seg)>4 else seg[0]; ang=math.atan2(hy-py_,hx-px_); L=16*S
            tri=[(hx,hy),(hx-L*math.cos(ang-0.45),hy-L*math.sin(ang-0.45)),(hx-L*math.cos(ang+0.45),hy-L*math.sin(ang+0.45))]
            d.polygon(tri,fill=GOLD+(A_,),outline=(255,255,255,A_))
    d.rounded_rectangle(rect_s(st['cam'],st['spot'],6,S),radius=12*S,outline=GOLD+(int(230*st['ring']),),width=3*S)
    for r,a_ in st['ex']:
        if r[3]<20:
            x0,y0,x1,y1=rect_s(st['cam'],r,0,S); d.rounded_rectangle([x0,y1+3*S,x1,y1+7*S],radius=2*S,fill=GOLD+(int(255*a_),))
        else: d.rounded_rectangle(rect_s(st['cam'],r,6,S),radius=12*S,outline=GOLD+(int(230*a_),),width=3*S)
    out=Image.alpha_composite(out,lay.reduce(S))
    # title band
    td=ImageDraw.Draw(out)
    td.rectangle([0,0,W,TOPB-8],fill=BG+(255,))
    td.text((48,22),f"{num:02d}",font=FONT2,fill=GOLD)
    td.text((92,12),ch['title'],font=FONT,fill=INK)
    td.text((1510,30),'Illustrative proposal',font=FONT2,fill=INK)
    td.line([(48,TOPB-10),(W-48,TOPB-10)],fill=(214,206,186),width=1)
    return out.convert('RGB')
def render(cid,outp,scale=None,times=None):
    chs=[build(c[0]) for c in CH]; ch=prep([x for x in chs if x['id']==cid][0]); num=[x['id'] for x in chs].index(cid)+1
    size=scale or (W,H)
    ts=times if times is not None else [f/FPS for f in range(round(ch['dur']*FPS))]
    pr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{size[0]}x{size[1]}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','18','-threads','2','-pix_fmt','yuv420p',outp],stdin=subprocess.PIPE)
    last=None; buf=None; uniq=0
    for t in ts:
        st=state(ch,t); sig=json.dumps(st)
        if sig!=last:
            fr=draw(ch,st,num); buf=(fr if size==(W,H) else fr.resize(size,Image.Resampling.LANCZOS)).tobytes(); last=sig; uniq+=1
        pr.stdin.write(buf)
    pr.stdin.close(); assert pr.wait()==0
    print(cid,'frames',len(ts),'unique',uniq,flush=True)
    return ch
def still(cid,t,path):
    chs=[build(c[0]) for c in CH]; ch=prep([x for x in chs if x['id']==cid][0]); num=[x['id'] for x in chs].index(cid)+1
    draw(ch,state(ch,t),num).save(path)
if __name__=='__main__':
    if sys.argv[1]=='still': still(sys.argv[2],float(sys.argv[3]),sys.argv[4])
    else: render(sys.argv[2],sys.argv[3])
