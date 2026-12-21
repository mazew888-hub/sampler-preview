// Echo Pop: editing on the CRT Record screen.
// Drag a part's edge to trim it; tap empty sound to add a part; drag a buddy (it sticks to the finger) to the bin
// that pops up over Effects; hold a buddy still to make it a favourite (it flies into the heart tile).
(()=>{
const C=window.CRT;if(!C)return;
const G='filter="url(#glow)"',INK=CRTD.INK,PK='#FF5FA2',PKL='#FF9CC8';
const {now,ease,eout,outback,q12}=C;
let A=null;          // active gesture
const L=()=>C.L();
const dur=()=>S.take?S.take.data.length/S.take.rate:1;
function rowAt(p){return L().rows.find(r=>Math.abs(p.y-r.y)<56*L().k&&p.x>=Math.min(r.x0,r.x1)-14&&p.x<=Math.max(r.x0,r.x1)+14)}
function tOn(r,x){const k=Math.max(0,Math.min(1,(x-r.x0)/(r.x1-r.x0)));return (r.f0+k*(r.f1-r.f0))*dur()}
function binXY(){const b=L().btn.find(b=>b.id==='fx');return [b.x,b.y-8*L().bs]}
// the bin: drawn in light, pops up over the Effects button while a buddy is being dragged
function binSVG(k,lid=0,sx=1,sy=1,dy=0){if(k<=0)return '';const [x,y]=binXY(),s=outback(k)*L().bs,q=L().bs;
  return `<rect x="${x-32*q}" y="${y-28*q}" width="${64*q}" height="${64*q}" rx="12" fill="#161518" opacity="${Math.min(1,k*3).toFixed(2)}"/>`+
  `<g transform="translate(${x} ${y+(24+dy)*q}) scale(${(s*sx).toFixed(3)} ${(s*sy).toFixed(3)}) translate(0 -24)"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">`+
  `<path d="M-15 -8 L-12 24 H12 L15 -8Z" fill="#1E1D20"/><path d="M-5 -1 V17 M5 -1 V17"/>`+
  `<g transform="translate(18 -13) rotate(${(34*lid).toFixed(1)})"><path d="M-36 0 H0"/><path d="M-23 0 V-4 H-13 V0"/></g></g></g>`}
// ---------- gestures ----------
C.H.down=(p,e)=>{
  if(!S.take&&!S.pads.length)return false;
  const lifted=C.liftOn&&C.liftOn();
  // buddy on the shelf (tapping a buddy while a row is lifted plays it AND lets the row go)
  for(let i=0;i<Math.min(8,S.pads.length);i++){const [sx,sy]=L().slots[i];if(C.near(p,sx,sy,L().bud*.6)){if(lifted)C.letGo();A={k:'bud',i,x0:p.x,y0:p.y,x:p.x,y:p.y,t0:now(),moved:false,id:e.pointerId};
      A.hold=setTimeout(()=>{if(A&&A.k==='bud'&&!A.moved)favourite(A.i),A=null},650);
      C.M.hop=q12(now());return true}}
  if(!S.take)return false;
  // with a row lifted, touches on it are read through the lifted picture; anywhere else lets it go
  let q=p,sc=1;
  if(lifted){const ex=C.liftExtent(),r=C.BUL.row;
    if(ex&&p.x>=ex.x0&&p.x<=ex.x1&&p.y>=ex.y0&&p.y<=ex.y1){sc=C.liftScale();q={x:C.unmapX(p.x),y:r.y}}
    else{C.letGo();return true}}
  // part edges
  let best=null,bd=28*L().k/sc;
  S.pads.forEach((pd,i)=>{if(pd.lib)return;for(const g of C.segsOf(i)){if(Math.abs(q.y-g.cy)>56*L().k)continue;
    for(const [x,k,real] of [[g.xa,'s',g.starts],[g.xb,'e',g.ends]]){if(!real)continue;const d=Math.abs(q.x-x);if(d<bd){bd=d;best={i,side:k,r:g.r}}}}});
  if(!best)S.pads.forEach((pd,i)=>{if(pd.lib||best)return;for(const g of C.segsOf(i)){if(Math.abs(q.y-g.cy)>56*L().k)continue;const lo=Math.min(g.xa,g.xb),hi=Math.max(g.xa,g.xb);
    if(q.x>=lo-4&&q.x<=hi+4){const ds=Math.abs(q.x-g.xa),de=Math.abs(q.x-g.xb);best={i,side:(ds<=de&&g.starts)||!g.ends?'s':'e',r:g.r};break}}});
  if(best){snap();A={k:'edge',...best,lifted:lifted};liftPart(best.i,best.side);{const g=C.segsOf(best.i).find(z=>z.r===best.r)||C.segsOf(best.i)[0];A.cy=g?g.cy:q.y}C.bulge(true,q.x,A.cy);return true}
  const r=rowAt(q);if(r){const t=tOn(r,q.x);const inside=S.pads.findIndex(z=>!z.lib&&t>=z.s&&t<=z.e);if(inside>=0){C.poke(inside);return true}if(inside<0){A={k:'tap',r,x0:q.x,t};return true}}
  return lifted};
C.root.addEventListener('pointermove',e=>{if(!A)return;const p=C.pt(e);
  if(A.k==='edge'){const qx=C.liftOn&&C.liftOn()?C.unmapX(p.x):p.x,pd=S.pads[A.i],r=A.r,t=tOn(r,qx),prev=S.pads[A.i-1],next=S.pads[A.i+1];
    if(A.side==='s')pd.s=Math.max(prev&&!prev.lib?prev.e:0,Math.min(t,pd.e-.04));else pd.e=Math.min(next&&!next.lib?next.s:dur(),Math.max(t,pd.s+.04));C.draw();return}
  if(A.k==='bud'){A.x=p.x;A.y=p.y;(A.hist=A.hist||[]).push([now(),p.x,p.y]);if(A.hist.length>8)A.hist.shift();if(!A.moved&&Math.hypot(p.x-A.x0,p.y-A.y0)>10){A.moved=true;clearTimeout(A.hold);startDrag()}if(A.moved)C.loop()}});
const up=e=>{if(!A)return;const a=A;A=null;
  // the row stays lifted after an edit, so you can lift your finger and touch again; tap empty space or a buddy to let it go
  if(a.k==='edge'){rebuild();renderAll();save();C.draw();C.poke(a.i);if(C.liftOn&&C.liftOn())window.__editI=a.i;else C.editPulse&&C.editPulse(a.i);return}   // 17 Dec beat 12: no replay here; the edited buddy gets its burst when the rainbow drops (or now, if nothing is lifted)
  if(a.k==='tap'){const sp=snapPart(a.t);if(sp){snap();if(LIFT){if(LIFT.fx)LIFT.fx.dur=1e-4;LIFT=null}const at=S.pads.filter(q=>q.e<=sp[0]+1e-6).length;S.pads.splice(at,0,newPad(sp[0],sp[1],S.pads.length));clampSel();rebuild();hit(at);renderAll();save();const mv=[];for(let j=at+1;j<Math.min(8,S.pads.length);j++)mv.push([j,j-1]);C.draw();   /* SPEED: the new part sounds the moment it exists, before the redraw + save */C.react('laugh',900);{const q=C.bulgePt(a.x0,a.r.y);C.sparks(q[0],q[1],COLORS[colOf(at)][0])}if(at<8)C.rideNew(at,mv)}return}
  if(a.k==='bud'){clearTimeout(a.hold);if(!a.moved){C.poke(a.i);return}endDrag(a)}};
C.dbg=()=>A;C.root.addEventListener('pointerup',up);C.root.addEventListener('pointercancel',up);
// ---------- the part you're editing: an ARCADE TARGET LOCK (rule: keep the function, restyle it as arcade light; no phone-app UI) ----------
// the part you touch lights up on the screen and grows a little; blinking corner brackets snap in around it (locked on);
// the edge you're moving becomes a bright beam with chunky blinking arrows pointing the ways it can go
let LIFT=null;
function bow(p,on){const W=C.W,f=C.FIT();if(!W)return;if(!on){W.style.transition='transform .28s cubic-bezier(.2,1.5,.4,1)';W.style.transform='';W._bow=0;return}
  const px=f.ox+p.x*f.s,py=f.oy+p.y*f.s,nx=(px/f.w-.5)*2,ny=(py/f.h-.5)*2;
  W.style.transition=W._bow?'transform .08s linear':'transform .22s cubic-bezier(.2,1.6,.4,1)';W._bow=1;W.style.transformOrigin=`${px.toFixed(0)}px ${py.toFixed(0)}px`;
  W.style.transform=`perspective(700px) rotateY(${(nx*16).toFixed(2)}deg) rotateX(${(-ny*12).toFixed(2)}deg) scale(1.45)`}
function liftPart(i,side){const col=COLORS[colOf(i)][0],t0=now();C.SFX.blip(1);C.tone(660,990,.06,.07,'square');C.tone(990,1320,.06,.05,'square',.07);C.react('curious',2000);
  if(LIFT&&LIFT.fx)LIFT.fx.dur=1e-4;LIFT={i,side,t0,col};
  LIFT.fx=C.addFx(99,(k,t)=>{const lf=LIFT;if(!lf||lf.i!==i)return '';const up=(A&&A.k==='edge'&&A.i===i)||(C.liftOn&&C.liftOn()&&lf.i===i),v=t-lf.t0,u=up?Math.min(1,v/.12):1-Math.min(1,(t-(lf.tUp||t))/.14);
    if(!up&&!lf.tUp)lf.tUp=t;if(!up&&u<=0){LIFT=null;return ''}
    const z=1+.08*u,blink=Math.floor(t*8)%2===0,K=L().k;let o='';
    for(const g of C.segsOf(i)){const P_=(x,y)=>C.bulgePt?C.bulgePt(x,y):[x,y,1],M_=x=>{const q=P_(x,g.cy);return [q[0],q[2]]},lo0=Math.min(g.xa,g.xb),hi0=Math.max(g.xa,g.xb),pc=P_((lo0+hi0)/2,g.cy),bs=pc[2],lo=M_(lo0)[0],hi=M_(hi0)[0],cx=(lo+hi)/2,w=(hi-lo)*z,hh=58*K*z*bs,cy=pc[1],x0=cx-w/2,x1=cx+w/2;
      // lit up: the part's colour glows brighter on the glass
      o+=`<rect x="${x0.toFixed(1)}" y="${(cy-hh).toFixed(1)}" width="${w.toFixed(1)}" height="${(2*hh).toFixed(1)}" fill="${col}" opacity="${(.28*u).toFixed(2)}"/>`;
      // corner brackets snap in from wide to tight, then blink
      const sn=Math.max(0,1-v/.14)*18*K,a=10*K,bx0=x0-14*K-sn,bx1=x1+14*K+sn,by0=cy-hh-10*K-sn,by1=cy+hh+10*K+sn,bo=(blink||v<.3?1:.35)*u,bw=(3.2*K).toFixed(1);
      o+=`<path d="M${bx0} ${by0+a} V${by0} H${bx0+a} M${bx1-a} ${by0} H${bx1} V${by0+a} M${bx1} ${by1-a} V${by1} H${bx1-a} M${bx0+a} ${by1} H${bx0} V${by1-a}" fill="none" stroke="#FFFFFF" stroke-width="${bw}" stroke-linecap="square" opacity="${bo.toFixed(2)}"/>`;
      // the edge you're moving: a bright beam with chunky arrows
      for(const [x,sd,real] of [[cx+(M_(g.xa)[0]-cx)*z,'s',g.starts],[cx+(M_(g.xb)[0]-cx)*z,'e',g.ends]]){if(!real||sd!==lf.side)continue;const hl=hh*.9,ar=7*K,ao=(blink?1:.45)*u;
        o+=`<rect x="${(x-6*K).toFixed(1)}" y="${(cy-hl).toFixed(1)}" width="${(12*K).toFixed(1)}" height="${(2*hl).toFixed(1)}" fill="${col}" opacity="${(.5*u).toFixed(2)}"/><rect x="${(x-1.8*K).toFixed(1)}" y="${(cy-hl).toFixed(1)}" width="${(3.6*K).toFixed(1)}" height="${(2*hl).toFixed(1)}" fill="#FFFFFF" opacity="${u.toFixed(2)}"/>`+
          `<path d="M${(x-10*K).toFixed(1)} ${(cy-ar).toFixed(1)} l${(-ar).toFixed(1)} ${ar.toFixed(1)} l${ar.toFixed(1)} ${ar.toFixed(1)}Z M${(x+10*K).toFixed(1)} ${(cy-ar).toFixed(1)} l${ar.toFixed(1)} ${ar.toFixed(1)} l${(-ar).toFixed(1)} ${ar.toFixed(1)}Z" fill="#FFFFFF" opacity="${ao.toFixed(2)}"/>`}}
    return o})}
// ---------- drag a buddy ----------
let D=null;  // drag drawing state
const AWAY=new Set();function syncAway(){C.arrivedSet(AWAY.size?S.pads.map((_,j)=>!AWAY.has(j)):null);C.drawBuddies()}
function startDrag(){const i=A.i;D={i,binT:now(),over:false};C.react('looking',60000);AWAY.add(i);syncAway();C.SFX.pop();
  D.fx=C.addFx(99,(k,t)=>{if(!D||D.i!==i)return '';let o='';const bk=Math.min(1,(t-D.binT)/.25),[bx,by]=binXY(),over=A&&Math.hypot(A.x-bx,A.y-by)<60*L().bs;
    if(over!==D.over){D.over=over;if(over)C.SFX.tap()}
    o+=binSVG(bk,over?1:.35,over?1.12:1,over?1.12:1);
    if(A&&A.k==='bud'){  // sticks to the finger every frame; a little lean the way it's going
      const lean=Math.max(-14,Math.min(14,(A.x-(D.lx??A.x))*1.4));D.lx=A.x;
      const gk=Math.min(1,(t-D.binT)/.14),gs=1+.35*C.outback(gk);o+=`<ellipse cx="${A.x.toFixed(1)}" cy="${(A.y+L().bud*.55+8).toFixed(1)}" rx="${(L().bud*.42).toFixed(1)}" ry="${(L().bud*.1).toFixed(1)}" fill="#000" opacity=".45"/><g transform="translate(${A.x.toFixed(1)} ${(A.y-6-14*gk).toFixed(1)}) rotate(${lean.toFixed(1)}) scale(${gs.toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`}
    return o})}
function clearDrag(){if(D)C.react('rest_ready',1200);const f=D;if(f&&f.fx)f.fx.dur=1e-4;D=null;return f}
function endDrag(a){const [bx,by]=binXY(),i=a.i;
  if(Math.hypot(a.x-bx,a.y-by)<60*L().bs){throwIn(i,a.x,a.y);return}
  // a FLICK upward throws it: it sings its sound, flies up high (harder flick, higher), spins, falls back and lands on its own spot
  const h=a.hist||[],tn=now();let v=null;for(let k=h.length-1;k>=0;k--)if(tn-h[k][0]>=.05){const dt=Math.max(.016,tn-h[k][0]);v=[(a.x-h[k][1])/dt,(a.y-h[k][2])/dt];break}
  if(v&&v[1]<-350&&Math.hypot(v[0],v[1])>450){toss(i,a.x,a.y,v[0],v[1]);return}
  // otherwise: back to its spot: hop home, squash landing
  const [sx,sy]=L().slots[i],x0=a.x,y0=a.y;clearDrag();
  C.addFx(.25,k=>binSVG(1-k));
  C.addFx(.36,k=>{const u=q12(k*.36)/.36;return `<g transform="translate(${(x0+(sx-x0)*u).toFixed(1)} ${(y0+(sy-y0)*u-50*Math.sin(Math.PI*u)).toFixed(1)}) scale(.9 1.12)">${C.budOf(i,L().bud,'big','laugh')}</g>`});
  setTimeout(()=>{C.SFX.land();C.shock(sx,sy,.3,1400,i);C.landSquash(i,()=>{AWAY.delete(i);syncAway();C.draw()})},360)}
function toss(i,x0,y0,vx,vy){const [sx,sy]=L().slots[i],col=COLORS[colOf(i)][0],G=2800,top=Math.max(36,(C.safeTop?C.safeTop():0)+L().bud*.8+12);clearDrag();   // never up under the phone's status bar
  C.addFx(.25,k=>binSVG(1-k));
  const hgt=Math.max(20,Math.min(140,y0-top),Math.min(y0-top,-vy*.5)),ya=y0-hgt,tU=Math.sqrt(2*hgt/G),xa=Math.max(30,Math.min(L().W-30,x0+vx*tU*.7)),tD=Math.sqrt(2*Math.max(20,sy-ya)/G),T=tU+tD,spin=Math.max(-540,Math.min(540,vx*.45))+(Math.random()<.5?-360:360);
  hit(i);C.lipSync&&C.lipSync(i);C.SFX.hop();C.sparks(x0,y0,col);
  C.addFx(T,k=>{const t=k*T;let x,y,sxq=1,syq=1;
    if(t<tU){const u=t/tU;x=x0+(xa-x0)*u;y=y0-hgt*(1-(1-u)*(1-u));sxq=.9;syq=1.12-.12*u}           // rising, slowing at the top
    else{const u=(t-tU)/tD;x=xa+(sx-xa)*u;y=ya+(sy-ya)*u*u;sxq=.92;syq=1.1*u+(1-u)}                  // falling, faster and faster
    let o='';for(let g=1;g<=5;g++){const tt=Math.max(0,t-g*.035),xx=tt<tU?x0+(xa-x0)*tt/tU:xa+(sx-xa)*(tt-tU)/tD,yy=tt<tU?y0-hgt*(1-(1-tt/tU)**2):ya+(sy-ya)*((tt-tU)/tD)**2;
      o+=`<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${(L().bud*.32*(1-g/6)).toFixed(1)}" fill="${col}" opacity="${(.35*(1-g/6)).toFixed(2)}"/>`}
    return o+`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(spin*ease(k)).toFixed(1)}) scale(${sxq.toFixed(3)} ${syq.toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`});
  setTimeout(()=>{C.SFX.land();C.shakeIt(2);C.sparks(sx,sy+22,col);C.shock(sx,sy,.4,1400,i);C.landSquash(i,()=>{AWAY.delete(i);syncAway();C.draw()})},T*1000)}
// the throw: a quick arc up and over into the bin, the lid snaps, the bin squashes, hops and settles
function throwIn(i,x0,y0){clearDrag();const [bx,by]=binXY(),col=COLORS[colOf(i)][0],dir=bx>=x0?1:-1,WU=.14,FL=.42;
  // wind-up: carried up and back, squashing into it
  const wx=x0-dir*26,wy=y0-30;
  C.addFx(WU,k=>{const e=ease(k);return binSVG(1,1,1.12,1.12)+`<g transform="translate(${(x0+(wx-x0)*e).toFixed(1)} ${(y0+(wy-y0)*e).toFixed(1)}) rotate(${(-dir*22*e).toFixed(1)}) scale(${(1.35+.1*e).toFixed(3)} ${(1.35-.18*e).toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`});
  // flick: high arc, tumbling forward, shrinking into the bin, speed streaks behind
  setTimeout(()=>{C.SFX.hop();const tr=[];
    C.addFx(FL,k=>{const u=q12(k*FL)/FL,x=wx+(bx-wx)*u,y=wy+(by-10-wy)*u-120*Math.sin(Math.PI*u)*(1-.3*u),s=1.3-.75*u;tr.unshift([x,y]);if(tr.length>6)tr.length=6;
      let o=binSVG(1,1,1.12,1.12);tr.forEach((p,n)=>{if(!n)return;const f=1-n/tr.length,q=tr[n-1];o+=`<line x1="${q[0].toFixed(1)}" y1="${q[1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="${col}" stroke-width="${(L().bud*.5*f*s).toFixed(1)}" stroke-linecap="round" opacity="${(.4*f).toFixed(2)}"/>`});
      const sp=Math.abs(Math.cos(Math.PI*u));   // stretched along the path when fast, round at the top
      return o+`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(dir*u*400).toFixed(0)}) scale(${(s*(1-.15*sp)).toFixed(3)} ${(s*(1+.2*sp)).toFixed(3)})">${C.budOf(i,L().bud,'xx','O')}</g>`})},WU*1000);
  setTimeout(()=>{starPuff(bx,by-18,col);C.react('shock',700);C.SFX.land();C.shakeIt(4);C.sparks(bx,by-6,col);C.shock(bx,by,.6,1500,i);
    C.addFx(.7,k=>{const v=q12(k*.7);let sx=1,sy=1,dy=0;
      if(v<.08){sx=1.32;sy=.66}else if(v<.25){const u=(v-.08)/.17;sx=1.32-.4*ease(u);sy=.66+.5*ease(u);dy=-22*Math.sin(Math.PI*u)}
      else if(v<.4){const u=(v-.25)/.15;sx=1.12;sy=.86;dy=-22*(1-u)*(1-u)+0}else{const u=(v-.4)/.3,w=Math.cos(Math.PI*u*2.5)*(1-u);sx=1+.08*w;sy=1-.1*w}
      return binSVG(1-ease((k-.75)/.25),0,sx,sy,dy)});
    snap();S.pads.splice(i,1);clampSel();rebuild();renderAll();save();const mv=[];for(let j=i;j<Math.min(8,S.pads.length);j++)mv.push([j,j+1]);AWAY.clear();C.arrivedSet(null);C.slide(mv);C.draw();C.bubble('BYE BYE!')},(WU+FL)*1000)}
// a puff of little stars in the buddy colour
function starPuff(x,y,col){C.addFx(.55,k=>{let o='';for(let j=0;j<7;j++){const a=-Math.PI*(j+.5)/7,r=18+46*eout(k),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+30*k*k,s=(1-k)*(j%2?5:7);
  o+=`<path transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(k*200+j*40).toFixed(0)}) scale(${(s/10).toFixed(3)})" d="M0 -10 L2.6 -3.4 L9.5 -3.1 L4.1 1.3 L5.9 8.1 L0 4.2 L-5.9 8.1 L-4.1 1.3 L-9.5 -3.1 L-2.6 -3.4Z" fill="${j%3?col:'#FFF3DC'}" opacity="${(1-k).toFixed(2)}"/>`}return o})}
// ---------- favourite: hold still ----------
let LOVEN=0,loveT=0;
function loveAgain(i){const [x,y]=L().slots[i],col=COLORS[colOf(i)][0],t=now();LOVEN=t-loveT<4?Math.min(LOVEN+1,8):0;loveT=t;const n=8+LOVEN*4,big=1+LOVEN*.12;
  AWAY.add(i);syncAway();C.SFX.fizz();C.react('love',900);
  C.addFx(.45,k=>{const v=q12(k*.45)/.45,s=1+.25*v,j=3*v;const R=L().bud*.85,cf=2*Math.PI*R;return `<circle cx="${x}" cy="${y}" r="${R.toFixed(1)}" fill="none" stroke="${PK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(cf*v).toFixed(1)} ${cf.toFixed(1)}" transform="rotate(-90 ${x} ${y})" opacity=".9"/><g transform="translate(${(x+Math.sin(v*80)*j).toFixed(1)} ${y}) rotate(${(Math.sin(v*60)*6*v).toFixed(1)}) scale(${s.toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`});
  setTimeout(()=>{C.shakeIt(4+LOVEN*.6);C.SFX.sing();C.tone(880+LOVEN*90,1760+LOVEN*180,.25,.06,'triangle');
    C.addFx(.6,k=>{const e=eout(k);let o=`<circle cx="${x}" cy="${y}" r="${(L().bud*(1.2+1.6*e)*big).toFixed(1)}" fill="${PK}" opacity="${(.22*(1-k)).toFixed(2)}"/>`+C.ring(x,y,30+(80+LOVEN*12)*e,PK,6*(1-k)+1,1-k);
      for(let j=0;j<n;j++){const a=j/n*Math.PI*2+LOVEN*.4,r=(20+(60+LOVEN*10)*e)*(j%2?1:.8);o+=C.heartSVG(x+Math.cos(a)*r,y+Math.sin(a)*r-20*k*k,(.5*(1-k)+.2)*big,a*57,1-k*k)}return o});
    C.addFx(.35,k=>`<g transform="translate(${x} ${y}) scale(${(1.25-.25*ease(k)).toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`);
    setTimeout(()=>C.landSquash(i,()=>{AWAY.delete(i);syncAway()}),350)},450)}
function favourite(i){if(libHas(i)){loveAgain(i);return}
  const [x,y]=L().slots[i],T=L().tile,col=COLORS[colOf(i)][0],arr=S.pads.map((_,j)=>j!==i);C.arrivedSet(arr);C.drawBuddies();C.SFX.fizz();
  // shake, grow, ring
  C.addFx(.5,k=>{const v=q12(k*.5)/.5,s=1+.25*v,j=3*v;const R=L().bud*.85,cf=2*Math.PI*R;return `<circle cx="${x}" cy="${y}" r="${R.toFixed(1)}" fill="none" stroke="${PK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(cf*v).toFixed(1)} ${cf.toFixed(1)}" transform="rotate(-90 ${x} ${y})" opacity=".9"/><circle cx="${x}" cy="${y}" r="${R.toFixed(1)}" fill="none" stroke="${PK}" stroke-width="2" opacity=".25"/><g transform="translate(${(x+Math.sin(v*80)*j).toFixed(1)} ${y}) rotate(${(Math.sin(v*60)*6*v).toFixed(1)}) scale(${s.toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`});
  setTimeout(()=>{C.shakeIt(6);C.SFX.sing();
    C.addFx(.5,k=>{let o=C.ring(x,y,30+80*eout(k),PK,6*(1-k)+1,1-k);for(let j=0;j<10;j++){const a=j/10*Math.PI*2,r=20+60*eout(k);o+=C.heartSVG(x+Math.cos(a)*r,y+Math.sin(a)*r,.5*(1-k)+.2,a*57,1-k)}return o});
    C.addFx(.35,k=>`<g transform="translate(${x} ${y}) scale(${(1.25-.25*ease(k)).toFixed(3)})">${C.budOf(i,L().bud,'big','laugh')}</g>`);
    // the heart's long-hang jump into the tile
    setTimeout(()=>{AWAY.delete(i);syncAway();C.draw();C.SFX.hop();
      const tr=[];C.addFx(1.05,k=>{const CR=.14/1.05;
        if(k<CR){const c=k/CR;return `<g transform="translate(${x} ${y+8*c}) scale(${(1+.25*c).toFixed(3)} ${(1-.3*c).toFixed(3)}) translate(${-x} ${-y})">${C.heartSVG(x,y,1.5,0,1)}</g>`}
        const kk=(k-CR)/(1-CR),u=kk<.5?eout(kk/.5)*.5:.5+Math.pow((kk-.5)/.5,2)*.5,hx=x+(T.x-x)*u,hy=y+(T.y-y)*u-150*Math.sin(Math.PI*Math.min(1,u)),sp=Math.abs(Math.cos(Math.PI*kk));
        tr.push([hx,hy,k]);let o='';tr.forEach((p,n)=>{const age=(k-p[2])/.35;if(age>1)return;o+=`<circle cx="${(p[0]+Math.sin(n*2.1)*6).toFixed(1)}" cy="${(p[1]+Math.cos(n*1.7)*6+18*age).toFixed(1)}" r="${(3.2*(1-age)+.4).toFixed(1)}" fill="${n%2?'#FFFFFF':PKL}" opacity="${(1-age).toFixed(2)}"/>`});
        return o+`<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) scale(${(1-.22*sp).toFixed(3)} ${(1+.3*sp).toFixed(3)}) translate(${(-hx).toFixed(1)} ${(-hy).toFixed(1)})">${C.heartSVG(hx,hy,1.6,Math.sin(kk*9)*10,1)}</g>`});
      setTimeout(()=>{C.SFX.land();C.shakeIt(3);keepSound(i);C.react('love',1400);C.shock(T.x,T.y,.6,1500);setTimeout(()=>C.popBadge(i),250);
        C.addFx(.8,k=>{const v=Math.min(1,q12(k*.8)/.5);let sx=1,sy=1;if(v<.15){sx=1.25;sy=.75}else{const w=Math.cos(Math.PI*(v-.15)/.85*2.5)*(1-(v-.15)/.85);sx=1+.12*w;sy=1-.14*w}
          const fl=Math.max(0,1-k*3.5),sr=(70+40*k)*fl;let o=C.tileSVG(.18+.8*(1-k),1+.3*(1-k),sx,sy,0,0,'')+(fl>0?`<path transform="translate(${T.x} ${T.y}) rotate(${(k*90).toFixed(0)})" d="M0 ${-sr} Q${sr*.12} ${-sr*.12} ${sr} 0 Q${sr*.12} ${sr*.12} 0 ${sr} Q${-sr*.12} ${sr*.12} ${-sr} 0 Q${-sr*.12} ${-sr*.12} 0 ${-sr}Z" fill="#FFFFFF" opacity="${fl.toFixed(2)}"/>`:'')+C.ring(T.x,T.y,30+110*eout(Math.min(1,k*2.2)),PK,14*(1-Math.min(1,k*2.2))+1,1-Math.min(1,k*2.2));
          for(let j=0;j<10;j++){const a=-Math.PI*(j+.5)/10,v0=90+40*(j%3),px=T.x+Math.cos(a)*v0*k*1.3,py=T.y+Math.sin(a)*v0*k*1.6+170*k*k;o+=j%2?C.heartSVG(px,py,.45*(1-k)+.15,a*40,1-k):`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(3.4*(1-k)+.5).toFixed(1)}" fill="${j%4?'#FFFFFF':PKL}" opacity="${(1-k).toFixed(2)}"/>`}return o})},1050)},350)},500)}
})();
