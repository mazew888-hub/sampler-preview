// Echo Pop: the Library on the CRT screen (approved Dec 2026), drawn the iPhone/iPad-friendly way:
// the panel, the list and the buddies are ready-made pictures that only slide, so nothing is redrawn while it moves.
// Tap the heart tile: it squashes, boops and sends out one pink ring that jostles what it passes; when the ring
// strikes the top there's a soft knock and a small shake, and the FAVORITES panel drops down over the top of the
// screen and lands with a thunk, a small bounce and a jingle. Tap a row to hear it; drag to scroll; press and hold
// a buddy to lift it out, drag it to the pink edge and it jumps onto the next free spot (score +1).
// Tap the tile again: the ring kicks the panel straight up (Newton's cradle), it shuts with a rigid shake and a
// quick CRT glitch.
(()=>{
const C=window.CRT;if(!C)return;
const G='filter="url(#glow)"',INK=CRTD.INK,PK='#FF5FA2',PKL='#FF9CC8',PKW='#FFF3F8',HP='M0 9 C-14 -1 -11 -13 0 -6 C11 -13 14 -1 0 9Z',
  BL='#3BA7D3',OR='#E5571F',GOLD='#F6C94A',SILV='#D5DCE6',BRON='#E0915A',SPEED=1500;
const {now,ease,eout,outback,q12}=C;
const Lay=()=>C.L(),EDGE=()=>Lay().edge,Wd=()=>Lay().W,Hd=()=>Lay().H,F=()=>C.FIT();
// ---------- DOM: a ring canvas + a sliding group (panel, list strip) + a top layer for the dragged buddy ----------
const D=document.createElement('div');D.id='crtLibD';D.style.cssText='position:absolute;inset:0;pointer-events:none;display:none';
D.innerHTML=`<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div class="pg" style="position:absolute;inset:0;will-change:transform"><div class="pn" style="position:absolute;inset:0"></div><div class="rb" style="position:absolute;inset:0;overflow:hidden"><div class="st" style="position:absolute;inset:0;will-change:transform"></div></div></div><div class="dr" style="position:absolute;inset:0"></div>`;
C.W.append(D);
const RC=D.querySelector('canvas'),PG=D.querySelector('.pg'),PN=D.querySelector('.pn'),RB=D.querySelector('.rb'),ST=D.querySelector('.st'),DR=D.querySelector('.dr');
const GL=document.createElement('div');GL.style.cssText='position:absolute;inset:0;pointer-events:none;display:none;z-index:2';C.root.insertBefore(GL,C.root.querySelector('.scan'));
// pictures placed in layout units inside a container
const IM={};
function pic(host,id,sp,x,y,o={}){let e=IM[id];if(!e){e=IM[id]=document.createElement('img');e.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none';host.append(e)}
  if(e.parentNode!==host)host.append(e);
  if(!sp){e.style.display='none';return}const f=F().s;if(e._sp!==sp){e._sp=sp;e.src=sp.url;e.style.width=sp.w*f+'px';e.style.height=sp.h*f+'px'}
  const px=o.px||0,py=o.py||0,tr=`translate(${(F().ox+x*f).toFixed(2)}px,${(F().oy+y*f).toFixed(2)}px) translate(${(px*f).toFixed(2)}px,${(py*f).toFixed(2)}px) rotate(${(o.rot||0).toFixed(2)}deg) scale(${(o.sx??o.s??1).toFixed(4)},${(o.sy??o.s??1).toFixed(4)}) translate(${((sp.x-px)*f).toFixed(2)}px,${((sp.y-py)*f).toFixed(2)}px)`;
  if(e._tr!==tr){e._tr=tr;e.style.transform=tr}const op=o.op??1;if(e._op!==op){e._op=op;e.style.opacity=op}if(e.style.display)e.style.display=''}
function hide(id){const e=IM[id];if(e)e.style.display='none'}
// state
const S2={st:'shut',t0:0,tTap:-9,sel:-1,scroll:0,drag:null,press:null};
let raf=0;
const sfx={boop:()=>{C.tone(520,330,.16,.16,'sine');C.tone(1040,700,.08,.05,'triangle')},knock:()=>{C.tone(140,90,.12,.2);C.noise(.06,.05,1500)},
  thunk:()=>{C.tone(110,55,.22,.3);C.noise(.12,.08,900)},jingle:()=>{[1319,1568,2093].forEach((f,j)=>C.tone(f,f,.25,.05,'triangle',.06+j*.06))},
  click:()=>{C.tone(1800,900,.04,.1,'square')},buzz:()=>{C.tone(60,60,.22,.08,'sawtooth');C.noise(.22,.05,6000)},
  lift:()=>C.tone(400,800,.12,.1,'triangle'),edge:()=>{C.tone(240,180,.1,.15)}};
// ---------- the table ----------
function loved(){return LIB.map((L,j)=>({L,j})).sort((a,b)=>((b.L.score||0)-(a.L.score||0))||((b.L.t||0)-(a.L.t||0)))}
const RAINC=['#3BA7D3','#F6B41C','#E5571F','#FF5FA2','#8FD14F','#B48CFF'];
const rankTxt=i=>i<3?['1ST','2ND','3RD'][i]:`${i+1}TH`,rankCol=i=>i<3?[GOLD,SILV,BRON][i]:RAINC[(i-3)%RAINC.length];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let TY=86,Y0=150,STEP=44,TS=1,L0=14,TW=362;
function geo(){const l=Lay();TS=l.ts||1;TW=l.tw||362;L0=l.W/2-TW/2;TY=124*TS;Y0=190*TS;STEP=44*TS}
function faceKeys(L){const b=CRTD.BUD[(L.face||0)%8];return [b[1],b[2]]}
const pxu=()=>F().s*F().dpr;
// the still parts of the panel: body, blush, title, column heads, the pink edge
function panelSprite(){const E=EDGE(),W=Wd(),z=TS,cx=W/2,xR=L0+28*z,xN=L0+116*z,xS=L0+TW-12*z;
  const defs=C.screenGrad('pgrad','')+`<linearGradient id="pblush" gradientUnits="userSpaceOnUse" x1="0" y1="${E}" x2="0" y2="0"><stop offset="0" stop-color="${PK}" stop-opacity=".4"/><stop offset=".35" stop-color="${PK}" stop-opacity=".15"/><stop offset="1" stop-color="${PK}" stop-opacity="0"/></linearGradient>`+
    `<filter id="psh" filterUnits="userSpaceOnUse" x="-80" y="${E-120}" width="${W+160}" height="260"><feGaussianBlur stdDeviation="14"/></filter><filter id="pln" filterUnits="userSpaceOnUse" x="-40" y="${E-40}" width="${W+80}" height="80"><feGaussianBlur stdDeviation="3"/></filter>`;
  let o=`<rect x="-30" y="${E-14}" width="${W+60}" height="46" fill="#000" opacity=".5" filter="url(#psh)"/><rect x="-30" y="${E-10}" width="${W+60}" height="30" fill="${PK}" opacity=".28" filter="url(#psh)"/>`+
    `<rect x="0" y="0" width="${W}" height="${E}" fill="url(#pgrad)"/><rect x="0" y="0" width="${W}" height="${E}" fill="url(#pblush)"/>`+
    // rainbow stripes racing in behind the title (like the Echo Pop logo), the title chunky, slanted and glowing
    [BL,'#F6B41C',OR].map((c,k)=>`<path d="M${cx-170*z} ${TY-30*z+k*11*z} H${cx+150*z} l${-6*z} ${9*z} H${cx-176*z}Z" fill="${c}" opacity=".9"/>`).join('')+
    `<g transform="translate(${cx} ${TY+4*z}) skewX(-10)"><text x="0" y="0" text-anchor="middle" font-family="SP" font-size="${36*z}" letter-spacing="${2*z}" fill="#1E1D20" stroke="#1E1D20" stroke-width="${8*z}" stroke-linejoin="round">FAVORITES</text><text x="0" y="0" text-anchor="middle" font-family="SP" font-size="${36*z}" letter-spacing="${2*z}" fill="${PK}" opacity=".8" ${G}>FAVORITES</text><text x="0" y="0" text-anchor="middle" font-family="SP" font-size="${36*z}" letter-spacing="${2*z}" fill="#FFFFFF">FAVORITES</text></g>`;
  for(const sg of [-1,1])o+=`<g transform="translate(${cx+sg*150*z} ${TY-8*z}) scale(${(1.4*z).toFixed(3)})"><path d="${HP}" fill="#1E1D20" stroke="#1E1D20" stroke-width="5.5" stroke-linejoin="round"/><path d="${HP}" fill="${PK}" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round" ${G}/></g>`;
  {const st=(x,y,r)=>`<path transform="translate(${x} ${y})" d="M0 ${-r} L${r*.3} ${-r*.3} L${r} 0 L${r*.3} ${r*.3} L0 ${r} L${-r*.3} ${r*.3} L${-r} 0 L${-r*.3} ${-r*.3}Z" fill="#F6B41C" ${G}/>`;
   o+=`<text x="${cx}" y="${TY-40*z}" text-anchor="middle" font-family="SP" font-size="${13*z}" letter-spacing="${5*z}" fill="#F6B41C" ${G}>HI-SCORES</text>`+st(cx-66*z,TY-45*z,6*z)+st(cx+66*z,TY-45*z,6*z)}
  o+=[[xR,'middle','RANK'],[xN,'start','NAME'],[xS,'end','SCORE']].map(([x,a,s_])=>`<text x="${x}" y="${TY+40*z}" text-anchor="${a}" font-family="SP" font-size="${15*z}" letter-spacing="${2*z}" fill="${PKL}">${s_}</text>`).join('');
  if(!LIB.length)o+=`<text x="${cx}" y="${Y0+40*z}" text-anchor="middle" font-family="SP" font-size="${16*z}" fill="${INK}" opacity=".8" ${G}>HOLD A BUDDY STILL</text><text x="${cx}" y="${Y0+66*z}" text-anchor="middle" font-family="SP" font-size="${16*z}" fill="${INK}" opacity=".8" ${G}>TO LOVE ITS SOUND</text>`;
  o+=`<rect x="0" y="${E-3.5}" width="${W}" height="3" fill="${BL}" opacity=".55"/><rect x="0" y="${E+.5}" width="${W}" height="3" fill="${OR}" opacity=".45"/><rect x="0" y="${E-2}" width="${W}" height="4" fill="${PK}" opacity=".6" filter="url(#pln)"/><rect x="0" y="${E-1.5}" width="${W}" height="3" fill="#FF8DBF"/>`;
  return C.sprite('libpanel|'+W+'|'+E+'|'+(LIB.length?1:0)+'|'+pxu().toFixed(2),o,-30,0,W+60,E+60,pxu(),defs)}
// the rows' words (ranks, names, scores) as one tall strip; buddies sit on it as separate pictures
function rowSVG(L,i,y){const z=TS,xR=L0+28*z,xN=L0+116*z,xS=L0+TW-12*z;let o='';{const rc=rankCol(i),sel=S2.sel===i,nm=esc((L.name||'').toUpperCase()),fs=z*Math.max(13,Math.min(sel?21:19,(sel?21:19)*13/Math.max(13,nm.length)));
    if(i<3)o+=`<rect x="${L0}" y="${y-20*z}" width="${TW}" height="${40*z}" rx="${11*z}" fill="${rc}" opacity="${[.2,.13,.1][i]}"/><rect x="${L0}" y="${y-20*z}" width="${TW}" height="${40*z}" rx="${11*z}" fill="none" stroke="${rc}" stroke-width="${1.6*z}" opacity=".55"/>`;
    const rs=i===0?20:i<3?18:16;
    o+=`<text x="${xR}" y="${y+7*z}" text-anchor="middle" font-family="SP" font-size="${rs*z}" fill="${rc}" ${G}>${rankTxt(i)}</text><text x="${xN}" y="${y+7*z}" font-family="SP" font-size="${fs.toFixed(1)}" fill="${sel?'#FFFFFF':i<3?'#FFFFFF':INK}" ${G}>${nm}</text><text x="${xS}" y="${y+8*z}" text-anchor="end" font-family="SP" font-size="${(i===0?24:21)*z}" fill="${rc}" ${G}>${String(L.score||0).padStart(3,'0')}</text>`}return o}
function rowsSprite(list,skip){const z=TS;let o='';list.forEach(({L},i)=>{if(L.id!==skip)o+=rowSVG(L,i,Y0+i*STEP)});
  const key='librows|'+list.map(({L})=>L.id+':'+(L.score||0)+':'+L.name).join(',')+'|'+S2.sel+'|'+(skip||'')+'|'+Wd()+'|'+pxu().toFixed(2);
  return C.sprite(key,o,0,Y0-30*z,Wd(),list.length*STEP+60*z,pxu())}
function rowSprite(L,i){const z=TS;return C.sprite('librow1|'+L.id+':'+(L.score||0)+':'+L.name+'|'+i+'|'+S2.sel+'|'+Wd()+'|'+pxu().toFixed(2),rowSVG(L,i,0),0,-30*z,Wd(),60*z,pxu())}
function xSprite(){const z=TS;return C.sprite('libx|'+pxu().toFixed(2)+'|'+z,`<circle r="${11*z}" fill="#1E1D20" stroke="${PK}" stroke-width="${2.6*z}"/><path d="M${-4.5*z} ${-4.5*z} L${4.5*z} ${4.5*z} M${4.5*z} ${-4.5*z} L${-4.5*z} ${4.5*z}" stroke="#FFFFFF" stroke-width="${2.8*z}" stroke-linecap="round"/>`,-15*z,-15*z,30*z,30*z,pxu())}
const xR0=()=>L0+28*TS;
function crownSprite(){const z=TS;return C.sprite('libcrown|'+pxu().toFixed(2)+'|'+z,`<path d="M${-11*z} ${4*z} L${-9*z} ${-6*z} L${-4*z} ${-1*z} L0 ${-9*z} L${4*z} ${-1*z} L${9*z} ${-6*z} L${11*z} ${4*z}Z" fill="${GOLD}" ${G}/>`,-16*z,-14*z,32*z,22*z,pxu())}
function selSprite(){const z=TS;return C.sprite('libsel|'+Wd()+'|'+pxu().toFixed(2),`<rect x="${L0}" y="${-24*z}" width="${TW}" height="${48*z}" rx="${14*z}" fill="none" stroke="${PKW}" stroke-width="2.6" ${G}/>`,L0-30,-40*z,TW+60,80*z,pxu())}
function arrowSprite(){const z=TS;return C.sprite('libarr|'+Wd()+'|'+pxu().toFixed(2),`<path d="M${L0-12*z} ${-8*z} L${L0} 0 L${L0-12*z} ${8*z} Z" fill="${PKW}" ${G}/>`,L0-40*z,-30*z,60*z,60*z,pxu())}
let lastRows=null;
function layoutList(t){const list=loved(),E=EDGE(),f=F(),z=TS;
  // the list area is clipped between the column heads and the pink edge; scrolling only slides the strip
  const top=f.oy+(Y0-30*z)*f.s;let bot=f.oy+(E-10*z)*f.s;let shown=list.length;if(S2.revealT!=null){shown=Math.max(0,Math.floor((t-S2.revealT)/.09)+1);if(shown>(S2._blip||0)&&shown<=list.length){S2._blip=shown;C.SFX.blip((shown-1)%3)}if(shown>=list.length+3)S2.revealT=null;bot=Math.min(bot,top+(30*z+Math.min(shown,list.length)*STEP-S2.scroll)*f.s)}RB.style.clipPath=`inset(${top.toFixed(1)}px 0 ${(f.h-bot).toFixed(1)}px 0)`;RB.style.webkitClipPath=RB.style.clipPath;
  ST.style.transform=`translateY(${(-S2.scroll*f.s).toFixed(2)}px)`;
  const sw=S2.sw;let swI=-1;
  if(sw){swI=list.findIndex(q=>q.L===sw.L);if(swI<0){S2.sw=null}else if(!S2.swDrag){const dt=Math.min(.05,t-(sw.lt||t));sw.x+=(sw.target-sw.x)*Math.min(1,dt*(sw.fly?9:16));
      if(sw.fly&&Math.abs(sw.x)>Wd()+40){S2.sw=null;removeFav(sw.L,swI);return}if(!sw.fly&&sw.target===0&&Math.abs(sw.x)<.6){S2.sw=null;swI=-1}}if(S2.sw)sw.lt=t}
  const rs=list.length?rowsSprite(list,S2.sw?S2.sw.L.id:null):null;if(rs)lastRows=rs;pic(ST,'rows',list.length?lastRows:null,0,0);
  if(S2.sw&&swI>=0){const r1=rowSprite(S2.sw.L,swI);pic(ST,'swr',r1,S2.sw.x,Y0+swI*STEP)}else hide('swr');
  const tq=q12(t);
  for(let i=0;i<Math.max(list.length,S2._n||0);i++){const it=list[i];if(!it){hide('rb'+i);continue}
    const L=it.L,sel=S2.sel===i,lifted=S2.drag&&S2.drag.L===L,[ek,mk]=faceKeys(L);if(lifted||i>=shown){hide('rb'+i);hide('x'+i);continue}
    const swd=i===swI&&S2.sw,cl=swd&&(S2.sw.cling||Math.abs(S2.sw.x)>TW*.3),dxo=swd?S2.sw.x:0;
    const sp=sel||cl?C.budSpriteSp(L.c||0,(sel?46:38)*z,'squeeze','O'):C.budSpriteSp(L.c||0,36*z,ek,mk),ph=i*1.7,sq=sel?0:.04*Math.sin(tq*7+ph);
    let bx=L0+78*z+dxo,by=Y0+i*STEP,rot=cl?9*Math.sin(t*40):sel?0:4*Math.sin(tq*5+ph);
    if(swd){const sw=S2.sw,dt=Math.min(.05,t-(sw.ct||t));sw.ct=t;const goal=sw.cling&&!sw.fly?1:sw.fly?(sw.cp||0):0;sw.cp=(sw.cp||0)+(goal-(sw.cp||0))*Math.min(1,dt*9);
      // as the row slides away, he scrambles back to its trailing end and hangs on, half out of the row
      const trail=sw.x>0?L0+sw.x+2*z:L0+TW+sw.x-2*z,c=sw.cp,ce=c*c*(3-2*c);bx=bx+(trail-bx)*ce;by-=22*z*Math.sin(Math.PI*Math.min(1,c));if(c>.6)rot=(sw.x>0?-14:14)+8*Math.sin(t*36);
      // flicked: he's thrown, tumbling up and off the screen the way the row went
      if(sw.fly){if(sw.fx0==null){sw.fx0=bx;sw.fy0=by;sw.flyT=t}const u=t-sw.flyT,sg=Math.sign(sw.target);bx=sw.fx0+sg*620*u;by=sw.fy0-420*u+900*u*u;rot=sg*900*u}}
    pic(ST,'rb'+i,sp,bx,by,{px:0,py:18*z,rot,sx:1+sq,sy:1-sq})}
  if(list.length&&shown>0){pic(ST,'crown',crownSprite(),xR0(),Y0-19*z,{op:Math.floor(t*2.5)%2===0?1:.25})}else hide('crown');
  S2._n=list.length;
  if(S2.sel>=0){const y=Y0+S2.sel*STEP;pic(ST,'sel',selSprite(),0,y);pic(ST,'arr',arrowSprite(),0,y,{op:Math.floor(t*3)%2===0?1:0})}else{hide('sel');hide('arr')}}
// ---------- the tile, the ring and the jostle ----------
function tileSp(glow){const T=Lay().tile;return C.sprite('libtile|'+glow+'|'+T.s+'|'+pxu().toFixed(2),C.tileSVG(glow,1,1,1,0,0,G),T.x-T.s*1.3,T.y-T.s*1.3,T.s*2.6,T.s*2.6,pxu())}
function tileUnder(){const T=Lay().tile;return C.sprite('libtileU|'+T.s+'|'+pxu().toFixed(2),`<rect x="${T.x-T.s*.62}" y="${T.y-T.s*.62}" width="${T.s*1.24}" height="${T.s*1.24}" rx="${T.s*.36}" fill="#141316"/>`,T.x-T.s,T.y-T.s,T.s*2,T.s*2,pxu())}
function tileFx(t,tap){const T=Lay().tile,v=t-tap;let sx=1,sy=1,glow=0;  // pressed squash, then spring (the tile in the base picture is covered while it acts)
  if(v<.07){const k=ease(v/.07);sx=1+.2*k;sy=1-.24*k}else{const u=v-.07,w=Math.sin(Math.PI*Math.min(1,u/.35)*2.2)*(1-Math.min(1,u/.35));sx=1-.16*w;sy=1+.22*w;glow=Math.exp(-u*4)}
  const bot=T.y+T.s/2,on=v<.9;if(C.tileHide)C.tileHide(on);pic(DR,'t1',on?tileSp(.18):null,0,0,{px:T.x,py:bot,sx,sy});pic(DR,'t2',on?tileSp(.43):null,0,0,{px:T.x,py:bot,sx,sy,op:+glow.toFixed(3)})}
function ringDraw(r,clipBelow){const c=RC.getContext('2d'),f=F();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,RC.width,RC.height);if(r==null||r>950)return;
  const T=Lay().tile,k=Math.min(1,(r-30)/900),al=Math.pow(1-k,1.2);c.setTransform(f.s*f.dpr,0,0,f.s*f.dpr,f.ox*f.dpr,f.oy*f.dpr);c.save();
  if(clipBelow!=null){c.beginPath();c.rect(-50,clipBelow,Wd()+100,Hd());c.clip()}
  for(const [w,col,o] of [[(26*(1-k)+6)*2.2,PK,.12*al],[26*(1-k)+6,PK,.3*al],[5*(1-k)+1.5,PKW,.9*al]]){c.globalAlpha=o;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(T.x,T.y,r,0,7);c.stroke()}c.globalAlpha=1;c.restore()}
function shock(x0,y0,speed,amp,f,tag,dir){const T=Lay();
  T.slots.forEach(([x,y],i)=>{if(i>=S.pads.length)return;const d=Math.hypot(x-x0,y-y0),a=Math.max(.3,amp*(1-d/1300));setTimeout(()=>C.react(i,x<x0?-1:1,a),d/speed*1000)});
  {const d=Math.hypot(T.mic.x-x0,T.mic.y-y0),a=Math.max(.3,amp*(1-d/1300));setTimeout(()=>C.micHop(a),d/speed*1000)}
  setTimeout(()=>C.BASEel.animate([{transform:'translateY(0)'},{transform:`translateY(${(dir==='up'?-5:5)*amp*F().s}px)`},{transform:`translateY(${(dir==='up'?2:-2)*amp*F().s}px)`},{transform:'translateY(0)'}],{duration:300,easing:'ease-out'}),Math.abs(Hd()*.5-y0)/speed*1000)}
function jostleAt(r,f){if(r==null)return;const T=Lay().tile,hit=(id,x,y,fn)=>{if(!f['j'+id]&&Math.hypot(x-T.x,y-T.y)<r){f['j'+id]=1;fn()}};
  Lay().slots.forEach(([x,y],i)=>{if(i<S.pads.length)hit('b'+i,x,y,()=>C.react(i,x<T.x?-1:1))});
  hit('m',Lay().mic.x,Lay().mic.y,()=>{C.M.hop=q12(now());C.loop()});
  hit('base',Wd()/2,Hd()*.45,()=>{C.BASEel.animate([{transform:'translateY(0)'},{transform:`translateY(${-4*F().s}px)`},{transform:`translateY(${2*F().s}px)`},{transform:'translateY(0)'}],{duration:260,easing:'ease-out'})})}
// a quick CRT glitch: colour-split bands tear sideways, a bright roll band, flicker
function glitch(k){if(k==null||k>=1){GL.style.display='none';GL.innerHTML='';return}GL.style.display='';const a=Math.pow(1-k,1.5),h=F().h;let o='';
  for(let j=0;j<6;j++){const y=Math.random()*h,hh=6+Math.random()*22,dx=(Math.random()-.5)*40*a,col=j%2?'255,80,90':'80,150,255';o+=`<div style="position:absolute;left:0;right:0;top:${y.toFixed(0)}px;height:${hh.toFixed(0)}px;background:rgba(${col},${(.28*a).toFixed(2)});transform:translateX(${dx.toFixed(0)}px);mix-blend-mode:screen"></div>`}
  o+=`<div style="position:absolute;left:0;right:0;top:${(-60+(h+60)*k).toFixed(0)}px;height:70px;background:linear-gradient(transparent,rgba(255,255,255,${(.22*a).toFixed(2)}),transparent)"></div><div style="position:absolute;inset:0;background:rgba(255,255,255,${(.12*a*(Math.floor(now()*60)%2?1:.4)).toFixed(3)})"></div>`;
  GL.innerHTML=o}
function sizeRC(){const f=F();RC.width=Math.round(f.w*f.dpr);RC.height=Math.round(f.h*f.dpr)}
// ---------- timeline ----------
function open(){if(S2.st!=='shut')return;geo();sizeRC();S2.st='opening';S2.tTap=now();S2.sel=-1;S2.scroll=0;S2.flags={};S2.revealT=1e9;S2.sw=null;S2.swDrag=false;D.style.display='';setPanelY(-(EDGE()+80));layoutList(now());sfx.click();go()}
function close(){if(S2.st!=='open')return;S2.st='closing';S2.tTap=now();S2.flags={};S2.sel=-1;sfx.click();go()}
function go(){if(!raf)raf=requestAnimationFrame(frame)}
function setPanelY(py){const ps=panelSprite();if(ps)pic(PN,'pn',ps,0,0);PG.style.transform=`translateY(${(py*F().s).toFixed(2)}px)`}
function frame(){raf=0;const t=now(),E=EDGE(),T=Lay().tile,v=t-S2.tTap,rel=.07,f=S2.flags||{};let keep=true;const fdt=Math.min(.034,Math.max(0,t-(S2.lt||t)));S2.lt=t;
  const ringR=v<rel?null:30+SPEED*(v-rel);
  if(S2.st==='opening'){
    const tStrike=rel+(T.y-30)/SPEED,tDrop=tStrike+.06,tLand=tDrop+.35;
    if(v>=rel&&!f.boop){f.boop=1;sfx.boop()}
    tileFx(t,S2.tTap);ringDraw(ringR);jostleAt(ringR,f);
    if(v>=tStrike&&!f.knock){f.knock=1;sfx.knock();C.shakeIt(3.5)}
    // the drop runs on its own clock that never jumps more than a frame (so a busy phone frame can't skip the fall)
    let py=-(E+80);if(v>=tDrop){f.dk=(f.dk==null?0:f.dk+fdt);const vd=tDrop+f.dk;if(vd<tLand){const u=(vd-tDrop)/(tLand-tDrop);py=-(E+80)*(1-u*u)}else{const w=vd-tLand;py=12*Math.exp(-w*9)*Math.sin(w*26)}
      if(vd>=tLand&&!f.land){f.land=1;S2.revealT=now()+.05;S2._blip=0;sfx.thunk();sfx.jingle();C.react&&C.react('wow',900);C.shakeIt(2.2);shock(Wd()/2,E,1800,.75,f,'land')}}
    setPanelY(py);layoutList(t);
    if(f.dk!=null&&tDrop+f.dk>tLand+.6&&(ringR==null||ringR>1000)){S2.st='open';ringDraw(null);setPanelY(0);tileFx(t,-9)}}
  else if(S2.st==='open'){layoutList(t);dragFrame(t)}
  else if(S2.st==='closing'){
    const tLift=rel+(T.y-E-10)/SPEED,tShut=tLift+.26;
    if(v>=rel&&!f.boop){f.boop=1;sfx.boop()}
    tileFx(t,S2.tTap);ringDraw(ringR,v<tLift?null:E+2);jostleAt(ringR,f);   // the ring only shows below the edge once it has hit it
    if(v<tShut){const py=v<tLift?0:-(E+80)*(1-Math.pow(1-(v-tLift)/(tShut-tLift),1.25));setPanelY(py);layoutList(t);
      if(v>=tLift&&!f.lift){f.lift=1;sfx.edge()}
      const k=(v-tLift)/.22;if(v>=tLift&&k<1){const c=RC.getContext('2d'),fi=F();c.setTransform(fi.s*fi.dpr,0,0,fi.s*fi.dpr,fi.ox*fi.dpr,fi.oy*fi.dpr);c.globalAlpha=.8*(1-k);const g=c.createLinearGradient(0,E+py-12,0,E+py+12);g.addColorStop(0,'rgba(255,95,162,0)');g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,95,162,0)');c.fillStyle=g;c.fillRect(-20,E+py-12,Wd()+40,24);c.globalAlpha=1}}
    else{if(!f.shut){f.shut=1;sfx.thunk();C.react&&C.react('dizzy',1100);setPanelY(-(E+80));shock(Wd()/2,0,1500,1,f,'shut')}
      const w=v-tShut,k=w/.22;
      // rigid bounce + shake: the whole picture moves as one solid piece (no squash), plus the CRT glitch on the hit
      const a=7*Math.max(0,1-w/.3),b=-7*Math.sin(w*24)*Math.exp(-w*6.5),s=F().s,jx=k<1?(Math.random()-.5)*10*(1-k):0;
      C.W.style.transform=w<1?`translate(${(((Math.random()-.5)*2*a+jx)*s).toFixed(1)}px,${(((Math.random()-.5)*1.4*a+b)*s).toFixed(1)}px)`:'';
      if(w>1){shutNow();keep=false}}}
  else keep=false;
  if(keep)raf=requestAnimationFrame(frame)}
// ---------- drag a sound out ----------
function freeSlot(){return S.pads.length<MAXPADS?S.pads.length:-1}
let spotFx=null;
function dragFrame(t){const d=S2.drag;if(!d){if(spotFx){spotFx.dur=1e-4;spotFx=null}hide('drag');return}const col=COLORS[(d.L.c||0)%8][0],[ek,mk]=faceKeys(d.L),z=TS;
  if(d.slot>=0&&!spotFx&&d.ph!=='land'){const [sx,sy]=Lay().slots[d.slot],bh=Lay().bud/2,t0=d.t0;   // the free spot glows while you drag
    spotFx=C.addFx(99,(k,tt)=>{const a=Math.min(1,(tt-t0)/.15)*(.75+.25*Math.sin(tt*12));return `<rect x="${sx-bh}" y="${sy-bh}" width="${2*bh}" height="${2*bh}" rx="15" fill="${col}" opacity="${(.15*a).toFixed(2)}"/><rect x="${sx-bh}" y="${sy-bh}" width="${2*bh}" height="${2*bh}" rx="15" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="6 6" opacity="${(.9*a).toFixed(2)}"/>`})}
  const E=EDGE(),s0=1.45,base=36*z,sp=(e,m)=>C.budSpriteSp(d.L.c||0,base,e,m);
  if(d.ph==='lift'){const k=outback(Math.min(1,(t-d.t0)/.15));pic(DR,'drag',sp('big','laugh'),d.rx,d.ry-8*k-S2.scroll,{s:1+.45*k});if(t-d.t0>.15)d.ph='hold'}
  else if(d.ph==='hold'){const vx=d.x-(d.px??d.x);d.px=d.x;pic(DR,'drag',sp('big','laugh'),d.x-10-vx*.4,d.y-22,{rot:Math.max(-16,Math.min(16,vx*.9)),s:s0})}
  else if(d.ph==='hit'){const u=(t-d.tHit)/.14,k=Math.sin(Math.PI*Math.min(1,u)*.5);
    const c=RC.getContext('2d'),f=F();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,RC.width,RC.height);c.setTransform(f.s*f.dpr,0,0,f.s*f.dpr,f.ox*f.dpr,f.oy*f.dpr);
    if(u<1){c.save();c.translate(d.hx,E);c.scale(1,.25);const g=c.createRadialGradient(0,0,0,0,0,50+40*u);g.addColorStop(0,`rgba(255,95,162,${(.55*(1-u)).toFixed(2)})`);g.addColorStop(1,'rgba(255,95,162,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,50+40*u,0,7);c.fill();c.restore()}
    pic(DR,'drag',sp('squeeze','O'),d.hx,E-18*s0*(1-.38*k)*z,{sx:s0*(1+.35*k),sy:s0*(1-.38*k)});
    if(u>=1){d.ph='fly';d.tFly=t;C.SFX.hop();ringDraw(null)}}
  else if(d.ph==='fly'){const u=Math.min(1,(t-d.tFly)/.54),[sx,sy]=Lay().slots[d.slot],x0=d.hx,y0=E-26*s0*z,x=x0+(sx-x0)*u,y=y0+(sy-y0)*u-190*Math.sin(Math.PI*u),s=(s0+(Lay().bud/base-s0)*u),st=u<.5?1+.35*(1-u)**2:1+.25*(u-.5)*2;
    pic(DR,'drag',sp('stars','laugh'),x,y,{rot:-14+28*u,sx:s/Math.sqrt(st),sy:s*st});
    if(u>=1){d.ph='land';hide('drag');land(d)}}
  else if(d.ph==='back'){const u=Math.min(1,(t-d.tB)/.3),ry=d.ry-S2.scroll,x=d.x+(d.rx-d.x)*eout(u),y=d.y+(ry-d.y)*eout(u),s=s0+(1-s0)*u;
    pic(DR,'drag',sp(ek,mk),x,y,{s});if(u>=1){S2.drag=null;hide('drag')}}}
function land(d){const i=d.slot,L=d.L;S2.drag=null;if(spotFx){spotFx.dur=1e-4;spotFx=null}
  libUse(L,i);L.score=(L.score||0)+1;libSave();
  C.SFX.land();C.sparks(...Lay().slots[i].map((v,j)=>j?v+20:v),COLORS[(L.c||0)%8][0]);C.shock(...Lay().slots[i],.5,1500,i);C.arrivedSet(S.pads.map((_,j)=>j!==i));C.draw();C.landSquash(i,()=>{C.arrivedSet(null);C.draw()})}
// ---------- input while open ----------
let P=null;
function down(p,e){const T=Lay().tile,E=EDGE();
  if(S2.st!=='open')return;
  if(Math.abs(p.x-T.x)<T.s*.65&&Math.abs(p.y-T.y)<T.s*.65){close();return}
  if(p.y>E)return;
  const list=loved(),i=Math.floor((p.y+S2.scroll-Y0+STEP/2)/STEP);
  P={x0:p.x,y0:p.y,s0:S2.scroll,i:(i>=0&&i<list.length&&p.y>Y0-STEP/2)?i:-1,t0:now(),mode:'?',hist:[]};
  if(P.i>=0){rowsSprite(list,list[P.i].L.id);rowSprite(list[P.i].L,P.i)}   // get the swipe pictures ready
  if(P.i>=0)P.hold=setTimeout(()=>{if(P&&P.mode==='?')lift()},220)}
function lift(){const list=loved(),it=list[P.i];if(!it)return;P.mode='drag';S2.sel=-1;
  S2.drag={L:it.L,ph:'lift',t0:now(),rx:L0+78*TS,ry:Y0+P.i*STEP,x:P.x0,y:P.y0,slot:freeSlot()};sfx.lift();go()}
C.root.addEventListener('pointermove',e=>{if(!P)return;const p=C.pt(e);
  P.hist.push([performance.now()/1000,p.x]);if(P.hist.length>8)P.hist.shift();
  if(P.mode==='?'&&P.i>=0&&Math.abs(p.x-P.x0)>10&&Math.abs(p.x-P.x0)>Math.abs(p.y-P.y0)){P.mode='swipe';clearTimeout(P.hold);const L=loved()[P.i].L;
    if(!S2.sw||S2.sw.L!==L)S2.sw={L,x:0,target:0,cling:false};S2.sw.base=S2.sw.x;S2.sw.fly=false;S2.swDrag=true;S2.sel=-1}
  if(P.mode==='swipe'&&S2.sw){const C_=TW*.5,raw=S2.sw.base+(p.x-P.x0),a=Math.abs(raw);S2.sw.x=a<=C_||S2.sw.cling?raw:Math.sign(raw)*(C_+(a-C_)*.45);go();return}
  if(P.mode==='?'&&Math.abs(p.y-P.y0)>8){P.mode='scroll';clearTimeout(P.hold)}
  if(P.mode==='scroll'){const n=loved().length,max=Math.max(0,(n-1)*STEP-(EDGE()-Y0-40));S2.scroll=Math.max(0,Math.min(max,P.s0-(p.y-P.y0)));go()}
  if(P.mode==='drag'&&S2.drag){const d=S2.drag;d.x=p.x;d.y=p.y;
    if((d.ph==='hold'||d.ph==='lift')&&p.y>EDGE()-14){
      if(d.slot<0){d.ph='back';d.tB=now();C.bubble('8 IS THE MOST!');P=null;return}
      d.ph='hit';d.tHit=now();d.hx=Math.max(40,Math.min(Wd()-40,p.x));sfx.edge();P=null}
    go()}},{capture:true});
const up=e=>{if(!P)return;clearTimeout(P.hold);const p=P;P=null;
  if(p.mode==='swipe'&&S2.sw){const sw=S2.sw,C_=TW*.5,x=sw.x,sg=Math.sign(x)||1,h=p.hist,tn=performance.now()/1000;let vx=0;for(let k=h.length-1;k>=0;k--)if(tn-h[k][0]>=.04){vx=(h[h.length-1][1]-h[k][1])/Math.max(.016,tn-h[k][0]);break}
    S2.swDrag=false;sw.lt=now();const was=sw.cling,out=Math.sign(vx)===sg;
    if(Math.abs(x)>C_*1.2||(was&&out&&Math.abs(vx)>500&&Math.abs(x)>C_*.8)||(!was&&out&&Math.abs(vx)>1400)){sw.fly=true;sw.target=sg*(Wd()+80);rowsSprite(loved().filter(q=>q.L!==sw.L),null);C.tone(500,1400,.22,.1,'triangle');C.noise(.18,.06,3000)}   // flicked off
    else if(Math.abs(x)>C_*.5){sw.cling=true;sw.target=sg*C_;C.tone(880,660,.12,.08,'square');C.tone(660,880,.12,.06,'square',.12)}     // clings on at the edge, nervous
    else{if(was){C.SFX.blip(2);C.SFX.sing()}sw.cling=false;sw.target=0}                                                                            // pulled back: saved
    go();return}
  if(p.mode==='?'&&p.i>=0){const it=loved()[p.i];if(it){S2.sel=p.i;libHear(it.L);go()}}
  if(p.mode==='drag'&&S2.drag&&(S2.drag.ph==='hold'||S2.drag.ph==='lift')){const d=S2.drag;
    d.ph='back';d.tB=now()}};
function removeFav(L,j){const k=LIB.indexOf(L);if(k<0)return;LIB.splice(k,1);libSave();
  C.shakeIt(2);hide('rb'+j);hide('swr');
  if(!LIB.length)setPanelY(0);go()}
C.root.addEventListener('pointerup',up);C.root.addEventListener('pointercancel',up);
function shutNow(){S2.st='shut';S2.drag=null;D.style.display='none';glitch(null);C.W.style.transform='';ringDraw(null);for(const k in IM)hide(k)}
window.CRTLIB={relayout:()=>{shutNow();for(const k in IM){IM[k].remove();delete IM[k]}},open,close,isOpen:()=>S2.st!=='shut',busy:()=>S2.st==='opening'||S2.st==='closing',down,S:S2};
// get the pictures ready ahead of time so the first open isn't waiting on them
setInterval(()=>{if(S2.st==='shut'&&!C.root.classList.contains('hide')&&C.M.mode==='rest'){geo();panelSprite();const l=loved();if(l.length)rowsSprite(l);selSprite();arrowSprite();tileSp(.18);tileSp(.43);tileUnder()}},1500);
// leaving Record shuts it quietly
const sh=window.show;if(typeof sh==='function')window.show=function(){const r=sh.apply(this,arguments);if(cur!=='record'&&S2.st!=='shut')shutNow();return r};
})();
