// Echo Pop: the CRT Record screen (approved design, Dec 2026).
// Record is glowing light on the tube screen: the mic, the rainbow track the recording sits on, the chopped sounds,
// buddies on the shelf, the heart tile (Library) and the bottom row. It reads the app's own state (S, bufs, LIB)
// and drives the app's own recording, chopping and playback. Characters act "on 2s" (12 fps); anything a finger
// moves directly follows every frame.
(()=>{
const D=window.CRTD;if(!D)return;
// the approved expression library (15 Dec): the four old faces now point at their new versions
if(window.CRTFACES){CRTFACES.tapme=CRTFACES.tapme.replace(/<path transform="translate\(44 -50\)"[^>]*\/>/,'');Object.assign(D.MICF,CRTFACES);D.MICF.happy=CRTFACES.rest;D.MICF.listen=CRTFACES.listen1;D.MICF.sing=CRTFACES.singing;D.MICF.cheer=CRTFACES.yay}
const NS='http://www.w3.org/2000/svg',G='filter="url(#glow)"',INK=D.INK,PK='#FF5FA2',PKL='#FF9CC8',PKW='#FFF3F8',HP='M0 9 C-14 -1 -11 -13 0 -6 C11 -13 14 -1 0 9Z';
const BL='#3BA7D3',YE='#F6B41C',OR='#E5571F',REC_MAX=15;
let L=D.phone;
const POOF={buds:{},circ:[]};
let GOTTAKE=false;   /* 19 Dec: true once a recording finishes this session: CHANNELS shows from then on, whatever screen state */
let FRESHOPEN=true;   /* 19 Dec (user): EVERY open is clear - no old buddies or rainbow on any path - until the first new recording */   // 18 Dec (A, decided earlier): opening the app never shows last session's take; first recording draws the rainbow fresh   // 17 Dec draft: old take poofs away piece by piece
const now=()=>performance.now()/1000;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},eout=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**3},
  outback=(x,o=1.8)=>{x=Math.max(0,Math.min(1,x));const c=o+1;return 1+c*(x-1)**3+o*(x-1)**2},q12=t=>Math.floor(t*12)/12;
// ---------- path ----------
let CUM=[];
function prep(){CUM=[0];for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i];CUM.push(CUM[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}}
function idx(v){let lo=0,hi=CUM.length-1;while(lo<hi){const m=(lo+hi)>>1;if(CUM[m]<v)lo=m+1;else hi=m}return lo}
function at(v){return L.pts[idx(Math.max(0,Math.min(CUM[CUM.length-1],v)))]}
function Lnear(x,y){let b=0,bd=1e9;L.pts.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;b=i}});return CUM[b]}
function lane(i0,i1,d){const P=L.pts,o=[];for(let i=i0;i<=i1;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;o.push((P[i][0]+dy/n*d).toFixed(1)+' '+(P[i][1]-dx/n*d).toFixed(1))}return 'M'+o.join(' L')}
function bundle(i0,i1,cols=[BL,YE,OR],w=L.lane[0],gap=L.lane[1],op=1){if(i1-i0<1)return '';return cols.map((c,k)=>`<path d="${lane(i0,i1,(1-k)*(w+gap))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" opacity="${op}"/>`).join('')}
/* 17 Dec: the rainbow moved at a different speed on each row and through the elbow, switching speed in a single frame at each
   corner ("jostles at the elbows"). Same path and same bar positions, but around each corner the speed now ramps smoothly from
   one to the next (position stays exactly on the old line outside the short ramp, so the bars still line up). */
let LOFT=null,LOFK=null;
function Lof(f){if(L.rows.length===1)return LofLin(f);
  if(LOFK!==L){LOFK=L;const N=480,W=Math.round(N*.06),a=[];for(let i=0;i<=N;i++)a.push(LofLin(i/N));   // speed spread over ~1 s either side of each corner
    const box=q=>q.map((_,i)=>{let t=0,n=0;for(let k=-W;k<=W;k++){const j=Math.max(0,Math.min(N,i+k));t+=q[j];n++}return t/n});
    const sm=box(box(a));for(let i=0;i<=N;i++){const e=Math.min(1,i/(2*W),(N-i)/(2*W));sm[i]=a[i]+(sm[i]-a[i])*Math.min(1,e*1.0)}   // ends stay exactly where they were
    for(let i=1;i<=N;i++)if(sm[i]<sm[i-1])sm[i]=sm[i-1];LOFT=sm}
  const x=Math.max(0,Math.min(1,f))*(LOFT.length-1),i=Math.floor(x),k=x-i;return LOFT[i]+((LOFT[Math.min(LOFT.length-1,i+1)])-LOFT[i])*k}
function LofLin(f){const r0=L.rows[0],r1=L.rows[L.rows.length-1];  // recording fraction -> distance along the rainbow (straight pieces)
  if(L.rows.length===1)return L.LA+f*(L.LB-L.LA);
  if(f<=r0.f1)return L.LA+(f/r0.f1)*(L.LE1-L.LA);
  if(f<=r1.f0)return L.LE1+(f-r0.f1)/(r1.f0-r0.f1)*(L.LE2-L.LE1);
  return L.LE2+(f-r1.f0)/(1-r1.f0)*(L.LB-L.LE2)}
// ---------- the recording on the rows ----------
let ENV=null,envFor=null;
function env(){if(!S.take)return null;if(envFor===S.take)return ENV;const d=S.take.data,n=660,k=Math.max(1,Math.floor(d.length/n)),e=[];
  for(let i=0;i<n;i++){let s=0;for(let j=i*k;j<Math.min(d.length,(i+1)*k);j++)s+=d[j]*d[j];e.push(Math.sqrt(s/k))}
  const so=[...e].sort((a,b)=>a-b),m=so[Math.floor(n*.9)]||1;ENV=e.map(v=>Math.min(1,v/m));envFor=S.take;return ENV}
const dur=()=>S.take?S.take.data.length/S.take.rate:1;
function partAt(f){const T=f*dur();return S.pads.findIndex(p=>!p.lib&&T>=p.s&&T<=p.e)}
function barsFrom(E,fmax,pick){let on='',off='';
  for(const r of L.rows){const n=Math.abs(r.x1-r.x0);for(let k=0;k<n;k+=3){const f=r.f0+k/n*(r.f1-r.f0);if(f>fmax)break;const x=r.x0+Math.sign(r.x1-r.x0)*k,v=E(f),h=Math.max(2,v*80*L.k);
    const s=`M${x.toFixed(1)} ${(r.y-h/2).toFixed(1)}v${h.toFixed(1)}`;if(pick(f))on+=s;else off+=s}}
  return `<path d="${on}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><path d="${off}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".28"/>`}
function pieceBars(pc){const E=env();if(!E)return '';const r=pc.r,n=Math.abs(r.x1-r.x0);let on='';
  for(let k=0;k<n;k+=3){const f=r.f0+k/n*(r.f1-r.f0);if(f>1)break;if(partAt(f)!==pc.i)continue;const x=r.x0+Math.sign(r.x1-r.x0)*k,v=E[Math.min(E.length-1,Math.floor(f*E.length))],h=Math.max(2,v*80*L.k);on+=`M${x.toFixed(1)} ${(r.y-h/2).toFixed(1)}v${h.toFixed(1)}`}
  return on?`<path d="${on}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`:''}
function bars(){const E=env();if(!E)return '';return barsFrom(f=>E[Math.min(E.length-1,Math.floor(f*E.length))],1,f=>partAt(f)>=0)}
function segsOf(i){const p=S.pads[i],fa=p.s/dur(),fb=Math.min(1,p.e/dur()),out=[];
  for(const r of L.rows){const a=Math.max(fa,r.f0),b=Math.min(fb,r.f1);if(b<=a)continue;
    out.push({i,r,cy:r.y,xa:r.x0+(a-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),xb:r.x0+(b-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),starts:a===fa,ends:b===fb})}
  return out}
function light(c,a){const n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,m=v=>Math.round(v+(255-v)*a);return `rgb(${m(r)},${m(g)},${m(b)})`}
let lit={};  // part i lit while it sings
let PIECES=[];
function parts(){let cov='',wash='',hand='';PIECES=[];
  S.pads.forEach((p,i)=>{if(p.lib||!S.take)return;const col=COLORS[colOf(i)][0],k=0;
    for(const g of segsOf(i)){const Lx=Math.min(g.xa,g.xb),Rx=Math.max(g.xa,g.xb),w=Rx-Lx,cy=g.cy;if(w<3)continue;const e=Math.min(.45,12/w),u=`${i}_${g.r.y}`;
      cov+=`<defs><linearGradient id="cv${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#141316" stop-opacity="0"/><stop offset="${e.toFixed(3)}" stop-color="#141316"/><stop offset="${(1-e).toFixed(3)}" stop-color="#141316"/><stop offset="1" stop-color="#141316" stop-opacity="0"/></linearGradient></defs><rect x="${Lx.toFixed(1)}" y="${cy-34*L.k}" width="${w.toFixed(1)}" height="${68*L.k}" fill="url(#cv${u})"/>`;
      wash+=`<defs><linearGradient id="wh${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}" stop-opacity="${Math.min(1,.75+.25*k).toFixed(2)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect x="${Lx.toFixed(1)}" y="${(cy-(58+8*k)*L.k).toFixed(1)}" width="${w.toFixed(1)}" height="${((116+16*k)*L.k).toFixed(1)}" fill="url(#wh${u})"/>`;
      const c0=cov.length,w0=wash.length,h0=hand.length;
      for(const [x,side,real] of [[Lx,-1,Lx===g.xa?g.starts:g.ends],[Rx,1,Rx===g.xb?g.ends:g.starts]])if(real)hand+=handle(x,cy,side,col,`${u}_${side}`);
      {const m=34*L.k;PIECES.push({i,r:g.r,Lx,pw:w,cy,e,col,hands:[[Lx,-1,Lx===g.xa?g.starts:g.ends],[Rx,1,Rx===g.xb?g.ends:g.starts]].filter(z=>z[2]).map(z=>[z[0],z[1]]),under:cov.slice(cov.lastIndexOf('<defs><linearGradient id="cv'))+wash.slice(wash.lastIndexOf('<defs><linearGradient id="wh')),hand:hand.slice(h0),x:Lx-m,y:cy-80*L.k,w:w+2*m,h:160*L.k})}}});
  return [cov,wash,hand]}
function litSVG(){let o='';for(const i in lit){if(!lit[i]||!S.pads[i]||S.pads[i].lib)continue;const col=COLORS[colOf(+i)][0];
  for(const g of segsOf(+i)){const Lx=Math.min(g.xa,g.xb),w=Math.abs(g.xb-g.xa);if(w<3)continue;const u='lt'+i+'_'+g.r.y;
    o+=`<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect x="${Lx.toFixed(1)}" y="${(g.cy-66*L.k).toFixed(1)}" width="${w.toFixed(1)}" height="${(132*L.k).toFixed(1)}" fill="url(#${u})"/>`}}return o}
function handle(x,cy,side,col,u){const lc=light(col,.35),h=54*L.k,w=3.5*Math.sqrt(L.k);
  return `<defs><linearGradient id="hd${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lc}" stop-opacity="0"/><stop offset=".24" stop-color="${lc}"/><stop offset=".43" stop-color="#FFFFFF"/><stop offset=".57" stop-color="#FFFFFF"/><stop offset=".76" stop-color="${lc}"/><stop offset="1" stop-color="${lc}" stop-opacity="0"/></linearGradient></defs>`+
    `<rect x="${(x-w/2).toFixed(1)}" y="${cy-h}" width="${w}" height="${2*h}" rx="${w/2}" fill="url(#hd${u})" ${G}/>`+
    `<g style="mix-blend-mode:screen" opacity=".65"><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy-10.5}" rx="7.5" ry="3" fill="url(#ca0)"/><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy}" rx="7.5" ry="3" fill="url(#ca1)"/><ellipse cx="${(x+side*3).toFixed(1)}" cy="${cy+10.5}" rx="7.5" ry="3" fill="url(#ca2)"/><ellipse cx="${x.toFixed(1)}" cy="${cy}" rx="6" ry="10" fill="url(#core)"/></g>`}
// ---------- characters ----------
function budFace(ci,size,ek,mk){const b=D.BUD[ci%8],col=COLORS[ci%8][0],face=D.EY[ek||b[1]]+D.MO[mk||b[2]],sil='<rect x="-80" y="-80" width="160" height="160" rx="44"/>';
  return `<svg x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" viewBox="-100 -100 200 200" overflow="visible"><g fill="#1E1D20" stroke="${col}" stroke-width="13">${sil}</g><g fill="${col}" fill-opacity=".32">${sil}</g><g transform="translate(0 -6) scale(1.12)">${face}</g></svg>`}

function screenGrad(id,inv){const W=L.W,H=L.H,k=Math.SQRT2,cx=W/2,cy=.5*H,rx=k*W/2,ry=k*.5*H;
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rx.toFixed(2)}" gradientTransform="${inv} translate(${cx} ${cy}) scale(1 ${(ry/rx).toFixed(5)}) translate(${-cx} ${-cy})"><stop offset="0" stop-color="#2E2D31"/><stop offset=".55" stop-color="#232226"/><stop offset="1" stop-color="#151417"/></radialGradient>`}
// ---------- sound bits ----------
function tone(f0,f1,d,vol=.15,type='sine',t0=0){const a=ac();if(!a||!master)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function noise(d,vol=.1,lp=2000,t0=0){const a=ac();if(!a||!master)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n)**2;
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;s.buffer=b;s.connect(f);f.connect(g);g.connect(master);s.start(a.currentTime+t0)}
// PIANO (20:31 + 20:39, option A approved): the rainbow is a keyboard. Same recipe as the sample the user picked.
const MIDI=m=>440*Math.pow(2,(m-69)/12);
function piano(f,t0,vel=1,dur=2.2){const a=ac();if(!a||!master)return;const t=a.currentTime+Math.max(0,t0),out=a.createGain();out.gain.value=.11*vel;out.connect(master);
  for(let h=1;h<=8;h++){const fh=f*h*Math.sqrt(1+.0004*h*h);if(fh>a.sampleRate/2.2)break;const o=a.createOscillator(),g=a.createGain(),k=(1.6+1.1*h)*(.7+f/900);
    o.frequency.value=fh;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1/Math.pow(h,1.15),t+.004);g.gain.setTargetAtTime(0,t+.004,1/k);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur)}
  const n=Math.floor(a.sampleRate*.05),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.exp(-i/a.sampleRate*90)*.08;const s_=a.createBufferSource();s_.buffer=b;s_.connect(out);s_.start(t)}
const PIANO={RUN:[55,57,59,62,64,67,69,71,74,76,79,81,83,86],CHORD:[43,55,62,67,71,74,81],
  run(start,end){const n=this.RUN.length;this.RUN.forEach((m,j)=>{const k=j/(n-1),tt=start+(end-start)*(1-Math.pow(1-k,2.2));piano(MIDI(m),tt,.25+.55*Math.pow(k,1.5),1.2)})},
  chord(){this.CHORD.forEach((m,j)=>piano(MIDI(m),j*.006,m<60?1.15:1,2.6))},
  ding(){piano(MIDI(91),0,.75,2);piano(MIDI(98),.004,.4,1.6);const a=ac();if(!a||!master)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.value=MIDI(103);g.gain.setValueAtTime(.02,t);g.gain.setTargetAtTime(0,t,.2);o.connect(g);g.connect(master);o.start(t);o.stop(t+1.4)}};
const SFX={tap:()=>tone(900,700,.05,.12),blip:k=>{const f=[392,440,493.88][k]||523.25;tone(f,f*1.01,.2,.13,'triangle')},go:()=>{[523.25,659.25,783.99,1046.5].forEach((f,j)=>tone(f,f,.6,.07,'triangle',j*.02))},sing:()=>{[784,988,1175,1568].forEach((f,j)=>tone(f,f,.4,.06,'triangle',j*.035))},
  hop:()=>tone(300,900,.18,.12),land:()=>{tone(160,80,.18,.25);noise(.12,.05,3000)},pop:()=>tone(523,1046,.09,.12,'triangle'),crackle:()=>noise(.25,.08,5000),fizz:()=>noise(.3,.09,7000)};
// ---------- sprites: glows baked once into pictures, so nothing has to blur while it moves (iPhone/iPad Safari) ----------
const SPR={},sprWait={},sprState={};
let pxu=2;  // device pixels per layout unit
function sprite(key,inner,x,y,w,h,res,defs=''){const c=SPR[key];if(c){sprState[key]='loaded';return c}if(sprWait[key]){sprState[key]='pending';return null}sprWait[key]=1;sprState[key]='pending';
  const font=inner.indexOf('<text')>=0;if(font&&!FONTCSS){delete sprWait[key];sprState[key]='font-blocked';return null}if(font)inner=textToPaths(inner);
  const pw=Math.max(2,Math.round(w*res)),ph=Math.max(2,Math.round(h*res)),
    s=`<svg xmlns="${NS}" width="${pw}" height="${ph}" viewBox="${x} ${y} ${w} ${h}"><defs>${D.DEFS}${defs}</defs>${inner}</svg>`,img=new Image();
  img.onload=()=>{const cv=document.createElement('canvas');cv.width=pw;cv.height=ph;cv.getContext('2d').drawImage(img,0,0,pw,ph);
    // SPEED (21:41): each picture is encoded once here (a small hitch), so the face warm-up below only runs in quiet moments
    const done=url=>{SPR[key]={cv,url,x,y,w,h,res};delete sprWait[key];sprState[key]='loaded';spriteReady()};
    let url='';if(!/^(st|rb|pa|pb|mfc|mfg|mbc|mbg|mhc|mdc|mhg|mdg)\|/.test(key))try{url=cv.toDataURL('image/png')}catch(e){}PERF.built=(PERF.built||0)+1;done(url)};
  img.onerror=()=>{delete sprWait[key];sprState[key]='error'};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);return null}
let readyT=0;function spriteReady(){clearTimeout(readyT);readyT=setTimeout(()=>{drawBuddies();micLast='';BASE.dirty=true;loop()},16)}
// place a picture: anchor (x,y) in layout units; it turns/squashes about (px,py) relative to the anchor
const IMG={};
function img(id,sp){let e=IMG[id];if(!e){e=IMG[id]=document.createElement('img');e.decoding='sync';if(/^(pu|lt)/.test(id))e.style.mixBlendMode='screen';SL.append(e)}if(sp&&e._sp!==sp){e._sp=sp;e.src=sp.url;e.style.width=(sp.w*FIT.s)+'px';e.style.height=(sp.h*FIT.s)+'px'}return e}
function imgAt(id,sp,x,y,o={}){const e=img(id,sp);if(!sp){e.style.display='none';return e}const f=FIT.s,px=o.px||0,py=o.py||0,
  tr=`translate(${(FIT.ox+x*f).toFixed(2)}px,${(FIT.oy+y*f).toFixed(2)}px) translate(${(px*f).toFixed(2)}px,${(py*f).toFixed(2)}px) rotate(${(o.rot||0).toFixed(2)}deg) scale(${(o.sx??o.s??1).toFixed(4)},${(o.sy??o.s??1).toFixed(4)}) translate(${((sp.x-px)*f).toFixed(2)}px,${((sp.y-py)*f).toFixed(2)}px)`;
  if(e._tr!==tr){e._tr=tr;e.style.transform=tr}const op=o.op??1;if(e._op!==op){e._op=op;e.style.opacity=op}if(e.style.display)e.style.display='';return e}
function imgHide(id){const e=IMG[id];if(e&&e.style.display!=='none')e.style.display='none'}
function imgClearAll(){for(const k in IMG){IMG[k].remove();delete IMG[k]}}
const sprImg=(sp,extra='')=>`<image href="${sp.url}" x="${sp.x}" y="${sp.y}" width="${sp.w}" height="${sp.h}" ${extra}/>`;
// a buddy as a picture (glow baked in); falls back to plain lines until the picture is ready
// buddies on the same tube as the mic (vector arcade monitor): crisp lines, red fringe right, soft blue fringe left,
// bloom smeared sideways in their own colour - not a round neon halo
const BUDTUBE=`<filter id="bt_r" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .965 0 0 0 0 .19 0 0 0 0 .06 0 0 0 1 0"/></filter><filter id="bt_b" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .23 0 0 0 0 .31 0 0 0 0 .54 0 0 0 1 0"/></filter><filter id="bt_h1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2 1"/></filter><filter id="bt_h2" x="-80%" y="-60%" width="260%" height="220%"><feGaussianBlur stdDeviation="10 3"/></filter>`;
function budTube(ci,size,ek,mk){const f=budFace(ci,size,ek,mk),o=Math.max(.9,size/30);
  return `<g filter="url(#bt_h2)" opacity=".42">${f}</g><g filter="url(#bt_h1)" opacity=".55">${f}</g><g transform="translate(${o.toFixed(2)} 0)" filter="url(#bt_r)" opacity=".5">${f}</g><g transform="translate(${(-o).toFixed(2)} 0)" filter="url(#bt_b)" opacity=".35">${f}</g>${f}`}
function budSpriteSp(ci,size,ek,mk){const key=`t${ci%8}|${ek}|${mk}|${size}`,m=size*.5+40;return sprite(key,budTube(ci,size,ek,mk),-m,-m,2*m,2*m,pxu*1.5,BUDTUBE)}
function budSprite(ci,size,ek,mk){const sp=budSpriteSp(ci,size,ek,mk);
  return sp?sprImg(sp):budFace(ci,size,ek,mk)}
function budFaceKeys(i){const f=faceOf(i)%8;return [D.BUD[f][1],D.BUD[f][2]]}
function budOf(i,size,ek,mk){const [e0,m0]=budFaceKeys(i);return budSprite(colOf(i),size,ek||e0,mk||m0)}
// the mic: crisp lines drawn live; his two glow copies are one baked picture per face
const MICBOX=[-150,-150,300,470];
// his light as an old arcade vector monitor shows it (approved direction 1, 15 Dec): the beam smears sideways into a soft
// horizontal bloom, and the red and blue guns sit slightly off (misconvergence), so colour splits off his left and right edges
// warmth of his light (15 Dec: "not just white, the tone can be warmer")
const MICT=window.MICT||{line:'#F3C48A',bloom:'#F0A050',red:'#F6300F',blue:'#3A4F8A',bo:.35,red_o:.55,blue_o:.35};
// HIS BODY is one picture that never changes (one mascot sprite); HIS FACE is its own picture drawn on top, so the face alone can
// squash, stretch and overshoot when he changes expression while his head keeps its shape
const MICDEFS=`<filter id="mh1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4.5 1.4"/></filter><filter id="mh2" x="-60%" y="-50%" width="220%" height="200%"><feGaussianBlur stdDeviation="15 4.5"/></filter>`;
const micRes=()=>pxu*Math.max(.5,L.hero.s);
function micBodyOnly(){return `<g fill="#000000" stroke="${MICT.line}" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><path d="${D.HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>`}
function micFaceOnly(face){return (D.MICF[face]||D.MICF.happy).split('#1E1D20').join('#000000').split(INK).join(MICT.line)}
function glowOf(line){const T=MICT,tint=c=>line.split(T.line).join(c);
  return `<g transform="translate(3.4 0)" opacity="${T.red_o}">${tint(T.red)}</g><g transform="translate(-3.4 0)" opacity="${T.blue_o}">${tint(T.blue)}</g><g filter="url(#mh1)" opacity="${T.bo+.1}">${tint(T.bloom)}</g><g filter="url(#mh2)" opacity="${T.bo}">${tint(T.bloom)}</g>`}
const micTK=()=>JSON.stringify(MICT);
// 17 Dec: his head and his handle are two pictures, so the handle can squash and stretch while the head stays a circle
const HEADBOX=[-135,-135,270,270],HANDBOX=[-105,40,200,250];
// the collar rides with his head; the handle below it is what squashes (its top is cut off where the collar covers it, so no glow shows through)
const micHeadOnly=()=>`<g fill="#000000" stroke="${MICT.line}" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>`;
const micHandOnly=()=>`<g fill="#000000" stroke="${MICT.line}" stroke-width="7" stroke-linejoin="round"><g transform="rotate(6)"><g clip-path="url(#hcut)"><path d="${D.HANDLE}"/></g></g></g>`,HCUT='<clipPath id="hcut"><rect x="-80" y="96" width="160" height="200"/></clipPath>';
function micBodyCrisp(){const h=sprite('mhc|'+micTK(),micHeadOnly(),...HEADBOX,micRes()*1.15),b=sprite('mdc|'+micTK(),micHandOnly(),...HANDBOX,micRes()*1.15,HCUT);return h&&b?[h,b]:null}
function micBodyGlow(){const h=sprite('mhg|'+micTK(),glowOf(micHeadOnly()),...HEADBOX,micRes()*.9,MICDEFS),b=sprite('mdg|'+micTK(),glowOf(micHandOnly()),...HANDBOX,micRes()*.9,MICDEFS+HCUT);return h&&b?[h,b]:null}
// MEMORY (17 Dec check: 343 MB, faces were 9 MB each because every face picture was the size of his whole body):
// each face picture now covers only that face's own outline (plus room for its glow), and at most 24 faces are kept.
const FBOX={},FACEUSE=[];
function faceBox(face){if(FBOX[face])return FBOX[face];let b=null;try{TMP.innerHTML=micFaceOnly(face);const r=TMP.getBBox();if(r&&r.width>0&&r.height>0)b=[r.x,r.y,r.width,r.height]}catch(e){}TMP.innerHTML='';
  return FBOX[face]=b||[MICBOX[0],MICBOX[1],MICBOX[2],MICBOX[3]]}
function faceSeen(face){const i=FACEUSE.indexOf(face);if(i>=0)FACEUSE.splice(i,1);FACEUSE.push(face);
  while(FACEUSE.length>24){const old=FACEUSE.shift();for(const k in SPR)if((k.startsWith('mfc|'+old+'{')||k.startsWith('mfg|'+old+'{'))&&old!==micReadyFace)delete SPR[k]}}
function micCrispSprite(face){const b=faceBox(face);const sp=sprite('mfc|'+face+micTK(),micFaceOnly(face),b[0]-8,b[1]-8,b[2]+16,b[3]+16,micRes()*1.15);if(sp)faceSeen(face);return sp}
function micGlowSprite(face){const b=faceBox(face);return sprite('mfg|'+face+micTK(),glowOf(micFaceOnly(face)),b[0]-55,b[1]-26,b[2]+110,b[3]+52,micRes()*.9,MICDEFS)}
function micBody(face){return micBodyOnly()+micFaceOnly(face)}
let micBuilt='',micBG=null,micLast='',micPaths=null,micBox=null;
function screenBG(){const c=document.createElement('canvas');c.width=CV.MICC.width;c.height=CV.MICC.height;const x=c.getContext('2d'),w=FIT.w,h=FIT.h,d=FIT.dpr;
  // same as the page background: radial-gradient(ellipse at 50% 50%, ...) farthest-corner
  const cx=w/2,cy=.5*h,rx=Math.max(cx,w-cx)*Math.SQRT2,ry=Math.max(cy,h-cy)*Math.SQRT2;x.setTransform(d,0,0,d*ry/rx,0,0);
  const g=x.createRadialGradient(cx,cy*rx/ry,0,cx,cy*rx/ry,rx);g.addColorStop(0,'#2E2D31');g.addColorStop(.55,'#232226');g.addColorStop(1,'#151417');x.fillStyle=g;x.fillRect(0,0,w,h*rx/ry);return c}
let micReadyFace='happy';
// F = how the face alone is drawn this frame {sx,sy}; X = his light this frame {gk: extra glow 0..1, echo:[[k,v],...] waves leaving his outline}
function placeMic(x,y,s,face,sx=1,sy=1,rot=0,F,X,bx=1,by=1,mb=null){
  const bc=micBodyCrisp(),bg=micBodyGlow();if(!bc||!bg)return;
  // a face drawn for the first time takes a moment to bake: keep showing the last face until it's ready (never blink out)
  let cr=micCrispSprite(face),gl=micGlowSprite(face);if(!cr||!gl){face=micReadyFace;cr=micCrispSprite(face);gl=micGlowSprite(face);if(!cr||!gl)return}else micReadyFace=face;
  const fsx=F?F.sx:1,fsy=F?F.sy:1,gk=X?X.gk:0,ec=X?X.echo:[];
  const key=[x,y,s,sx,sy,rot,fsx,fsy,gk,bx,by,mb?mb[0]:0].map(v=>v.toFixed(2)).join()+ec.map(e=>e[0].toFixed(2)).join()+face+(cr?1:0)+FIT.w;if(key===micLast)return;micLast=key;
  if(!micBG||micBG.width!==CV.MICC.width)micBG=screenBG();
  if(!micPaths){micPaths={head:new Path2D(),hand:new Path2D()};micPaths.head.arc(0,0,88+3.5,0,7);const h=new Path2D();h.addPath(new Path2D(D.HANDLE),new DOMMatrix().rotate(6));micPaths.hand.addPath(h);const r=new Path2D();r.roundRect?r.roundRect(-44,76,88,22,11):r.rect(-44,76,88,22);micPaths.head.addPath(r,new DOMMatrix().rotate(6))}
  const c=CV.MICC.getContext('2d'),d=FIT.dpr,R=(v)=>Math.round(v);c.setTransform(1,0,0,1,0,0);
  // only touch the patch of screen he was in and is in now
  const ext=(ec.length?400:320)*s*Math.max(sx,sy,by,1)*FIT.s*d+(mb?Math.hypot(mb[0],mb[1])*3*FIT.s*d:0),cx=(FIT.ox+x*FIT.s)*d,cy=(FIT.oy+(y+120*s)*FIT.s)*d,box=[R(cx-ext),R(cy-ext),R(2*ext),R(2*ext)],pb=micBox||box;
  c.clearRect(pb[0],pb[1],pb[2],pb[3]);c.clearRect(box[0],box[1],box[2],box[3]);micBox=box;
  const m=new DOMMatrix().translate(FIT.ox*FIT.dpr,FIT.oy*FIT.dpr).scale(FIT.s*FIT.dpr).translate(x,y).scale(s).translate(0,80).rotate(rot).scale(sx,sy).translate(0,-80);
  const D_=(sp)=>c.drawImage(sp.cv,sp.x,sp.y,sp.w,sp.h);
  // body squash: the handle scales from its tip (bottom), the head rides on top of it without changing shape
  const hd=152*(1-by),mH=m.translate(-Math.sin(Math.PI/30)*hd,Math.cos(Math.PI/30)*hd),mB=m.rotate(6).translate(0,250).scale(bx,by).translate(0,-250).rotate(-6);   // (handle tip is y 250, collar bottom 98: 152 apart)
  const D2=(pair)=>{c.setTransform(mB);D_(pair[1]);c.setTransform(mH);D_(pair[0])};
  // waves of his own outline leaving him (his voice): drawn first, so his body sits on top of them
  if(ec.length){c.globalCompositeOperation='screen';for(const [k,v] of ec){const z=1+.34*eout(k);c.setTransform(m.translate(0,70).scale(z,z).translate(0,-70));c.globalAlpha=Math.max(0,(1-k)*(1-k)*v);D_(bg[0]);D_(bg[1])}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(mb){c.globalCompositeOperation='screen';for(let i=3;i>=1;i--){const o=new DOMMatrix().translate(-mb[0]*i*.55*FIT.s*d,-mb[1]*i*.55*FIT.s*d);c.globalAlpha=.32/i;c.setTransform(o.multiply(mB));D_(bg[1]);c.setTransform(o.multiply(mH));D_(bg[0])}c.globalAlpha=1;c.globalCompositeOperation='source-over'}   /* 17 Dec: subtle motion blur with the rainbow fringe */
  D2(bc);
  const mf=mH.scale(fsx,fsy);
  if(cr){c.setTransform(mf);D_(cr)}
  c.save();c.setTransform(1,0,0,1,0,0);{const cp=new Path2D();cp.addPath(micPaths.head,mH);cp.addPath(micPaths.hand,mB);c.clip(cp)}c.globalCompositeOperation='lighten';{const b=[Math.max(0,box[0]),Math.max(0,box[1])];const w=Math.min(micBG.width-b[0],box[2]),h=Math.min(micBG.height-b[1],box[3]);if(w>0&&h>0)c.drawImage(micBG,b[0],b[1],w,h,b[0],b[1],w,h)}c.restore();
  c.globalCompositeOperation='screen';D2(bg);if(gk>.02){c.globalAlpha=Math.min(1,gk);D2(bg);c.globalAlpha=1}
  if(gl){c.setTransform(mf);D_(gl)}c.globalCompositeOperation='source-over'}
function heroB(){const q=L.bs;return {x:L.hero.x-89*q,y:L.hero.y-88*L.hero.s-70*q}}
function bubbleSVG(txt,s=1,bx,by,hero){if(!txt||s<=0)return '';const w=150;
  const d=hero?'M14 0 h150 a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-66 l-9 11 l-9 -11 h-66 a14 14 0 0 1 -14 -14 v-18 a14 14 0 0 1 14 -14z'
    :`M14 0 h${w} a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-${w} a14 14 0 0 1 -14 -14 v-3 l-11 -6 l11 -6 v-3 a14 14 0 0 1 14 -14z`;
  return `<g transform="translate(${bx} ${by})"><g ${G}><path d="${d}" fill="url(#bubG)" stroke="${INK}" stroke-width="2.5"/><text x="${14+w/2}" y="30" text-anchor="middle" font-family="SP" font-size="18" fill="${INK}">${txt}</text></g>${txt.trim()==='REC'?`<circle cx="56" cy="23" r="6" fill="#FF4B4B" ${G}/>`:''}</g>`}
function tileSVG(glow=.18,heart=1,sx=1,sy=1,dx=0,rot=0,f=G){const T=L.tile,x=T.x,y=T.y,r=T.s/2,bot=y+r,q=T.s/52;
  return `<circle cx="${x}" cy="${y}" r="${((44+16*glow)*q).toFixed(1)}" fill="${PK}" opacity="${glow.toFixed(2)}" ${f}/><g transform="translate(${(x+dx).toFixed(1)} ${bot}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-x} ${-bot})"><g ${f}><rect x="${x-r}" y="${y-r}" width="${T.s}" height="${T.s}" rx="${15*q}" fill="${PK}" opacity=".45"/><rect x="${x-r}" y="${y-r}" width="${T.s}" height="${T.s}" rx="${15*q}" fill="none" stroke="${PKW}" stroke-width="${3.4*q}"/><path d="${HP}" transform="translate(${x} ${y+q}) scale(${(.9*heart*q).toFixed(3)})" fill="#FFFFFF"/></g></g>`}
// 20:30: the box in motion must look exactly like the box at rest: no see-through. Same drawing, with a solid back.
// 20:32: and it comes out of the hit BRIGHT, with a glow that settles down to its resting look as it sits on the rainbow (hot 1 -> 0)
function tileSolid(hot,...a){hot=Math.max(0,Math.min(1,hot||0));a[0]=(a[0]??.18)+.16*hot;const sv=tileSVG(...a),i=sv.indexOf('<rect ');const m=sv.slice(i).match(/^<rect x="([^"]*)" y="([^"]*)" width="([^"]*)" height="([^"]*)" rx="([^"]*)"/);
  const mix=(c0,c1)=>'#'+[0,2,4].map(k=>Math.round(parseInt(c0.substr(k,2),16)*(1-hot)+parseInt(c1.substr(k,2),16)*hot).toString(16).padStart(2,'0')).join('');
  return m?sv.slice(0,i)+`<rect x="${m[1]}" y="${m[2]}" width="${m[3]}" height="${m[4]}" rx="${m[5]}" fill="${mix('BC6E92','FFC9E0')}"/>`+sv.slice(i):sv}  /* resting back tuned so the moving box matches the resting box */
// moving effects never use the blur filter: soft glow = a wide faint stroke under a thin bright one
function heartSVG(x,y,s,rot=0,al=1){return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})" opacity="${Math.max(0,al).toFixed(2)}"><path d="${HP}" fill="${PK}" opacity=".22" transform="scale(1.7)"/><path d="${HP}" fill="${BL}" opacity=".7" transform="translate(-2 .6)"/><path d="${HP}" fill="${YE}" opacity=".7" transform="translate(2 -.4)"/><path d="${HP}" fill="${PK}"/><path d="${HP}" fill="#FFB3D4" opacity=".7" transform="translate(0 -1.5) scale(.55)"/><path d="${HP}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".85"/></g>`}
function ring(x,y,r,col,w,op){w=Math.max(.1,w);op=Math.max(0,op);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(w*3.2).toFixed(1)}" opacity="${(op*.22).toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w.toFixed(1)}" opacity="${op.toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-width="${(w*.35).toFixed(1)}" opacity="${(op*.6).toFixed(2)}"/>`}
// a buddy travelling as light: white-hot core, buddy-colour halo, fading comet trail (no filters: stacked circles)
const lightOrb=(x,y,col,r,tr)=>{let o='';tr.forEach((p,k)=>{if(!k)return;const f=1-k/tr.length;o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(r*(.4+.6*f)).toFixed(1)}" fill="${col}" opacity="${(.35*f).toFixed(2)}"/>`});
  return o+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*2.6).toFixed(1)}" fill="${col}" opacity=".18"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*1.55).toFixed(1)}" fill="${col}" opacity=".5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.95).toFixed(1)}" fill="#FFF8EC"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.5).toFixed(1)}" fill="#FFFFFF"/>`};
function streak(d0,d1,col,w=6,op=1){const lo=Math.max(0,Math.min(d0,d1)),hi=Math.min(CUM[CUM.length-1],Math.max(d0,d1));if(hi-lo<2)return '';const a=idx(lo),b=idx(hi);let p='';
  for(let i=a;i<b;i+=5)p+=(p?'L':'M')+L.pts[i][0].toFixed(1)+' '+L.pts[i][1].toFixed(1);p+=(p?'L':'M')+L.pts[b][0].toFixed(1)+' '+L.pts[b][1].toFixed(1);
  const S_=(c,ww,o)=>`<path d="${p}" fill="none" stroke="${c}" stroke-width="${ww.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${Math.max(0,o*op).toFixed(2)}"/>`;
  return S_(col,w*5,.14)+S_(col,w*2.4,.42)+S_('#FFF8EC',w,.95)+S_('#FFFFFF',w*.45,1)}
// energy with a head and a fading tail, at distance d going dir (+1/-1)
// energy travelling through the rainbow: a comet of light in the buddy's colour. Long glowing tail, a bright little light-buddy at the head
// (white-hot rounded square haloed in its colour), and sparkles shedding behind it. No dots.
// light travelling through the rainbow: BLOOM, not a white dot. A hot white core that falls off smoothly through the buddy's own colour
// (radial gradient), a long soft tail built from many glowing layers, all ADDED onto the rainbow (screen blend) so it brightens like real light.
// light travelling through the rainbow = a SHOOTING STAR crossed with an ELECTRIC CURRENT (16 Dec call):
// a sharp white-hot head with a cross glint and bloom, a tail that tapers to a thread, sparkles shed behind,
// and jagged bolts that crackle along the rainbow around it, re-struck every frame, with little forks snapping off.
function energy(d,dir,col,w=6,len=110,op=1){w=(3*L.lane[0]+2*L.lane[1])*.2*(w/5);len*=1.4;const p=atL(d),T=now(),gid='eg'+col.slice(1),fr=Math.floor(T*30);
  const rnd=n=>{const x=Math.sin(n*12.9898+fr*78.233)*43758.5453;return x-Math.floor(x)};
  let o=`<defs><radialGradient id="${gid}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".14" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".3" stop-color="${col}" stop-opacity=".9"/><stop offset=".55" stop-color="${col}" stop-opacity=".38"/><stop offset=".8" stop-color="${col}" stop-opacity=".1"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><radialGradient id="egw"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".42" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".62" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset=".82" stop-color="#FFFFFF" stop-opacity=".15"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`;
  const path=(d0,d1)=>{const lo=Math.max(0,Math.min(d0,d1)),hi=Math.min(CUM[CUM.length-1],Math.max(d0,d1));if(hi-lo<2)return '';const a_=idx(lo),b_=idx(hi);let pth='';for(let i=a_;i<b_;i+=4)pth+=(pth?'L':'M')+L.pts[i][0].toFixed(1)+' '+L.pts[i][1].toFixed(1);return pth+(pth?'L':'M')+L.pts[b_][0].toFixed(1)+' '+L.pts[b_][1].toFixed(1)};
  const ln=(pth,ww,c,al)=>pth?`<path d="${pth}" fill="none" stroke="${c}" stroke-width="${ww.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(al*op).toFixed(3)}"/>`:'';
  // shooting-star tail: thin and long at the back, thicker and hotter toward the head
  for(const [lf,ww,c,al] of [[1,w*3,col,.12],[.85,w*1.8,col,.3],[.7,w*.9,col,.55],[.55,w*2.6,col,.3],[.4,w*.9,'#FFF6E8',.85],[.25,w*1.4,'#FFFFFF',.95]])o+=ln(path(d-dir*len*lf,d),ww,c,al);
  // electric current: jagged bolts struck along the rainbow, a new shape every frame
  const bolt=(sd,reach,amp,wid)=>{let pts=[],br='';const n=Math.max(4,Math.round(reach/9));for(let k=0;k<=n;k++){const dd=d-dir*reach*k/n,q=atL(dd),an=(angAt(dd)+90)*Math.PI/180,fall=1-k/n,j=(rnd(sd*31+k)-.5)*2*amp*(k===0?.2:1);
      pts.push([q[0]+Math.cos(an)*j,q[1]+Math.sin(an)*j]);
      if(k>0&&k<n&&rnd(sd*7+k*3)>.93){let [x,y]=pts[k],bp=`M${x.toFixed(1)} ${y.toFixed(1)}`;const sg=rnd(sd+k)>.5?1:-1;for(let m=1;m<=3;m++){x+=Math.cos(an)*sg*amp*.7+(rnd(sd*5+k*m)-.5)*amp;y+=Math.sin(an)*sg*amp*.7+(rnd(sd*9+k*m)-.5)*amp;bp+=`L${x.toFixed(1)} ${y.toFixed(1)}`}
        br+=ln(bp,wid*.9,col,.55*fall)+ln(bp,wid*.35,'#FFFFFF',.8*fall)}}
    const pth='M'+pts.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');return ln(pth,wid*3,col,.25)+ln(pth,wid*1.4,col,.7)+ln(pth,wid*.55,'#FFFFFF',.95)+br};
  o+=`<g opacity=".45">${bolt(1,len*.6,w*.9,w*.3)}</g>`;
  // the head: big, soft, round bloom (no sharp points), a little stretched along the way it's going, with a round hot core
  const pul=1+.08*Math.sin(T*24),ga=angAt(d)+(dir<0?180:0);
  o+=`<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${ga.toFixed(1)})" opacity="${op.toFixed(2)}"><ellipse cx="${(-w*4).toFixed(1)}" rx="${(w*38*pul).toFixed(1)}" ry="${(w*28*pul).toFixed(1)}" fill="url(#${gid})" opacity=".4"/><ellipse cx="${(-w*3).toFixed(1)}" rx="${(w*24*pul).toFixed(1)}" ry="${(w*18*pul).toFixed(1)}" fill="url(#${gid})" opacity=".6"/><ellipse cx="${(-w*1.5).toFixed(1)}" rx="${(w*14*pul).toFixed(1)}" ry="${(w*10*pul).toFixed(1)}" fill="url(#${gid})" opacity=".8"/><ellipse rx="${(w*6*pul).toFixed(1)}" ry="${(w*4.6*pul).toFixed(1)}" fill="url(#${gid})"/><ellipse rx="${(w*7).toFixed(1)}" ry="${(w*6).toFixed(1)}" fill="url(#${gid})"/><circle r="${(w*4.2).toFixed(1)}" fill="url(#egw)"/></g>`;
  // soft embers drifting off behind it
  for(let k=1;k<=8;k++){const dd=d-dir*k*len*.14,q=atL(dd),an=(angAt(dd)+90)*Math.PI/180,off=w*3.5*Math.sin(T*5+k*2.3),x=q[0]+Math.cos(an)*off,y=q[1]+Math.sin(an)*off,r=w*(2.6-k*.25);
    if(r>0)o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*1.6).toFixed(1)}" fill="url(#${gid})" opacity="${((1-k/9)*.9*op).toFixed(2)}"/>`}
  return o}
// THE POOF (16 Dec): liquid smoke hitting the wall (19:12) on the screen's own edge (19:20), one continuous action from the ball
// (19:26), running ALONG the wall both ways before curling off (19:40), no light running back up the rainbow (19:45),
// and drawn chunky + pixel-stepped like the retro rainbow (19:46): it is painted small on its own canvas and blown up with no smoothing.
const PFX=[];
function poof(x,y,nx,ny,o={}){const R=(L.k||1)*(o.s||1);
  if(window.__poofOld)return poofOld(x,y,nx,ny);
  const bx=x,by=y;
  if(!o.free){let t=1e9;if(nx>.01)t=Math.min(t,x/nx);if(nx<-.01)t=Math.min(t,(x-L.W)/nx);if(ny>.01)t=Math.min(t,y/ny);if(ny<-.01)t=Math.min(t,(y-L.H)/ny);if(t<1e8&&t>0){x-=nx*t;y-=ny*t}}
  const B=[];
  for(const sd of [-1,1])for(let c=0;c<3;c++)for(let i=0;i<12;i++)B.push({sd,c,i,d:i*.004,wall:(150+40*c+Math.random()*30)*R*(.35+i/12*.75),rc:(18+3.4*i+5*c)*R,r0:(11+1.3*i)*R,sp:.9+Math.random()*.25});
  if(!o.quiet){shake={t:now(),a:4};PIANO.chord()}
  PFX.push({t0:now(),dur:17/12,x,y,bx,by,nx,ny,B,R,cr:o.col?light(o.col,.5):null,sh:o.col?light(o.col,.12):null});
  // 20:05: the heart box isn't there during the recording; it BURSTS OUT OF THE IMPACT: shoots out of the smoke stretched,
  // from the hit into its spot, lands with its squash + wobble + sparks, and stays (no second reveal after the sing-back)
  if(!o.free&&!UIS.early&&S.pads&&S.pads.length){const T=L.tile,hx=x+nx*T.s*.6,hy=y+ny*T.s*.6;UIS.early=true;let landed=false,done=false;   // hop starts a box-width in from the wall so it's never cut off by the screen edge
    // 20:15: a BIGGER hop, and the impact's light charges it: it launches hot out of the cloud with a light trail, arcs high into the
    // screen and drops into its spot, still glowing, then lands and lets the energy go as a pink ring + sparks
    const FL=.52,HOP=150*R,pos=k=>[hx+(T.x-hx)*k,hy+(T.y-hy)*k-HOP*4*k*(1-k)];   /* 20:20: a real ballistic arc: steady sideways motion, up and down only (it no longer swings out and back) */
    sparks(hx,hy,'#FFE6BE');
    addFx(FL+.55,q=>{const v=q*(FL+.55);
      if(v<FL){const k=q12(v)/FL,[px_,py_]=pos(k),z=.35+.8*eout(Math.min(1,k*1.6))-.15*Math.max(0,k-.6)/.4,str=1+.35*(1-k)-.25*Math.max(0,k-.75)/.25,rot=nx*(-24*Math.pow(Math.max(0,1-k/.42),1.5)+5*Math.sin(Math.PI*Math.max(0,(k-.55)/.45))),   /* 20:18: tilts with the launch, straightens by the top, falls upright (no staying tilted) */heat=1-k*.6;let o='';
        // light trail: a streak of the impact's light following its path (cream core, wide faint pink around it), no pink disc
        {const pts=[];for(let n=0;n<=10;n++){const kk=Math.max(0,k-.32*(1-n/10));pts.push(pos(kk))}const dd='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
          o+=`<path d="${dd}" fill="none" stroke="${PK}" stroke-width="${(T.s*.55*heat).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(.22*heat).toFixed(2)}"/><path d="${dd}" fill="none" stroke="#FFF3DC" stroke-width="${(T.s*.16*heat).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(.85*heat).toFixed(2)}"/>`}
        return o+`<g transform="translate(${(px_-T.x).toFixed(1)} ${(py_-T.y).toFixed(1)})">${tileSolid(1-.35*k,.18,1,z/str,z*str,0,rot,'')}</g>`}
      if(!landed){landed=true;PIANO.ding();sparks(T.x,T.y+T.s/2,PK);sparks(T.x,T.y,'#FFE6BE');shake={t:now(),a:2.2};
        addFx(.45,qq=>ring(T.x,T.y,T.s*(.6+2.2*eout(qq)),PK,6*(1-qq)+1,.85*(1-qq))+ring(T.x,T.y,T.s*(.5+1.5*eout(qq)),'#FFE6BE',3*(1-qq)+.5,.7*(1-qq)))}
      const w_=v-FL;let sx,sy;if(w_<.09){sx=1.32;sy=.66}else if(w_<.27){const u=(w_-.09)/.18;sx=1.32-.44*ease(u);sy=.66+.52*ease(u)}else{const u=Math.min(1,(w_-.27)/.23),w=Math.cos(Math.PI*u*2.5)*(1-u);sx=1+.12*w;sy=1-.14*w}
      if(q>.97&&!done){done=true;set('UI',tileSVG());BASE.dirty=true}
      return q>.97?'':tileSolid(.65*Math.pow(Math.max(0,1-w_/.55),1.4),.18,1+.25*Math.sin(Math.PI*Math.min(1,w_/.5)),sx,sy,0,0,'')},now()+.06)}}
function renderPoof(t){const c=CV.PF;if(!PFX.length){if(c._used){clearCV('PF');c._used=0}return}
  for(let k=PFX.length-1;k>=0;k--)if(t-PFX[k].t0>PFX[k].dur)PFX.splice(k,1);
  clearCV('PF');c._used=1;if(!PFX.length)return;
  // 19:51 reference (pixel-art ground-impact cloud) + 19:54 choice 3: a CREAM cloud in two flat tones (light cream, beige shadow),
  // hard edges, no see-through, billowing up off a flat base = the screen edge; speed spikes in the RAINBOW lane colours shoot
  // along the wall first, then curl into hooks; the cloud breaks up by holes eating through it into lumps and wisps (never fades).
  // ~11 drawings, each held (12fps), like the buddies.
  const d=FIT.dpr,px=Math.max(2,Math.round(3*FIT.s*d)),Q=renderPoof.q||(renderPoof.q=document.createElement('canvas')),QW=Math.ceil(c.width/px),QH=Math.ceil(c.height/px);
  if(Q.width!==QW||Q.height!==QH){Q.width=QW;Q.height=QH}const q=Q.getContext('2d',{willReadFrequently:true});q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,QW,QH);
  const k_=FIT.s*d/px;
  /* 20:21 'dissipating too suddenly': the break-up now takes ~12 drawings (was 6), like the reference: holes, separate lumps, then specks */
  const G=[.3,.5,.68,.82,.92,1,1.03,1.05,1.06,1.07,1.08,1.09,1.1,1.1,1.11,1.11,1.12],DS=[0,0,0,0,0,.1,.22,.34,.46,.57,.67,.76,.83,.89,.94,.97,.99]   /* 20:25: break-up ends in curls + specks */,SL=[.55,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]   /* 19:58 + 19:59 'even less': rainbow spikes on the FIRST drawing only, shorter, 2 a side */,CU=[0,0,0,.25,.55,.85,1.1,1.3,1.5,1.6,1.7];
  const CR0='#F6EEDA',SH0='#CDBE9E',LANE=[['#3BA7D3','#8FD3EE'],['#F6B41C','#FFE08A'],['#E5571F','#FF9A6A']];
  for(const P of PFX){const CR=P.cr||CR0,SH=P.sh||SH0;   /* 17 Dec 19:33: a cloud can be tinted the colour of what blew up */
    const f=Math.min(16,Math.floor((t-P.t0)*12)),{x,y,nx,ny,R}=P,tx=-ny,ty=nx,rnd=P.rnd||(P.rnd=(()=>{let s_=Math.floor(Math.random()*1e6)+7;return()=>{s_=(s_*16807)%2147483647;return s_/2147483647}})());
    if(!P.L){P.L=[];for(const sd of [-1,1])for(let j=0;j<9;j++){const a=rnd()*2-1,b=Math.pow(rnd(),1.6);P.L.push({sd,a,b,r:(9+11*rnd())*(1-.3*Math.abs(a)),hx:rnd(),hy:rnd()})}
      P.S=[];for(const sd of [-1,1])for(let j=0;j<2;j++)P.S.push({sd,th:(.55+.35*rnd()+j*.12),len:(70+45*rnd()),w:(6+3*rnd()),c:(j+(sd>0?1:0))%3,cd:sd,o:(j-1)*10});
      P.H=[];for(let j=0;j<9;j++)P.H.push({a:(rnd()*2-1)*.9,b:.15+.75*rnd(),r:.5+.6*rnd()})}
    q.setTransform(k_,0,0,k_,FIT.ox*d/px,FIT.oy*d/px);q.translate(x,y);q.transform(tx,ty,nx,ny,0,0);  // local: x = along the wall, y = into the screen
    const g=G[f],ds=DS[f],Hh=(14+34*g*g)*R,cen=(10+62*g)*R,spr=(12+26*g)*R;
    // frame 0: the ball lands as one small flat squash against the wall; from frame 1 it has split into two clouds running apart
    if(f===0){q.fillStyle=SH;q.beginPath();q.ellipse(0,7*R,34*R,10*R,0,0,7);q.fill();q.fillStyle=CR;q.beginPath();q.ellipse(-4*R,9*R,26*R,7*R,0,0,7);q.fill()}
    // the cloud: beige lumps, then cream lumps shifted toward the light (into the screen, a little 'up' the wall)
    if(f>0){for(const pass of [0,1]){q.fillStyle=pass?CR:SH;for(const l of P.L){const gone=ds>.5+.45*l.hx;const rr=gone?0:l.r*R*g*(1-.85*Math.pow(ds,1.3))*(pass?.78:1);if(rr<1.2)continue;const lx=l.sd*cen+l.a*spr*(1+.6*ds),ly=4*R+l.r*R*g*.55+l.b*Hh*(1+.5*ds)+ds*26*R;
        q.beginPath();q.arc(lx+(pass?-.12*rr:0),ly+(pass?.22*rr:0),rr,0,7);q.fill()}}
      // what's left of the lumps that gave out: a thin curl, then a single speck, drifting on
      if(ds>.45){q.strokeStyle=CR;q.fillStyle=CR;for(const l of P.L){if(!(ds>.5+.45*l.hx))continue;const age=(ds-(.5+.45*l.hx))/.5,lx=l.sd*cen+l.a*spr*1.6+l.sd*age*18*R,ly=4*R+l.r*R*.6+l.b*Hh*1.4+ds*26*R+age*10*R;
        if(age<.35){q.lineWidth=2.4*R;q.beginPath();q.arc(lx,ly,(5+6*l.hy)*R,l.hy*6,l.hy*6+2.6*(1-age));q.stroke()}else if(age<.8&&l.hy>.3){q.beginPath();q.arc(lx,ly,1.6*R,0,7);q.fill()}}}
      // break-up: holes eat through, more each drawing
      if(ds>0){q.globalCompositeOperation='destination-out';for(const h of P.H){const rr=h.r*Math.min(.6,ds)*22*R,sd=h.a<0?-1:1;q.beginPath();q.arc(sd*cen+(h.a*2-sd)*spr,6*R+h.b*Hh+ds*18*R,rr,0,7);q.fill()}q.globalCompositeOperation='source-over'}}
    // speed spikes in the lane colours: shoot along the wall, then curl into hooks and thin into wisps
    const sl=SL[f],cu=CU[f];if(sl>0)for(const sp of P.S){const L_=sp.len*R*sl,N=10;let ang=sp.th,px_=sp.sd*(cen*.7+sp.o*R),py_=6*R;const pts=[];
      for(let n=0;n<=N;n++){pts.push([px_,py_,ang]);const st=L_/N;px_+=Math.cos(ang)*st*sp.sd;py_+=Math.sin(ang)*st;ang+=cu*sp.cd*(n/N)*.55}
      const w0=sp.w*R*(1-.6*ds);const [base,light]=LANE[sp.c];
      for(const [col,ws] of [[base,1],[light,.45]]){q.fillStyle=col;q.beginPath();
        for(let n=0;n<=N;n++){const [a,b,an]=pts[n],ww=w0*ws*(1-n/N),ox=-Math.sin(an)*sp.sd,oy=Math.cos(an);q.lineTo(a+ox*ww,b+oy*ww)}
        for(let n=N;n>=0;n--){const [a,b,an]=pts[n],ww=w0*ws*(1-n/N),ox=-Math.sin(an)*sp.sd,oy=Math.cos(an);q.lineTo(a-ox*ww*.3,b-oy*ww*.3)}
        q.closePath();q.fill()}
      // late drawings: the spike breaks into pieces
      if(ds>.3){q.globalCompositeOperation='destination-out';for(let n=2;n<N;n+=3){const [a,b]=pts[n];q.beginPath();q.arc(a,b,w0*(ds*1.6),0,7);q.fill()}q.globalCompositeOperation='source-over'}}}
  // hard edges: every pixel is either fully there or not (no see-through)
  {q.setTransform(1,0,0,1,0,0);const im=q.getImageData(0,0,QW,QH),D_=im.data;for(let i=3;i<D_.length;i+=4){if(D_[i]<110)D_[i]=0;else if(D_[i]<255){const m=255/D_[i];D_[i-3]=Math.min(255,D_[i-3]*m);D_[i-2]=Math.min(255,D_[i-2]*m);D_[i-1]=Math.min(255,D_[i-1]*m);D_[i]=255}}q.putImageData(im,0,0)}
  const x_=c.getContext('2d');x_.setTransform(1,0,0,1,0,0);x_.imageSmoothingEnabled=false;x_.drawImage(Q,0,0,QW*px,QH*px)}
function poofOld(x,y,nx,ny){const cols=['#3BA7D3','#F6B41C','#E5571F','#FFF3DC'],P_=[],R=L.k||1;
  for(let j=0;j<16;j++){const a=Math.atan2(ny,nx)+(Math.random()-.5)*2.6,sp=(90+Math.random()*120)*R;P_.push({a,sp:sp*1.3,cu:(Math.random()-.5)*2.4,r0:(16+Math.random()*14)*R,c:cols[j%4],d:Math.random()*.12})}
  noise(.9,.05,700);tone(420,180,.8,.05,'sine');
  addFxB(1.6,q=>{let o='<defs>'+cols.map((c,k)=>`<radialGradient id="pf${k}"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".25" stop-color="${c}" stop-opacity=".75"/><stop offset=".6" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')+'</defs>';const T_=q*1.6;
    P_.forEach((p,k)=>{const u=Math.max(0,T_-p.d);if(u<=0)return;const dist=p.sp*(1-Math.exp(-u*2.2))/2.2,a=p.a+p.cu*(1-Math.exp(-u*1.8)),px=x+Math.cos(a)*dist,py=y+Math.sin(a)*dist-14*R*u*u,r=p.r0*(1+2.6*(1-Math.exp(-u*2))),al=Math.min(1,u*8)*Math.max(0,1-u/1.5)**1.3;
      o+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#pf${k%4})" opacity="${al.toFixed(2)}"/>`});
    const fl=Math.max(0,1-q*5);return o+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(40*R*(1+q*3)).toFixed(1)}" fill="url(#pf3)" opacity="${fl.toFixed(2)}"/>`})}
function litBuddies(Lq,col,skip){if(!arrived&&M.mode!=='rest')return '';let o='',fr='';const n=Math.min(8,S.pads.length),gid='eg'+col.slice(1);
  for(let j=0;j<n;j++){if(j===skip||(arrived&&!arrived[j]))continue;const dd=Math.abs(Lq-L.lslot[j]),k=Math.max(0,1-dd/(L.bud*2.2));if(k<=0)continue;const [x,y]=L.slots[j],e=k*k*(3-2*k);
    o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(L.bud*(1.4+1.3*e)).toFixed(1)}" fill="url(#${gid})" opacity="${e.toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(L.bud*1.05).toFixed(1)}" fill="url(#egw)" opacity="${(.85*e).toFixed(2)}"/>`;
    const bc=COLORS[colOf(j)][0],bs=L.bud,h=bs/2,rx=bs*.24;
    fr+=`<rect x="${(x-h).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${bs.toFixed(1)}" height="${bs.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${bc}" opacity="${(.42*e).toFixed(2)}"/>`+
      `<rect x="${(x-h).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${bs.toFixed(1)}" height="${bs.toFixed(1)}" rx="${rx.toFixed(1)}" fill="none" stroke="${bc}" stroke-width="${(bs*.22).toFixed(1)}" opacity="${(.5*e).toFixed(2)}"/>`+
      `<rect x="${(x-h).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${bs.toFixed(1)}" height="${bs.toFixed(1)}" rx="${rx.toFixed(1)}" fill="none" stroke="#FFFFFF" stroke-width="${(bs*.06).toFixed(1)}" opacity="${(.7*e).toFixed(2)}"/>`+
      `<circle cx="${x.toFixed(1)}" cy="${(y+bs*.04).toFixed(1)}" r="${(bs*.42).toFixed(1)}" fill="url(#egw)" opacity="${(.28*e).toFixed(2)}"/>`}
  return fr?o+'\u0001'+`<defs><radialGradient id="egw"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".42" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".62" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset=".82" stop-color="#FFFFFF" stop-opacity=".15"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`+fr:o}
let flashN=0;function flash(x,y,r0,r1,dur){const id='tfl'+(flashN++%4);addFx(dur,q=>{const e=eout(q),r=r0+(r1-r0)*e,a=(1-q)*(1-q);
  return `<radialGradient id="${id}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${a.toFixed(2)}"/><stop offset=".3" stop-color="#FFE7C2" stop-opacity="${(.8*a).toFixed(2)}"/><stop offset="1" stop-color="#F0A050" stop-opacity="0"/></radialGradient><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id})"/>`})}
function burst(x,y,r0=20,r1=60,n=9,dur=.45,a0=0){addFx(dur,q=>{let o='';const e=eout(q);for(let j=0;j<n;j++){const a=a0+Math.PI*2*j/n,ra=r0+(r1-r0)*e,rb=ra+(r1-r0)*.35*(1-q),c=Math.cos(a),sn=Math.sin(a);
  o+=`<path d="M${(x+c*ra).toFixed(1)} ${(y+sn*ra).toFixed(1)}L${(x+c*rb).toFixed(1)} ${(y+sn*rb).toFixed(1)}" stroke="${[BL,YE,OR][j%3]}" stroke-width="${(4*(1-q)+1).toFixed(1)}" stroke-linecap="round" opacity="${(1-q*q).toFixed(2)}"/>`}return o})}
const orb=(x,y,r,col,op=.85)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*1.9).toFixed(1)}" fill="${col}" opacity="${(op*.25).toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" opacity="${op}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.7).toFixed(1)}" fill="url(#core)"/>`;
// ---------- the screen: separate layers, so only what moves gets redrawn ----------
const root=document.createElement('div');root.id='crt';root.className='hide';
const LAYERS=['BASE:c','LV:c'];
root.innerHTML=`<style>
@font-face{font-family:SP;src:url(fonts/league-spartan-900.woff2) format('woff2')}
#crt{position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at 50% 50%,#2E2D31 0%,#232226 55%,#151417 100%);touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:hidden}
#crt.hide{display:none}#crtw{position:absolute;inset:0;will-change:transform}
#crtw>svg,#crtw>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#crtLV,#crtDYN,#crtMICC,#crtBUL{will-change:transform}#crtPF{image-rendering:pixelated}#crtS{position:absolute;inset:0;pointer-events:none}#crtS img{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;pointer-events:none;-webkit-user-drag:none}
#crt .scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 2px,transparent 2px 5px);mix-blend-mode:multiply;pointer-events:none}
#crt .mask{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,60,60,.10) 0 1px,rgba(60,255,90,.10) 1px 2px,rgba(60,120,255,.10) 2px 3px);mix-blend-mode:screen;pointer-events:none}
#crt .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%);pointer-events:none}
#crtmsg{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);font:16px SP;letter-spacing:1px;color:#F6D3A1;text-shadow:0 0 10px rgba(246,211,161,.7);pointer-events:none;opacity:0;transition:opacity .3s;z-index:61;white-space:nowrap}
</style><div id="crtw"><canvas id="crtBASE"></canvas><canvas id="crtLV"></canvas><canvas id="crtMICC"></canvas><svg id="crtBKS" xmlns="${NS}" preserveAspectRatio="xMidYMid meet" style="mix-blend-mode:screen"><g id="crtBK"></g></svg><canvas id="crtPF"></canvas><div id="crtS"></div><svg id="crtFRS" xmlns="${NS}" preserveAspectRatio="xMidYMid meet" style="mix-blend-mode:screen"><g id="crtFR"></g></svg><canvas id="crtBUL"></canvas><svg id="crtDYN" xmlns="${NS}" preserveAspectRatio="xMidYMid meet"><defs>${D.DEFS}</defs><g id="crtBD"></g><g id="crtMIC"></g><g id="crtBUB"></g><g id="crtFX"></g><g id="crtTOP"></g></svg><svg id="crtLIB" xmlns="${NS}" preserveAspectRatio="xMidYMid meet"><defs></defs></svg></div><svg id="crtTMP" xmlns="${NS}" style="position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden"><defs>${D.DEFS}</defs><g></g></svg><div class="mask"></div><div class="scan"></div><div class="vig"></div><div id="crtmsg"></div>`;
document.body.append(root);
const W=root.querySelector('#crtw'),Lr={},CV={};
CV.BASE=root.querySelector('#crtBASE');CV.LV=root.querySelector('#crtLV');CV.BUL=root.querySelector('#crtBUL');CV.PF=root.querySelector('#crtPF');CV.MICC=root.querySelector('#crtMICC');const SL=root.querySelector('#crtS');['BD','MIC','BUB','FX','TOP','BK','FR'].forEach(k=>Lr[k]=root.querySelector('#crt'+k));
const svg=root.querySelector('#crtLIB'),svgs=[...root.querySelectorAll('#crtw>svg')];
const BASE={pt:'',ui:'',tag:'',tagA:0,tagT:-9,dirty:true};
const set=(k,h)=>{if(k==='PT'||k==='UI'){const n=k.toLowerCase();if(BASE[n]!==h){BASE[n]=h;BASE.dirty=true;loop()}return}if(Lr[k]._h!==h){Lr[k].innerHTML=h;Lr[k]._h=h}};
// static art (parts, buttons) becomes one picture each; text keeps the app's font by carrying it inside the picture
let FONTCSS='',OTF=null;fetch('fonts/league-spartan-900.woff').then(r=>r.arrayBuffer()).then(buf=>{try{OTF=opentype.parse(buf)}catch(e){}FONTCSS=OTF?'ok':' ';spriteReady()}).catch(()=>{FONTCSS=' '});
const ENT={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"};
function textToPaths(inner){if(!OTF)return inner;return inner.replace(/<text([^>]*)>([\s\S]*?)<\/text>/g,(m,attrs,body)=>{
  const at=n=>{const r=attrs.match(new RegExp('\\s'+n+'="([^"]*)"'));return r?r[1]:null};
  const str=body.replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,e=>ENT[e]||e),x=+(at('x')||0),y=+(at('y')||0),size=+(at('font-size')||16),ls=+(at('letter-spacing')||0),anchor=at('text-anchor')||'start',k=size/OTF.unitsPerEm;
  const gl=OTF.stringToGlyphs(str);let w=0;gl.forEach((g,i)=>{w+=g.advanceWidth*k+(i<gl.length-1?ls:0)});
  let cx=anchor==='middle'?x-w/2:anchor==='end'?x-w:x,d='';gl.forEach(g=>{d+=g.getPath(cx,y,size).toPathData(2);cx+=g.advanceWidth*k+ls});
  const keep=attrs.replace(/\s(x|y|font-family|font-size|letter-spacing|text-anchor|textLength|lengthAdjust)="[^"]*"/g,'');
  return `<path d="${d}"${keep}/>`})}
const TMP=root.querySelector('#crtTMP g');
function centred(h){TMP.innerHTML=h;try{TMP.querySelectorAll('g[transform^="translate"]').forEach(g=>{const inner=g.firstElementChild;if(!inner||!inner.getAttribute('transform'))return;const m=inner.getAttribute('transform').match(/^scale\(([\d.]+)\)$/);if(!m)return;
  const core=inner.lastElementChild;if(!core||!core.getBBox)return;const b=core.getBBox();if(!b.width)return;inner.setAttribute('transform',`scale(${m[1]}) translate(${-(b.x+b.width/2)} ${-(b.y+b.height/2)})`)})}catch(e){}const o=TMP.innerHTML;TMP.innerHTML='';return o}
// SPEED (17 Dec hitch log: 0.7-1.4s freezes while dragging a part): every edit used to rasterize the WHOLE screen of parts (an SVG
// with glows) 2-3 times. Now each part segment is its own small picture (only the one you're dragging gets redrawn) and the
// bars are drawn straight onto the canvas. Same drawing, assembled differently.
function hashS(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))|0;return (h>>>0).toString(36)+str.length}
const PKEYS=[];
function pieceSprite(pre,svg,p){if(!svg)return true;const k=pre+'|'+hashS(svg+pxu);const sn=v=>Math.floor(v*pxu)/pxu,x=sn(p.x),y=sn(p.y),w=Math.ceil((p.x+p.w-x)*pxu)/pxu,h=Math.ceil((p.y+p.h-y)*pxu)/pxu;const sp=sprite(k,svg,x,y,w,h,pxu);if(sp&&PKEYS.indexOf(k)<0){PKEYS.push(k);if(PKEYS.length>60){const old=PKEYS.shift();delete SPR[old]}}return sp}
function drawBars(c,which,pc){if(which==='none')return;const E=env();if(!E)return;const on=new Path2D(),off=new Path2D();
  for(const r of (pc?[pc.r]:L.rows)){const n=Math.abs(r.x1-r.x0);for(let k=0;k<n;k+=3){const f=r.f0+k/n*(r.f1-r.f0);if(f>1)break;const x=r.x0+Math.sign(r.x1-r.x0)*k,v=E[Math.min(E.length-1,Math.floor(f*E.length))],h=Math.max(2,v*80*L.k);
    const pa=partAt(f),isOn=pa>=0;if(isOn&&which==='off')continue;if(pc&&pa!==pc.i)continue;const P=isOn?on:off;P.moveTo(x,r.y-h/2);P.lineTo(x,r.y+h/2)}}
  c.save();c.strokeStyle=INK;c.lineWidth=1.5;c.lineCap='round';c.globalAlpha=.8;c.stroke(on);c.globalAlpha=.28;c.stroke(off);c.restore()}
// SPEED (17 Dec self-test: dragging a part = the one slow spot, because every drag step rebuilt the part's picture):
// parts are now drawn straight onto the canvas with the same colours, gradients and glow. Only the glowing handle bar is a
// picture, made once per colour and reused, so a drag never builds a picture.
function handleGlow(lc){const k=L.k,h=54*k,w=3.5*Math.sqrt(k),m=30,x0=-w/2-m,y0=-h-m,W=w+2*m,H=2*h+2*m;
  const svg=`<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lc}" stop-opacity="0"/><stop offset=".24" stop-color="${lc}"/><stop offset=".43" stop-color="#FFFFFF"/><stop offset=".57" stop-color="#FFFFFF"/><stop offset=".76" stop-color="${lc}"/><stop offset="1" stop-color="${lc}" stop-opacity="0"/></linearGradient></defs><rect x="${-w/2}" y="${-h}" width="${w}" height="${2*h}" rx="${w/2}" fill="url(#hg)" ${G}/>`;
  return sprite('hb|'+lc+'|'+k.toFixed(3)+'|'+pxu,svg,x0,y0,W,H,pxu)}
function drawPiece(c,p,withBars){const k=L.k,{Lx,cy,e,col}=p,w=p.pw;
  let g=c.createLinearGradient(Lx,0,Lx+w,0);g.addColorStop(0,'rgba(20,19,22,0)');g.addColorStop(e,'#141316');g.addColorStop(1-e,'#141316');g.addColorStop(1,'rgba(20,19,22,0)');c.fillStyle=g;c.fillRect(Lx,cy-34*k,w,68*k);
  const n=parseInt(col.slice(1),16),rgb=`${n>>16},${(n>>8)&255},${n&255}`;
  g=c.createLinearGradient(0,cy-58*k,0,cy+58*k);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.5,`rgba(${rgb},.75)`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(Lx,cy-58*k,w,116*k);
  if(withBars)drawBars(c,'part',p);
  const lc=light(col,.35),hs=handleGlow(lc);
  for(const [x,side] of p.hands){if(hs)c.drawImage(hs.cv,x+hs.x,cy+hs.y,hs.w,hs.h);
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=.65;
    const ell=(ex,ey,rx,ry,stops)=>{c.save();c.translate(ex,ey);c.scale(rx,ry);const rg=c.createRadialGradient(0,0,0,0,0,1);stops.forEach(([o,cl])=>rg.addColorStop(o,cl));c.fillStyle=rg;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()};
    const ca=h=>[[0,`rgba(${h},.95)`],[.45,`rgba(${h},.75)`],[1,`rgba(${h},0)`]];
    ell(x+side*3,cy-10.5,7.5,3,ca('59,167,211'));ell(x+side*3,cy,7.5,3,ca('246,180,28'));ell(x+side*3,cy+10.5,7.5,3,ca('229,87,31'));
    ell(x,cy,6,10,[[0,'#FFFFFF'],[.28,'rgba(255,246,226,.95)'],[.6,'rgba(255,233,196,.35)'],[1,'rgba(255,233,196,0)']]);c.restore()}
  return !!hs}
function partsPic(kind){if(!BASE.pt&&kind!=='bars')return null;const C=partsPic.c||(partsPic.c={}),key=BASE.pt+'|'+pxu+'|'+L.W+'|'+POOF.circ.length;if(C.key!==key){C.key=key;C.ready={}}
  if(C.ready[kind])return C.ready[kind];
  if(kind!=='bars'&&PIECES.some(p=>!handleGlow(light(p.col,.35))))return null;   // the handle glow picture is still being made (first time only)
  const CVS=partsPic.cvs||(partsPic.cvs={}),cv=CVS[kind]||(CVS[kind]=document.createElement('canvas')),W_=Math.max(2,Math.round(L.W*pxu)),H_=Math.max(2,Math.round(L.H*pxu));if(cv.width!==W_||cv.height!==H_){cv.width=W_;cv.height=H_}const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W_,H_);c.setTransform(pxu,0,0,pxu,0,0);
  drawBars(c,kind==='all'?'off':kind==='bars'?'both':'none');if(kind!=='bars')PIECES.forEach(p=>drawPiece(c,p,kind==='all'));
  if(POOF.circ.length){c.save();c.setTransform(pxu,0,0,pxu,0,0);c.globalAlpha=1;c.filter='none';c.shadowBlur=0;c.fillStyle='#000';c.globalCompositeOperation='destination-out';for(const [x,y,r] of POOF.circ){c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.restore()}   // 17 Dec draft: puffed-away pieces
  return C.ready[kind]={cv,res:pxu}}
const STAT={};let statN=0;function statSprite(h){if(!h)return null;let c=STAT[h];if(!c){c=STAT[h]={src:centred(h),id:++statN};const ks=Object.keys(STAT);if(ks.length>4)for(const k of ks.slice(0,ks.length-4)){delete SPR['st|'+STAT[k].id];delete STAT[k]}}
  return sprite('st|'+c.id,c.src,0,0,L.W,L.H,pxu)}
// layout units -> screen (same "meet" fit for svg and canvas layers)
let FIT={s:1,ox:0,oy:0,dpr:1};
// SPEED trial (17 Dec): 'Sharp 2x' in the hitch meter caps the drawn layers at 2x (2.25x fewer pixels on a 3x iPhone) so the look can be compared on the phone
function dprCap(){try{return localStorage.getItem('ep_dpr2')==='1'?2:3}catch(e){return 3}}
function fitLayers(){const w=root.clientWidth||innerWidth,h=root.clientHeight||(window.fullH?fullH():innerHeight),dpr=Math.min(dprCap(),devicePixelRatio||1),s=Math.min(w/L.W,h/L.H);
  FIT={s,ox:(w-L.W*s)/2,oy:(h-L.H*s)/2,dpr,w,h};pxu=s*dpr;
  svgs.forEach(e=>e.setAttribute('viewBox',`0 0 ${L.W} ${L.H}`));for(const k in STAT){delete SPR['st|'+STAT[k].id];delete STAT[k]}BASE.dirty=true;
  for(const k in CV){const c=CV[k];c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  rbDirty=true}
function ctxOf(k){const c=CV[k].getContext('2d');c.setTransform(FIT.s*FIT.dpr,0,0,FIT.s*FIT.dpr,FIT.ox*FIT.dpr,FIT.oy*FIT.dpr);return c}
function clearCV(k){const c=CV[k].getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,CV[k].width,CV[k].height)}
function msg(t){const m=root.querySelector('#crtmsg');m.textContent=t;m.style.opacity=1;clearTimeout(m._t);m._t=setTimeout(()=>m.style.opacity=0,1800)}
if(typeof window.toast==='function'){const tf=window.toast;window.toast=function(t){try{tf(t)}catch(e){}if(false)msg(String(t).replace(/[^\x20-\x7E]/g,'').trim().toUpperCase())}}
// ---------- the rainbow: one baked picture, revealed along its path ----------
let rbDirty=true,rbHead=null,rbWant=null;
// the rainbow's glow is built on a canvas (shrink-and-grow blur), not an SVG filter: iPhone draws big SVG filters in tiles, which left hard dark blocks at the elbows
const RBG={};
// EDGES (17 Dec, your note: rainbow + glow stopped short of the screen edge): when the screen is wider or taller than the
// drawing area, the rainbow picture now also covers the strips beside it, so the rainbow and its glow run off the real edge.
function rbBox(){const mx=FIT.ox>.5?Math.ceil(FIT.ox/FIT.s)+60:0,my=FIT.oy>.5?Math.ceil(FIT.oy/FIT.s)+60:0;return {x:-mx,y:-my,w:L.W+2*mx,h:L.H+2*my}}
function rbSprite(){const B=rbBox(),key='rbc|'+L.W+'|'+pxu.toFixed(2)+'|'+B.x+'|'+B.y;if(RBG[key])return RBG[key];const cr=sprite(key,bundle(0,idx(L.LEND)),B.x,B.y,B.w,B.h,pxu);if(!cr)return null;
  const W=cr.cv.width,H=cr.cv.height,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(2,w);c.height=Math.max(2,h);const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';return [c,x]};
  const blur=f=>{let [a,ax]=mk(W/2,H/2);ax.drawImage(cr.cv,0,0,a.width,a.height);let cur=a;for(let d=4;d<=f;d*=2){const [n,nx]=mk(W/d,H/d);nx.drawImage(cur,0,0,n.width,n.height);cur=n}return cur};
  const near=blur(Math.max(4,Math.round(pxu*3))),far=blur(Math.max(8,Math.round(pxu*8)));
  const [o,ox]=mk(W,H);ox.globalCompositeOperation='lighter';ox.globalAlpha=.75;ox.drawImage(far,0,0,W,H);ox.globalAlpha=.7;ox.drawImage(near,0,0,W,H);ox.globalAlpha=.55;ox.drawImage(cr.cv,0,0);ox.globalAlpha=1;ox.globalCompositeOperation='source-over';ox.drawImage(cr.cv,0,0);
  return RBG[key]={cv:o,url:'',x:B.x,y:B.y,w:B.w,h:B.h,res:cr.res}}
function drawRB(head){if(head===rbHead&&!rbDirty)return;rbHead=head;rbDirty=false;BASE.dirty=true}
function composeBase(t){if(M.mode==='rec'||(M.mode==='stopped'&&!LIVE.zipped))return;const tagMoving=BASE.tag&&t-BASE.tagT<1.05&&t>=BASE.tagT;const dimMoving=BASE.rbDim&&t-BASE.rbDimT<.45;if(!BASE.dirty&&!tagMoving&&!dimMoving)return;
  const rb=rbHead?rbSprite():null,pt=BASE.pt?partsPic('all'):null,ui=statSprite(BASE.ui),tg=statSprite(BASE.tag);
  if((rbHead&&!rb)||(BASE.pt&&!pt)||(BASE.ui&&!ui)||(BASE.tag&&!tg))return;  // wait until the pictures are ready, keep showing the old frame
  BASE.dirty=false;BASE.ver=(BASE.ver||0)+1;clearCV('BASE');const c=ctxOf('BASE');
  if(rbHead&&BUL.noRB){const pat=c.createPattern(rb.cv,'no-repeat');pat.setTransform(new DOMMatrix([1/rb.res,0,0,1/rb.res,rb.x,rb.y]));const P=L.pts,R=BUL.R,cut=[[0,idx(Math.max(0,BUL.sa-R))],[idx(Math.min(CUM[CUM.length-1],BUL.sb+R)),idx(Math.min(rbHead,L.LEND))]];
    c.strokeStyle=pat;c.lineWidth=118*(L.lane[0]/9);c.lineJoin='round';c.lineCap='butt';for(const [i0,i1] of cut){if(i1<=i0)continue;c.beginPath();c.moveTo(P[i0][0],P[i0][1]);for(let i=i0+1;i<=i1;i++)c.lineTo(P[i][0],P[i][1]);c.stroke()}}
  const UNLIT=.26;if(rbHead&&!BUL.noRB&&BASE.rbDim){c.globalAlpha=1-(1-UNLIT)*Math.min(1,Math.max(0,(t-BASE.rbDimT)/.4));c.drawImage(rb.cv,rb.x,rb.y,rb.w,rb.h);c.globalAlpha=1}else
  if(rbHead&&!BUL.noRB){if(rbHead>=L.LEND)c.drawImage(rb.cv,rb.x,rb.y,rb.w,rb.h);else{const pat=c.createPattern(rb.cv,'no-repeat');pat.setTransform(new DOMMatrix([1/rb.res,0,0,1/rb.res,rb.x,rb.y]));
    const P=L.pts,n=idx(rbHead);c.strokeStyle=pat;c.lineWidth=118*(L.lane[0]/9);c.lineJoin='round';c.lineCap='butt';c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<=n;i++)c.lineTo(P[i][0],P[i][1]);c.stroke()}}
  if(pt){if(BASE.ptClip&&rbHead<L.LEND){const pp=c.createPattern(pt.cv,'no-repeat');pp.setTransform(new DOMMatrix([L.W/pt.cv.width,0,0,L.H/pt.cv.height,0,0]));const P=L.pts,n=idx(rbHead);c.strokeStyle=pp;c.lineWidth=150*(L.k||1);c.lineJoin='round';c.lineCap='butt';c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<=n;i++)c.lineTo(P[i][0],P[i][1]);c.stroke()}else c.drawImage(pt.cv,0,0,L.W,L.H)}
  if(ui){c.globalAlpha=BASE.uiA==null?1:Math.max(0,BASE.uiA);c.drawImage(ui.cv,0,0,L.W,L.H);c.globalAlpha=1}
  if(tg&&t>=BASE.tagT){const k=Math.min(1,(t-BASE.tagT)/1);c.globalAlpha=BASE.tagA*k;c.drawImage(tg.cv,0,0,L.W,L.H);c.globalAlpha=1}}
// ---------- state ----------
const M={mode:'rest',t0:0,hop:-9};       // mic: hero | leap | count | rec | stopped | sing | rest
// SECOND RECORDING (16 Dec review: the old scene vanished in one frame): the light runs BACKWARDS along the rainbow into his mic,
// taking the rainbow, its parts and the buddies with it (each buddy pops into sparks as it passes), the buttons fade; then 3-2-1.
const REW={T:.62,lastSlot:-1};
function rewindFrame(t){const u=Math.min(1,(t-M.t0)/REW.T),e=u*u*(3-2*u),head=Math.max(1,L.LEND*(1-e));BASE.ptClip=true;BASE.uiA=1-e;drawRB(head);rbDirty=true;
  if(u<.97)headAt(at(Math.max(L.LA,head)),.5,1.1+.4*Math.sin(Math.PI*u));else imgHide('head');
  // the buddies go one after another in the order the light meets them (pop-pop-pop-pop), not all in the same frame
  if(arrived){const nB=Math.min(8,S.pads.length),ord=[...Array(nB).keys()].sort((a,b)=>L.lslot[b]-L.lslot[a]);if(REW.firstT==null&&ord.some(j=>L.lslot[j]>head))REW.firstT=t;
   for(let r=0;r<nB;r++){const j=ord[r];if(arrived[j]&&REW.firstT!=null&&t>=REW.firstT+r*.07){arrived[j]=false;const [x,y]=L.slots[j];sparks(x,y,COLORS[colOf(j)][0]);tone(700+90*r,1500,.07,.05,'square');budsBuilt='';drawBuddies()}}}
  if(u>=1)endRewind()}
function endRewind(){if(M.mode!=='rewind')return;REW.firstT=null;BASE.ptClip=false;BASE.uiA=1;imgHide('head');M.mode='count';drawStatic()}
let heroT0=0,MICOK=false;const UIS={on:false,tile:true};
function revealUI(){if(UIS.early){UIS.tile=true;drawStatic();return}UIS.tile=false;drawStatic();SFX.pop();const T=L.tile,n=Math.min(8,S.pads.length),La=n?L.lslot[n-1]:L.LA,Lb=Math.max(La+40,Math.min(L.LEND,Lnear(T.x,T.y))),dd=Math.max(.4,Math.min(.9,(Lb-La)/1000)),base=at(Lb),run=singCancel;
  const done=()=>{UIS.tile=true;drawStatic();addFx(.6,()=>tileSVG(.18,1,1,1,0,0,''))};
  tone(660,1320,dd,.08,'triangle');addFxB(dd,q=>{const Lq=La+(Lb-La)*ease(q);return energy(Lq,1,PK,7,120*Math.sin(Math.PI*Math.min(1,q*1.15))+20)+litBuddies(Lq,PK,-1)});
  setTimeout(()=>{if(run!==singCancel||M.mode!=='rest')return done();SFX.hop();burst(base[0],base[1],10,44,8,.35);
    addFx(.4,q=>{const k=q12(q*.4)/.4,x=base[0]+(T.x-base[0])*k,y=base[1]+(T.y-base[1])*k-64*Math.sin(Math.PI*k)*(T.s/52),z=.4+.6*eout(Math.min(1,k*2.2));return `<g transform="translate(${(x-T.x).toFixed(1)} ${(y-T.y).toFixed(1)})">${tileSVG(.18,1,.86*z,1.2*z,0,-8*Math.sin(Math.PI*k),'')}</g>`});
    setTimeout(()=>{if(run!==singCancel||M.mode!=='rest')return done();SFX.land();sparks(T.x,T.y+T.s/2,PK);shock(T.x,T.y,.4,1400);shake={t:now(),a:1.6};
      addFx(.5,q=>{const v=q*.5;let sx,sy;if(v<.09){sx=1.3;sy=.68}else if(v<.27){const u=(v-.09)/.18;sx=1.3-.42*ease(u);sy=.68+.5*ease(u)}else{const u=(v-.27)/.23,w=Math.cos(Math.PI*u*2.5)*(1-u);sx=1+.12*w;sy=1-.14*w}return tileSVG(.18+.5*(1-q),1+.25*Math.sin(Math.PI*q),sx,sy,0,0,'')+heartSVG(T.x,T.y-T.s*(.7+.6*eout(q)),.9*(T.s/52),0,1-q)});
      setTimeout(done,500)},400)},dd*1000)}
let say='AGAIN?',sayT=0,face='happy',arrived=null,fx=[],shake={t:-9,a:0},bubShown='';
function addFx(dur,draw,t0=now()){const e={t0,dur,draw};fx.push(e);loop();return e}
function addFxB(dur,draw,t0=now()){const e=addFx(dur,draw,t0);e.back=1;return e}
function bubble(t){say=t;sayT=now();loop()}
// ---------- drawing ----------
function drawStatic(){prep();const hero=M.mode==='hero',quiet=hero||FRESHOPEN||['count','leap','intro'].includes(M.mode);
  if(M.mode==='rec'||M.mode==='stopped')return;
  if(M.mode==='rewind')return;
  const unlit=!FRESHOPEN&&['count','leap'].includes(M.mode);   // 17 Dec 19:24 (C): the rainbow STAYS through the poof and count, unlit; recording lights it up
  if(unlit&&!BASE.rbDim){BASE.rbDim=1;BASE.rbDimT=now()}else if(!unlit)BASE.rbDim=0;
  rbDirty=true;rbWant=(S.take&&!quiet)||unlit?Infinity:null;drawRB(rbWant);
  if(S.take&&!quiet){const [cov,wash,hand]=parts(),br=bars();set('PT',cov+wash+br+hand);BASE.ptBox=cov+wash+hand;BASE.ptBars=br}else{set('PT','');BASE.ptBox=BASE.ptBars=''}
  // startup = only him + TAP ME! (and his dashed ring); the CHANNELS tag fades in faintly after a few seconds for anyone who came to play something else
  const rg='';
  const uiOn=M.mode==='rest'&&!FRESHOPEN&&!!S.pads.length;UIS.on=uiOn;
  const chanOn=GOTTAKE&&!['count','leap','rec','intro','rewind','hero','stopped'].includes(M.mode);UIS.chan=chanOn;
  set('UI',hero?rg:uiOn?(UIS.tile?tileSVG():'')+L.ui+L.tag:(chanOn?L.tag:'')+(UIS.early&&!['count','leap','rec','intro','rewind'].includes(M.mode)?tileSVG():''));   /* 19 Dec: once the rainbow is built, CHANNELS is always there (it went missing on iPad) */
  if(BASE.tag){BASE.tag='';BASE.dirty=true}
  set('TOP',litSVG());drawBuddies();loop()}
// ---------- buddies: built once, then only nudged (idle wiggles on 2s, reactions when tapped) ----------
let budsBuilt='';const BUD={react:{},faceOv:{}};
/* 17 Dec draft: the old take POOFS away piece by piece: each puff hides the sound bars under it, and each buddy vanishes in its own puff */
function budsHidden(){return FRESHOPEN||['intro','hero','rec','stopped','count','leap'].includes(M.mode)}
// Visibility gate for the seated Buddy layer: sing-back keeps each Buddy hidden until arrived[i] is true.
// The temporary in-flight pop-up/rainbow travel is drawn separately through fx; BUD.list is only the seated layer.
function drawBuddies(){if(budsHidden()){BUD.list=[];for(let i=0;i<8;i++){imgHide('b'+i);imgHide('bb'+i)}budsBuilt='';return}
  BUD.list=[];for(let i=0;i<8;i++){if(i>=S.pads.length||(arrived&&!arrived[i])){imgHide('b'+i);imgHide('bb'+i);continue}
    const ov=BUD.faceOv[i],[e0,m0]=budFaceKeys(i),sp=budSpriteSp(colOf(i),L.bud,ov?ov[0]:e0,ov?ov[1]:m0);BUD.list.push([i,sp]);
    const fav=typeof libHas==='function'&&libHas(i)&&!(badgePop[i]&&now()-badgePop[i]<.3);const q=L.bud/52,[x,y]=L.slots[i];
    if(fav)imgAt('bb'+i,sprite('badge|'+q,badgeSVG(0,0,q),-8*q,-52*q,60*q,60*q,pxu*1.5),x,y);else imgHide('bb'+i)}
  animBuddies(now(),true)}
function animBuddies(t,force){if(!BUD.list)return;const tq=q12(t);if(!force&&BUD._t===tq&&!Object.keys(BUD.react).length)return;BUD._t=tq;const h=L.bud/2;
  for(const [i,sp] of BUD.list){const ph=i*1.7;let rot=3.5*Math.sin(tq*4.2+ph),sx=1+.035*Math.sin(tq*6.3+ph),sy=1-.035*Math.sin(tq*6.3+ph),dy=0;
    const r=BUD.react[i];
    if(r){const v=t-r.t0,u=v<.06?v:q12(v),A=r.amp??1;  // tap: squash, pop up, land squash, wobble settle (acting on 2s, but the pop starts the frame you tap)
      if(u<.07){sx=1+.28*A;sy=1-.28*A;rot=0}
      else if(u<.24){const k=(u-.07)/.17;sx=1-.14*A;sy=1+.2*A;dy=-16*A*Math.sin(Math.PI*k)*(L.bud/52);rot=(r.side||1)*6*A*Math.sin(Math.PI*k)}
      else if(u<.32){sx=1+.18*A;sy=1-.16*A;rot=0}
      else if(u<.62){const k=(u-.32)/.3,w=Math.cos(Math.PI*k*2.5)*(1-k)*A;sx=1+.08*w;sy=1-.09*w;rot=0}
      else delete BUD.react[i]}
    const [x,y]=L.slots[i];
    // a row lifted right above them: they hunker down out of its way (feet stay put), then pop back up when it lands
    {const ex=LF.on&&(BUL.held||BUL.ant>0||BUL.rel)?liftExtent():null;let want=0;if(ex&&ex.y0<y&&x>ex.x0-h&&x<ex.x1+h){const vb=LF.y+62*(L.k||1)*Math.max(LF.w[0],LF.w[LF.N>>1],LF.w[LF.N])+4*(L.k||1);want=Math.max(0,Math.min(.24,(vb-(y-h))/(2*h)))}
      BUD.duck=BUD.duck||{};const d0=BUD.duck[i]||0,d=d0+(want-d0)*(want>d0?.6:.35);BUD.duck[i]=d<.004?0:d;if(d>.004){sy*=1-d;sx*=1+.55*d;rot*=1-d}}
    if(POOF.buds[i]){imgHide('b'+i);imgHide('bb'+i)}else imgAt('b'+i,sp,x,y+dy,{px:0,py:h,rot,sx,sy})}}
// Snapshot the full seated-Buddy image path. Click/VFX/audio are independent and can work even when this layer fails.
function buddyRenderSnapshot(){const globalHidden=budsHidden(),items=[];
  for(let i=0;i<Math.min(8,S.pads.length);i++){
    const ov=BUD.faceOv[i],[e0,m0]=budFaceKeys(i),ek=ov?ov[0]:e0,mk=ov?ov[1]:m0,
      key='t'+(colOf(i)%8)+'|'+ek+'|'+mk+'|'+L.bud,el=IMG['b'+i],cs=el?getComputedStyle(el):null,r=el?el.getBoundingClientRect():null,
      spriteStatus=SPR[key]?'loaded':sprWait[key]?'pending':sprState[key]||'not-requested',
      visible=!!(el&&cs&&cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity)>0&&r&&r.width>0&&r.height>0&&el.complete&&el.naturalWidth>0);
    items.push({i,globalHidden,mode:M.mode,fresh:FRESHOPEN,arrived:arrived?!!arrived[i]:null,poof:!!POOF.buds[i],listed:!!(BUD.list||[]).some(v=>v[0]===i),sprite:spriteStatus,element:!!el,display:el?el.style.display:'no-element',complete:!!(el&&el.complete),naturalWidth:el?el.naturalWidth:0,visible});
  }
  return {mode:M.mode,fresh:FRESHOPEN,globalHidden,renderList:BUD.list?BUD.list.length:0,poofHidden:items.filter(x=>x.poof).length,
    spriteLoaded:items.filter(x=>x.sprite==='loaded').length,spritePending:items.filter(x=>x.sprite==='pending').length,
    spriteErrors:items.filter(x=>x.sprite==='error'||x.sprite==='font-blocked').length,imageVisible:items.filter(x=>x.visible).length,items};
}
// tap a buddy: it plays, reacts and sings with an open mouth while its sound plays
let pokeN=0;function lipSync(i){const b=bufs[i];if(!b)return;const syl=syllables(b),n=++pokeN;SYLF.buf=null;if(!syl.length)react('giggle',500);syl.forEach((t,k)=>setTimeout(()=>{if(n!==pokeN)return;const nx=k<syl.length-1?syl[k+1]-t:Math.max(.25,b.duration-t);sayFace(sylFace(b,syl,k,false),Math.min(.7,nx))},t*1000))}
function poke(i){if(i>=S.pads.length)return;hit(i);const b=bufs[i],col=COLORS[colOf(i)][0],[x,y]=L.slots[i];
  BUD.react[i]={t0:now(),side:Math.random()<.5?-1:1};BUD.faceOv[i]=['squeeze','O'];drawBuddies();shock(x,y,.4,1400,i);burst(x,y,L.bud*.6,L.bud*1.15,9,.4,Math.random()*6);
  addFx(.4,k=>ring(x,y,L.bud*.55+30*eout(k)*(L.bud/52),col,4*(1-k)+.6,(1-k)*.9));
  lipSync(i)
  clearTimeout(BUD['to'+i]);BUD['to'+i]=setTimeout(()=>{delete BUD.faceOv[i];drawBuddies()},Math.max(350,(b?b.duration:.4)*1000));loop()}
function shock(x0,y0,amp=.6,speed=1600,skip){if(budsHidden())return;S.pads.forEach((_,i)=>{if(i>=8||i===skip)return;const [x,y]=L.slots[i],d=Math.hypot(x-x0,y-y0),a=amp*Math.max(0,1-d/(520*L.bud/52));
    if(a>.12)setTimeout(()=>{BUD.react[i]={t0:now(),side:x<x0?-1:1,amp:a};loop()},d/speed*1000)});
  const dm=Math.hypot(L.mic.x-x0,L.mic.y-y0),am=amp*Math.max(0,1-dm/700);if(am>.15&&M.mode==='rest')setTimeout(()=>{M.hop=q12(now());M.hopA=am;loop()},dm/speed*1000)}
const badgePop={};
// favourite badge (approved 15 Dec): pink heart with a cream rim and a soft pink glow, overlapping the buddy's top-right corner
function badgeSVG(x,y,q,k=1){const bx=x+22*q,by=y-22*q,s=.84*q*k;return `<g><ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(14.5*q*k*1.25).toFixed(1)}" ry="${(8*q*k*1.4).toFixed(1)}" fill="${PK}" opacity=".22"/><ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(14.5*q*k).toFixed(1)}" ry="${(8*q*k).toFixed(1)}" fill="${PK}" opacity=".3"/><path d="${HP}" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${s.toFixed(3)})" fill="${PK}" stroke="#FFF3F8" stroke-width="${(1.3/Math.max(.01,s)).toFixed(2)}"/></g>`}
function popBadge(i){badgePop[i]=now();const [x,y]=L.slots[i],q=L.bud/52;addFx(.3,k=>badgeSVG(x,y,q,Math.max(.01,outback(k,2.4))));setTimeout(()=>{budsBuilt='';drawBuddies()},320)}
function placeBubble(txt,s){const hero=M.mode==='hero'||M.mode==='intro',B=hero?heroB():L.bubble;if(!txt){imgHide('bub');return}
  const defs=screenGrad('bubG',`scale(${(1/L.bs).toFixed(4)}) translate(${(-B.x).toFixed(1)} ${(-B.y).toFixed(1)})`);
  const sp=sprite('bub2|'+txt+'|'+(hero?'h':'n')+'|'+L.W+'|'+pxu.toFixed(2),bubbleSVG(txt,1,0,0,hero),-30,-30,210,106,pxu*L.bs,defs);if(!sp){imgHide('bub');return}
  const q_=txt==='AGAIN?',el=imgAt('bub',sp,B.x,B.y,{s:L.bs*s*(q_?.8:1),px:89*L.bs,py:(hero?57:23)*L.bs});if(el&&el.style)el.style.opacity=q_?'.5':''}   // 17 Dec beat 11: AGAIN? is there but quiet (smaller, dimmer)
function micReady(){return !!(micBodyCrisp()&&micBodyGlow()&&micCrispSprite(face)&&micGlowSprite(face))}
// ---------- his reactions: a face for every moment, never stuck on one ----------
// react(id,ms) shows a face for a moment; otherwise the mode picks: Tap me on the start screen, the three listening faces in turn
// while recording, Rest / Rest-ready (just after you did something) with blinks, Sleepy if left alone
const FXF={id:null,until:0},MOOD={lastInt:0,blinkAt:0};
// 16 Dec: he was yelling at everything. Big open mouths are rare now: most reactions swap to small-mouth versions,
// and a real laugh happens only now and then, with a written HA HA!
const CALMF={eee:'rest_ready',giggle:'p_happy_ee',yay:'s_finish',singing:'p_bean_oh',wow:'curious',love:'love_s'};let lastHa=-99;
function haha(){const m=L.mic,x=m.x+70*L.k,y=m.y-40*L.k;addFx(1,q=>{const e=eout(Math.min(1,q*3)),o=q<.7?1:1-(q-.7)/.3;return `<g transform="translate(${x.toFixed(1)} ${(y-18*q).toFixed(1)}) rotate(-8) scale(${(.6+.4*e).toFixed(3)})" opacity="${o.toFixed(2)}"><text font-family="EPSpartan" font-size="${(26*L.k).toFixed(1)}" fill="${YE}" stroke="#1E1D20" stroke-width="${(5*L.k).toFixed(1)}" paint-order="stroke" letter-spacing="1">HA HA!</text></g>`})}
function react(id,ms=800){if(id==='laugh'){if(now()-lastHa>6&&Math.random()<.3){lastHa=now();haha()}else id='p_happy_ah'}else if(CALMF[id])id=CALMF[id];if(!D.MICF[id])return;const t_=now();if(FXF.id&&FXF.id!==id&&t_-(FXF.since||0)<.26&&id!=='s_bop2'&&!id.startsWith('p_'))return;if(FXF.id!==id)FXF.since=t_;FXF.id=id;FXF.until=now()+ms/1000;MOOD.lastInt=now();loop()}
function wake(){const t=now(),was=M.mode==='rest'&&t-MOOD.lastInt>25;MOOD.lastInt=t;if(was)react('curious',700)}
function blinkOr(t,id){if(!MOOD.blinkAt)MOOD.blinkAt=t+3;if(t>MOOD.blinkAt){if(t<MOOD.blinkAt+.13)return 'blink';MOOD.blinkAt=t+2.5+Math.random()*3.5}return id}
function moodFace(t,base){if(FXF.id&&t<FXF.until)return FXF.id;FXF.id=null;
  if(M.mode==='hero')return blinkOr(t,'tapme');
  if(M.mode==='rec'){const v=LIVE.level||0,want=D.MICF.p_bean_oh&&v>.55?'p_bean_oh':D.MICF.p_bean_oo&&v>.28?'p_bean_oo':['listen1','listen2','listen3'][Math.floor(t/1.4)%3];if(!LIVE.mf||t-LIVE.mfT>.18){if(want!==LIVE.mf){LIVE.mf=want;LIVE.mfT=t}}return LIVE.mf}   // each mouth shape holds at least .18 s so he doesn't twitch   // 17 Dec: he mouths along with the voice
  if(M.mode==='count')return 'ready';
  if(M.mode==='rest'&&base==='happy'){const idle=t-MOOD.lastInt;if(idle>25)return 'sleepy';return blinkOr(t,idle<4?'rest_ready':'rest')}
  return base}
// what a syllable sounds like decides his mouth (beatbox faces, 15 Dec): kick = bop, hiss = hi-hat, click = snare, loud = belt,
// low / high hum = low / high note; otherwise a sing-along face, never the same one twice in a row
// SING-BACK MOUTHS (16 Dec): he lip-syncs with the small approved phoneme mouths (mouth chart v2), not the big shouting faces.
// The MOUTH follows each syllable; the EYES are picked once per sound and hold (eyes change far less often than the mouth).
const PH=(()=>{const L_='#F3C48A',T_='#FF8FC0',my=20,S_=(d,w=6.5)=>`<path d="${d}" stroke="${L_}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,F_=(d,c=L_)=>`<path d="${d}" fill="${c}"/>`,
  bean=x=>`<ellipse cx="${x}" cy="0" rx="10" ry="16" fill="${L_}"/>`,
  drop=(y,w,h)=>`<path d="M${-w} ${y} q${w*.33} -5 ${w*.66} 0 q${w*.17} -5 ${w*.34} -1 q${w*.17} -4 ${w*.34} 1 q${w*.33} -5 ${w*.66} 0 V${y+h-w} a${w} ${w} 0 0 1 ${-2*w} 0z" fill="${T_}" stroke="${L_}" stroke-width="4" stroke-linejoin="round"/>`;
  const E={bean:bean(-36)+bean(36),happy:[-1,1].map(g=>S_(`M${g*44} -4 q${-g*10} -12 ${-g*20} 0`,7)).join(''),dreamy:[-1,1].map(g=>S_(`M${g*46} -2 q${-g*12} 10 ${-g*24} 0`,6.5)).join('')};
  const Mo={rest:S_(`M-7 ${my-3} q2 9 8 8 q6 -1 6 -10`),m:S_(`M-14 ${my-4} q0 9 7 9 q7 0 7 -7 q0 7 7 7 q7 0 7 -9`),b:S_(`M-3 ${my-10} q11 2 3 9 q9 4 -3 10`,6),
    ee:F_(`M-14 ${my-5} h28 q-2 10 -14 10 q-12 0 -14 -10z`),ah:F_(`M-10 ${my-6} h20 v8 a10 10 0 0 1 -20 0z`)+F_(`M-6 ${my+6} q6 -5 12 0 q-6 5 -12 0z`,T_),
    oh:`<ellipse cx="0" cy="${my+2}" rx="7.5" ry="10" fill="${L_}"/>`,oo:`<ellipse cx="0" cy="${my}" rx="5.5" ry="6.5" fill="none" stroke="${L_}" stroke-width="5"/>`,
    k:F_(`M-10 ${my-6} h20 l-10 14z`),ts:S_(`M-11 ${my} h22`,6),f:S_(`M-15 ${my} q4 -6 7.5 0 q3.5 6 7.5 0 q4 -6 7.5 0 q3.5 6 7.5 0`,5),l:drop(my-6,9,22)};
  for(const e in E)for(const m in Mo)D.MICF['p_'+e+'_'+m]=E[e]+Mo[m];return {E:Object.keys(E),M:Object.keys(Mo)}})();
const SYLF={last:'',eyes:'bean',buf:null};
D.MICF.sing=D.MICF.p_bean_rest;if(D.MICF.s_finish)D.MICF.cheer=D.MICF.s_finish;
D.MICF.love_s=[-36,36].map(x=>`<path transform="translate(${x} 2) scale(1.25)" d="M0 9 C-16 -2 -13 -15 -6 -15 C-2 -15 0 -12 0 -10 C0 -12 2 -15 6 -15 C13 -15 16 -2 0 9Z" fill="#FF4D8D"/>`).join('')+'<path d="M-8 26 q8 7 16 0" stroke="#F3C48A" stroke-width="5" fill="none" stroke-linecap="round"/>';
// eyes for one whole sound: punchy/loud -> happy ^ ^, soft and low -> dreamy, otherwise his round eyes
function soundEyes(buf,syl){const st=syl.map(s=>sylStats(buf,s)),n=st.length||1,att=st.reduce((a,q)=>a+q.att,0)/n,z=st.reduce((a,q)=>a+q.zcr,0)/n,r=Math.max(...st.map(q=>q.rms),0);
  return att>2.6||r>.35?'happy':(z<.04&&r<.12?'dreamy':'bean')}
function sylStats(buf,s){const d=buf.getChannelData(0),sr=buf.sampleRate,a=Math.floor(s*sr),n=Math.floor(.06*sr),p=Math.floor(.03*sr);let e=0,z=0,pe=0;
  for(let i=a;i<Math.min(d.length,a+n);i++){e+=d[i]*d[i];if(i>a&&(d[i]>=0)!==(d[i-1]>=0))z++}
  for(let i=Math.max(0,a-p);i<a;i++)pe+=d[i]*d[i];return {rms:Math.sqrt(e/n),zcr:z/n,att:Math.sqrt(e/n)/(Math.sqrt(pe/Math.max(1,Math.min(p,a)))+1e-4)}}
function sylFace(buf,syl,k,final){if(final)return 's_finish';
  if(SYLF.buf!==buf){SYLF.buf=buf;SYLF.eyes=soundEyes(buf,syl)}
  const st=syl.map(s=>sylStats(buf,s)),me=st[k],mx=Math.max(...st.map(q=>q.rms))||1,gap=k<syl.length-1?syl[k+1]-syl[k]:1;
  let m;if(me.zcr>.25)m='ts';else if(me.zcr>.16)m=me.att>2?'k':'f';else if(me.att>3&&me.zcr<.08)m=SYLF.last.endsWith('_b')?'m':'b';
  else if(gap<.18)m=['k','ts','oo'][k%3];else if(me.rms>.85*mx)m='ah';else if(me.zcr<.035)m=me.rms<.5*mx?'m':'oo';else if(me.zcr>.11)m='ee';else m=['oh','ah','l','oo'][k%4];
  let id='p_'+SYLF.eyes+'_'+m;if(id===SYLF.last)id='p_'+SYLF.eyes+'_'+(m==='oh'?'oo':m==='ah'?'oh':'rest');SYLF.last=id;return id}
function sayFace(id,hold){if(id.startsWith('p_')){react(id,Math.min(hold,.32)*1000);if(hold>.42)setTimeout(()=>{if(FXF.id===id)react('p_'+SYLF.eyes+'_rest',(hold-.32)*1000)},320);return}if(id==='bop'){react('s_bop1',90);setTimeout(()=>react('s_bop2',Math.max(150,hold*1000-90)),90)}else react(id,hold*1000)}
function micPose(t){const c=L.mic;let x=c.x,y=c.y,s=c.s,sx=1,sy=1,rot=0,f=face;
  if(M.mode==='intro'&&M.dest==='mic')return jumpPose(t);
  if(M.mode==='intro'){const F0=M.from,H=L.hero,u=q12(t-M.t0);  // the small hop: squash, pop up growing, bouncy squash landing, settle
    /* RESTORED 17 Dec to the approved 15 Dec values (a 15 Dec fix for 'head keeps shifting oval/round AT REST' had also cut this one-time hop) */if(u<.17){const k=u/.17;return {x:F0.x,y:F0.y,s:F0.s,sx:1+.1*k,sy:1-.13*k,rot:0,f:'happy'}}
    if(u<.5){const k=(u-.17)/.33,e=eout(k);return {x:F0.x+(H.x-F0.x)*e,y:F0.y+(H.y-F0.y)*e-50*Math.sin(Math.PI*k),s:F0.s+(H.s-F0.s)*e,sx:.93,sy:1.09,rot:-3*Math.sin(Math.PI*k),f:'happy'}}
    const k=(u-.5)/.5,w=Math.cos(Math.PI*Math.min(1,k)*2.5)*(1-Math.min(1,k));return {x:H.x,y:H.y,s:H.s,sx:1+.1*w,sy:1-.12*w,rot:0,f:'happy'}}
  if(M.mode==='hero'){const H=L.hero;x=H.x;y=H.y;s=H.s;const b=Math.sin(q12(t)*3.2);y+=-4*Math.max(0,b)}   /* 17 Dec: no squash at rest, so his head stays one shape (15 Dec note) */
  if(M.mode==='leap'&&t-M.t0<1.05)return leapPose(t);
  if(M.mode==='rec'){const v=Math.min(1,LIVE.level),tq=q12(t);y-=v*6;rot=Math.sin(tq*37)*v*5;f='listen'}
  if(t-M.hop<.33){const k=(q12(t)-M.hop)/.33,A=M.hopA??1;y-=16*A*s/.36*Math.sin(Math.PI*k)}
  return {x,y,s,sx,sy,rot,f:moodFace(t,f)}}
let safeProbe=null;function safeTop(){if(!safeProbe){safeProbe=document.createElement('div');safeProbe.style.cssText='position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';document.body.appendChild(safeProbe)}return ((safeProbe.offsetHeight||0)-FIT.oy)/FIT.s}
// 17 Dec beat 5: pop jump (boot) -> small compression -> BIG jump with real hang time out to his spot (head round, body squashes)
const JMP={c:.1,f:.74,e:1.02};   /* 17 Dec 14:39: snappier (was .16/1.06/1.46) */
function jumpAt(t){const F0=M.from,C=L.mic,u=t-M.t0;
  if(u<JMP.c){const k=eout(u/JMP.c);return {x:F0.x,y:F0.y,s:F0.s,sx:1,sy:1,bx:1+.12*k,by:1-.16*k,rot:0,f:'happy'}}
  if(u<JMP.f){const k0=(u-JMP.c)/(JMP.f-JMP.c),k=k0+.88*Math.sin(2*Math.PI*k0)/(2*Math.PI),   /* 17 Dec 14:39 more contrast: he SHOOTS up, hangs at the top, then SNAPS down (speed 1.9x at take-off and landing, 0.12x at the top) */
      e=k,arc=Math.max(70,Math.min(210,F0.y-120*F0.s-Math.max(0,safeTop())));
    return {x:F0.x+(C.x-F0.x)*e,y:F0.y+(C.y-F0.y)*e-arc*Math.sin(Math.PI*k),s:F0.s+(C.s-F0.s)*e,sx:1,sy:1,bx:.82+.18*Math.min(1,k*1.6),by:1.38-.38*Math.min(1,k*1.6),rot:-14*Math.sin(Math.PI*k),f:'happy'}}
  const k=(u-JMP.f)/(JMP.e-JMP.f),w=Math.sin(Math.PI*Math.min(1,k)*2.2)*(1-Math.min(1,k));return {x:C.x,y:C.y,s:C.s,sx:1,sy:1,bx:1+.22*w,by:1-.28*w,rot:0,f:'happy'}}
function jumpPose(t){const tq=q12(t-M.t0)+M.t0,p=jumpAt(tq),u=tq-M.t0;
  if(u>JMP.c&&u<JMP.f){const q=jumpAt(tq-1/24);p.mb=[p.x-q.x,p.y-q.y]}   // motion for the blur trail
  return p}
function leapPose(t){const H=L.hero,C=L.mic,u=q12(t-M.t0);  // APPROVED 14 Dec: wind-up squash + shake, stretched launch, shrinking arc, squash landing + settle
  /* 17 Dec push: your tap squashes him on the very first frame (handle only, head stays round), he shakes, then springs */
  if(u<.25){const k=Math.min(1,.55+u/.25*.45);return {x:H.x+Math.sin(u*90)*4*k,y:H.y,s:H.s,sx:1,sy:1,bx:1+.26*k,by:1-.34*k,rot:Math.sin(u*70)*3*k,f:'happy'}}
  // launch: stretched, then rounds out; he shrinks evenly along the whole arc (no snap in the first frames)
  if(u<.7){const k=(u-.25)/.45,e=eout(k),es=ease(k),ym=H.y+(C.y-H.y)*.75,sm=H.s+(C.s-H.s)*.75,arc=Math.max(30,Math.min(150,ym-105*sm-Math.max(0,safeTop())-8));
    return {x:H.x+(C.x-H.x)*e,y:H.y+(C.y-H.y)*ease(k)-arc*Math.sin(Math.PI*Math.pow(k,.8))*(1-.25*k),s:H.s+(C.s-H.s)*es,sx:1,sy:1,bx:.8+.2*eout(k),by:1.45-.45*eout(k),rot:-12*Math.sin(Math.PI*k),f:'happy'}}
  // landing: a softer squash than the first version (note: 'lands too hard'), then a stretch-settle
  const k=(u-.7)/.35,w=Math.sin(Math.PI*Math.min(1,k)*2.2)*(1-Math.min(1,k));return {x:C.x,y:C.y,s:C.s,sx:1,sy:1,bx:1+.22*w,by:1-.28*w,rot:0,f:'happy'}}
let raf=0,crackN=-1,heroPulse=-1;const FLOW={busy:false};
const FT={cur:null,prev:null,t:-9,out:0,F:{sx:1,sy:1}},ECHO=[];
function faceNow(t,f){if(FT.cur==null)FT.cur=f;
  if(f!==FT.cur){const snap=f==='blink'||FT.cur==='blink'||['intro','leap'].includes(M.mode);FT.prev=FT.cur;FT.cur=f;FT.t=snap?-9:t;FT.out=/^(s_bop|p_)/.test(f)?0:.06;FT.amp=/^p_/.test(f)&&/^p_/.test(FT.prev||'')?.12:.45}
  const u=t-FT.t,IN=.26;
  if(u<FT.out){const k=u/FT.out;FT.F={sx:1+.16*k,sy:1-.45*k};return FT.prev}
  if(u<FT.out+IN){const k=(u-FT.out)/IN,w=(FT.amp||.45)*Math.exp(-3.5*k)*Math.cos(Math.PI*2.5*k);FT.F={sx:1+.4*w,sy:1-w};return FT.cur}
  FT.F={sx:1,sy:1};return FT.cur}
function echo(v=1){ECHO.push({t:now(),v});if(ECHO.length>4)ECHO.shift();loop()}
function micFX(t){while(ECHO.length&&t-ECHO[0].t>.8)ECHO.shift();
  return {gk:M.mode==='rec'?Math.min(1,LIVE.level*1.1):0,echo:ECHO.map(e=>[Math.round((t-e.t)/.8*24)/24,e.v])}}
// ---------- HITCH METER (17 Dec): hidden; tap the top-left corner 5 times fast (or open with ?perf) ----------
// Logs every slow frame on the phone with what was going on, so speed fixes are aimed at what the device actually struggles with.
const PERF={on:false,last:0,ph:{},log:[],n:0,sum:0,frames:0,t0:0,lastTouch:0,lastTouchType:'',el:null,
  mark(k){const n=performance.now();this.ph[k]=(this.ph[k]||0)+(n-this.t0);this.t0=n},
  begin(){const a=performance.now(),gap=this.last?a-this.last:16.7;this.last=a;this.t0=a;this.ph={};this.frames++;this.gapNow=gap;return a},
  end(a){const work=performance.now()-a,gap=this.gapNow;this.sum+=work;
    const known=Object.values(this.ph).reduce((x,y)=>x+y,0);this.ph.rest=Math.max(0,work-known);
    if(gap>34&&gap<1500){this.n++;const e={at:+(a/1000).toFixed(2),gap:Math.round(gap),work:+work.toFixed(1),ph:Object.fromEntries(Object.entries(this.ph).filter(([k,v])=>v>.5).map(([k,v])=>[k,+v.toFixed(1)])),
        mode:M.mode,lift:BUL.held?'held':BUL.rel?'letgo':BUL.ant>0?'start':'',fx:fx.length,poof:PFX.length,lib:!!(window.CRTLIB&&CRTLIB.isOpen&&CRTLIB.isOpen()),touch:this.lastTouchType?`${this.lastTouchType} ${Math.round(a-this.lastTouch)}ms ago`:'',busyOutside:Math.round(gap-work-16.7),picturesBuilt:PERF.built||0};PERF.built=0;
      this.log.push(e);if(this.log.length>400)this.log.shift()}
    if(this.on&&this.frames%15===0)this.show()},
  show(){if(!this.el){const d=document.createElement('div');d.style.cssText='position:fixed;left:6px;top:calc(env(safe-area-inset-top) + 4px);z-index:2147483646;font:600 11px/1.3 -apple-system,monospace;color:#FFF3DC;background:rgba(0,0,0,.72);padding:5px 7px;border-radius:7px;pointer-events:auto';
      d.innerHTML='<span id="pfT"></span><br><button id="pfC" style="font:inherit;margin-top:3px;background:#3a3036;color:#FFF3DC;border:0;border-radius:5px;padding:3px 7px">Send log</button> <button id="pfX" style="font:inherit;background:#3a3036;color:#FFF3DC;border:0;border-radius:5px;padding:3px 7px">Clear</button> <button id="pfH" style="font:inherit;background:#3a3036;color:#FFF3DC;border:0;border-radius:5px;padding:3px 7px">Hide</button> <button id="pfD" style="font:inherit;background:#3a3036;color:#FFF3DC;border:0;border-radius:5px;padding:3px 7px"></button> <button id="pfF" style="font:inherit;background:#2f5a6a;color:#FFF3DC;border:0;border-radius:5px;padding:3px 7px"></button><br><button id="pfT2" style="font:inherit;margin-top:3px;background:#7a3a52;color:#FFF3DC;border:0;border-radius:5px;padding:3px 7px">Run test</button> <span id="pfS"></span>';document.body.appendChild(d);this.el=d;
      d.addEventListener('pointerdown',e=>e.stopPropagation(),true);
      {try{window.EPREC&&EPREC.restart()}catch(e){}}{const pf=d.querySelector('#pfF'),R=document.documentElement,lb=()=>{pf.textContent='Fill: '+(R.classList.contains('fillb')?'B':'A')};lb();
        pf.onclick=()=>{const b=!R.classList.contains('fillb');R.classList.toggle('fillb',b);try{localStorage.setItem('ep_fill',b?'b':'a')}catch(e){}lb();dispatchEvent(new Event('resize'))}}   // 17 Dec: strip test, flips live
      d.querySelector('#pfC').onclick=()=>this.send();d.querySelector('#pfX').onclick=()=>{this.log=[];this.n=0};d.querySelector('#pfH').onclick=()=>this.toggle(false);
      const pd=d.querySelector('#pfD'),lab=()=>{pd.textContent=dprCap()===2?'Layers: 2x':'Layers: 3x'};lab();pd.onclick=()=>{this.setLayers(dprCap()===2?3:2);lab();this.log=[];this.n=0;this.frames=0;this.sum=0};
      d.querySelector('#pfT2').onclick=()=>{if(!this.testing)this.runTest()}}
    this.el.style.display='';const avg=this.sum/Math.max(1,this.frames);this.el.querySelector('#pfT').textContent=`HITCH METER · ${this.n} slow frames · avg work ${avg.toFixed(1)}ms`;},
  setLayers(n){try{localStorage.setItem('ep_dpr2',n===2?'1':'')}catch(e){}fitLayers();micLast='';micBG=null;micBox=null;bowBG=null;renderBulge._key=null;if(partsPic.c)partsPic.c.key=null;BASE.dirty=true;drawStatic();loop()},
  // ONE-TAP SELF-TEST (17 Dec): plays the same short routine under each setting and reports how smooth each one was.
  // Your recording is never changed: saving is switched off during the test and every part is put back exactly as it was.
  async runTest(){const st=t=>{const e=this.el&&this.el.querySelector('#pfS');if(e)e.textContent=t};
    if(M.mode!=='rest'||!S.take||!S.pads.some(p=>!p.lib)||(window.CRTLIB&&CRTLIB.isOpen&&CRTLIB.isOpen())){st('Open Record with a recording on the rainbow first');return}
    this.testing=true;const keepPads=JSON.stringify(S.pads),keepUndo=(typeof undoStack!=='undefined')?undoStack.length:0,realSave=window.save,keepLayers=dprCap();
    window.save=()=>{};const ov=[...root.querySelectorAll('.mask,.scan,.vig')];
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    let rec=null;const tick=t=>{if(rec){if(rec.last)rec.gaps.push([rec.step,t-rec.last]);rec.last=t}if(this.testing)requestAnimationFrame(tick)};requestAnimationFrame(tick);
    const scr=(x,y)=>{const r=root.getBoundingClientRect();return [r.left+FIT.ox+x*FIT.s,r.top+FIT.oy+y*FIT.s]};
    const ev=(type,x,y)=>{const [cx,cy]=scr(x,y);root.dispatchEvent(new PointerEvent(type,{clientX:cx,clientY:cy,bubbles:true,cancelable:true,pointerId:77,pointerType:'touch',isPrimary:true}))};
    const parts=S.pads.map((p,i)=>i).filter(i=>!S.pads[i].lib&&segsOf(i).length);
    const routine=async()=>{
      rec.step='idle';await sleep(2000);
      rec.step='tap buddies';for(let k=0;k<4;k++){const i=k%Math.min(4,S.pads.length),s=L.slots[i];if(s){ev('pointerdown',s[0],s[1]);await sleep(60);ev('pointerup',s[0],s[1])}await sleep(450)}await sleep(600);
      rec.step='lift + drag a part';{const i=parts[0],g=segsOf(i)[0],x=Math.max(g.xa,g.xb),y=g.cy;ev('pointerdown',x,y);await sleep(500);for(let k=0;k<24;k++){ev('pointermove',x+Math.sin(k/3)*18,y);await sleep(50)}ev('pointerup',x,y);await sleep(700);letGo();await sleep(900)}
      rec.step='cloud burst';try{window.CRT.dbgPoof()}catch(e){}await sleep(2200);
      rec.step='idle';await sleep(800)};
    const hideL=ids=>()=>ids.forEach(id=>{const e=document.getElementById(id);if(e){e._td=e.style.visibility;e.style.visibility='hidden';hid.push(e)}});const hid=[];
    /* 19 Dec: find WHICH layer makes drag + cloud burst slow on iPad: each run hides one drawing layer */
    const configs=[['Normal (3x)',()=>{}],['TV overlays off',()=>ov.forEach(e=>e.style.display='none')],['Effects off',()=>{this.noFx=true}],['Layers 2x',()=>this.setLayers(2)],
      ['Drag layer hidden',hideL(['crtBUL'])],['Cloud layer hidden',hideL(['crtPF'])],['Base layer hidden',hideL(['crtBASE'])],['Live+mic layers hidden',hideL(['crtLV','crtMICC'])],['Glow blends hidden',hideL(['crtBKS','crtFRS'])],['Shapes layer hidden',hideL(['crtDYN','crtS'])]];
    const res=[];
    try{this.setLayers(3);await sleep(1200);
      for(let c=0;c<configs.length;c++){const [name,on]=configs[c];st(`Testing ${c+1}/${configs.length}: ${name} - don't touch`);on();await sleep(700);rec={step:'',gaps:[],last:0};await routine();
        res.push([name,rec.gaps]);rec=null;ov.forEach(e=>e.style.display='');hid.splice(0).forEach(e=>e.style.visibility=e._td||'');this.noFx=false;this.setLayers(3);
        S.pads=JSON.parse(keepPads);try{rebuild();renderAll()}catch(e){}drawStatic();await sleep(900)}
    }catch(e){st('Test stopped: '+e.message)}
    finally{S.pads=JSON.parse(keepPads);if(typeof undoStack!=='undefined')undoStack.length=keepUndo;try{rebuild();renderAll()}catch(e){}window.save=realSave;this.setLayers(keepLayers);try{letGo()}catch(e){}drawStatic();this.testing=false}
    const sum=g=>{const v=g.map(x=>x[1]).sort((a,b)=>a-b),n=v.length||1,slow=v.filter(x=>x>34).length;return {n:v.length,avg:(v.reduce((a,b)=>a+b,0)/n).toFixed(1),p95:Math.round(v[Math.floor(n*.95)]||0),worst:Math.round(v[n-1]||0),slow:(100*slow/n).toFixed(1)}};
    let out=`Echo Pop self-test · ${new Date().toISOString()} · ${navigator.userAgent} · dpr ${devicePixelRatio} · ${innerWidth}x${innerHeight}\n(frame times in ms; 16.7 = smooth 60/s, 33 = 30/s; "slow" = frames over 34ms)\n`;
    for(const [name,g] of res){const a=sum(g);out+=`\n${name}: avg ${a.avg} · 95% under ${a.p95} · worst ${a.worst} · slow ${a.slow}% (${a.n} frames)\n`;
      for(const step of [...new Set(g.map(x=>x[0]))]){const b=sum(g.filter(x=>x[0]===step));out+=`   ${step.padEnd(20)} avg ${b.avg} · worst ${b.worst} · slow ${b.slow}%\n`}}
    this.report=out;window.__rep=out;st('Done - tap Send log');},
  toggle(on){this.on=on;try{localStorage.setItem('ep_perf',on?'1':'')}catch(e){}if(this.el)this.el.style.display=on?'':'none';if(on)this.show()},
  // 17 Dec: what Safari tells the page about the screen, to find the black strip at the bottom
  screenInfo(){const R=document.documentElement,q=(css)=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;width:1px;visibility:hidden;pointer-events:none;'+css;document.body.appendChild(d);const r=d.getBoundingClientRect();d.remove();return r},
      sa=q('top:0;height:env(safe-area-inset-top)').height,sb=q('bottom:0;height:env(safe-area-inset-bottom)').height,bot=q('bottom:0;height:1px').bottom,
      vh=k=>{try{return Math.round(q('top:0;height:100'+k).height)}catch(e){return '?'}},el=id=>{const e=document.getElementById(id);if(!e)return '-';const r=e.getBoundingClientRect();return Math.round(r.top)+'..'+Math.round(r.bottom)},
      vv=window.visualViewport;let sw='?';try{sw=(navigator.serviceWorker&&navigator.serviceWorker.controller&&navigator.serviceWorker.controller.scriptURL)||'none'}catch(e){}
    return `SCREEN · fill ${document.documentElement.classList.contains('fillb')?'B':'A'} · standalone ${navigator.standalone} · display-mode standalone ${matchMedia('(display-mode: standalone)').matches} · fullscreen ${matchMedia('(display-mode: fullscreen)').matches} · screen ${screen.width}x${screen.height} · inner ${innerWidth}x${innerHeight} · outer ${outerWidth}x${outerHeight} · visual ${vv?Math.round(vv.width)+'x'+Math.round(vv.height)+' at '+Math.round(vv.offsetTop):'-'} · html client ${R.clientWidth}x${R.clientHeight} · body ${document.body.clientHeight} · 100vh ${vh('vh')} · 100dvh ${vh('dvh')} · 100lvh ${vh('lvh')} · 100svh ${vh('svh')} · safe top ${sa} bottom ${sb} · fixed bottom edge at ${Math.round(bot)} · fullh class ${R.classList.contains('fullh')} --fullh ${getComputedStyle(R).getPropertyValue('--fullh')||'-'} · #crt ${el('crt')} · #fit ${el('fit')} · root ${root.clientWidth}x${root.clientHeight} · orientation ${screen.orientation?screen.orientation.type:'-'} · sw ${sw}`},
  text(){const ua=navigator.userAgent,hdr=`Echo Pop hitch log · ${new Date().toISOString()} · ${ua} · dpr ${devicePixelRatio} · layers ${FIT.dpr}x · ${innerWidth}x${innerHeight} · frames ${this.frames} · avg work ${(this.sum/Math.max(1,this.frames)).toFixed(1)}ms · slow ${this.n}`;
    return hdr+'\n'+this.log.map(e=>JSON.stringify(e)).join('\n')},
  async send(){const tx=(this.report?this.report+'\n\n':'')+this.screenInfo()+'\n\n'+(window.EPREC?EPREC.text()+'\n\n':'')+this.text();try{if(navigator.share){await navigator.share({title:'Echo Pop hitch log',text:tx});return}}catch(e){}try{await navigator.clipboard.writeText(tx);alertish('Hitch log copied')}catch(e){}}};
function alertish(m){try{bubble(m);setTimeout(()=>bubble(''),1500)}catch(e){}}
{let taps=[];addEventListener('pointerdown',e=>{PERF.lastTouch=performance.now();PERF.lastTouchType='down';if(e.clientX<120&&e.clientY<115){const n=performance.now();taps=taps.filter(x=>n-x<2000);taps.push(n);if(taps.length>=5){taps=[];PERF.toggle(!PERF.on)}}},true);
  addEventListener('pointerup',()=>{PERF.lastTouch=performance.now();PERF.lastTouchType='up'},true);addEventListener('pointermove',()=>{PERF.lastTouch=performance.now();PERF.lastTouchType='move'},true);
  try{if(/[?&]perf\b/.test(location.search)||localStorage.getItem('ep_perf'))setTimeout(()=>PERF.toggle(true),500)}catch(e){}}
function frame(){const _pa=PERF.begin();frameInner();PERF.end(_pa)}
function frameInner(){raf=0;if(root.classList.contains('hide'))return;const t=now();
  const lvOn=M.mode==='rec'||M.mode==='stopped'||CV.LV._keep;if(CV.LV._on!==lvOn){CV.LV._on=lvOn;CV.LV.style.display=lvOn?'':'none'}
  if(M.mode==='rec'||M.mode==='stopped')drawLive(t);else if(M.mode==='rewind')rewindFrame(t);else if(rbDirty)drawRB(rbWant);
  PERF.mark('start');composeBase(t);PERF.mark('base');renderBulge(t);PERF.mark('liftedRow');renderPoof(t);PERF.mark('poof');
  if(M.mode==='hero'&&!FLOW.busy){const n=Math.floor((t-heroT0)/1.5);if(n!==heroPulse&&t-heroT0>.6){heroPulse=n;const H=L.hero,cs=[BL,YE,OR];
      [0,1].forEach(j=>addFx(1.3,k=>k<j*.14?'':ring(H.x,H.y,(96+110*eout((k-j*.14)/(1-j*.14)))*H.s/.95,cs[(n+j)%3],4*(1-k)+1,.6*(1-k))));M.hop=q12(t);M.hopA=.25}}
  const p=micPose(t);placeMic(p.x,p.y,p.s,faceNow(t,p.f),p.sx,p.sy,p.rot,FT.F,micFX(t),p.bx??1,p.by??1,p.mb||null);if(CV.MICC.style.visibility==='hidden'&&micLast)CV.MICC.style.visibility='';
  {const u=M.mode==='leap'?q12(t-M.t0):-1,on=u>.2&&u<.78;let tr='',op='';
    if(on){const n=Math.floor(u*12);const r=k=>{const v=Math.sin(n*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
      tr=`translate(${((r(1)-.5)*7*FIT.s).toFixed(1)}px,${((r(2)-.5)*2*FIT.s).toFixed(1)}px)`;op=(.72+.28*r(3)).toFixed(2);
      if(crackN!==n){crackN=n;const x=p.x,y=p.y+80*p.s,w=(60+90*r(4))*p.s,yy=y+(r(5)-.5)*200*p.s;
        addFx(.28,k=>`<rect x="${(x-w/2-4).toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${(3*(1-k)+1).toFixed(1)}" fill="${BL}" opacity="${(.6*(1-k)).toFixed(2)}"/><rect x="${(x-w/2+4).toFixed(1)}" y="${(yy+2).toFixed(1)}" width="${w.toFixed(1)}" height="${(3*(1-k)+1).toFixed(1)}" fill="${OR}" opacity="${(.6*(1-k)).toFixed(2)}"/><rect x="${(x-w/2).toFixed(1)}" y="${(yy+1).toFixed(1)}" width="${w.toFixed(1)}" height="1.4" fill="#FFF3DC" opacity="${(.8*(1-k)).toFixed(2)}"/>`)}}
    if(CV.MICC._tr!==tr){CV.MICC._tr=tr;CV.MICC.style.transform=tr;CV.MICC.style.opacity=op}}if(M.mode==='hero'&&!micReady())loop();
  const bk=Math.min(1,(t-sayT)/.16),bs=bk>=1?'1':(.82+.18*ease(bk)+.1*Math.sin(Math.PI*bk)).toFixed(3);
  placeBubble(say,+bs)
  animBuddies(t);
  let o='',ob='',ofr='';fx=fx.filter(e=>{const k=(t-e.t0)/e.dur;if(k<0)return true;if(k>1)return false;if(e.back){let r='';try{r=e.draw(k,t)}catch(er){console.error(er);return false}const cut=r.indexOf('\u0001');if(cut<0)ob+=r;else{ob+=r.slice(0,cut);ofr+=r.slice(cut+1)}}else{try{o+=e.draw(k,t)}catch(er){console.error(er);return false}}return true});   // a broken effect is dropped, it never stops the whole screen
  if(PERF.noFx){o=ob=ofr=''}if(o||Lr.FX._h){Lr.FX.innerHTML=o;Lr.FX._h=o}if(ob||Lr.BK._h){Lr.BK.innerHTML=ob;Lr.BK._h=ob}if(ofr||Lr.FR._h){Lr.FR.innerHTML=ofr;Lr.FR._h=ofr}
  // SPEED (21:41): the two glow layers use a 'screen' blend, which makes the phone re-blend the whole screen under them; switch them off while empty
  PERF.mark('effects');{const sb=Lr.BK.ownerSVGElement,sf=Lr.FR.ownerSVGElement,vb=ob?'':'none',vf=ofr?'':'none';if(sb&&sb.style.display!==vb)sb.style.display=vb;if(sf&&sf.style.display!==vf)sf.style.display=vf}
  const sk=t-shake.t,closing=window.CRTLIB&&CRTLIB.S.st==='closing';
  if(!closing){const tr=sk<.3?`translate(${((Math.random()-.5)*2*shake.a*(1-sk/.3)*FIT.s).toFixed(1)}px,${((Math.random()-.5)*1.4*shake.a*(1-sk/.3)*FIT.s).toFixed(1)}px)`:'';if(W.style.transform!==tr)W.style.transform=tr}
  raf=requestAnimationFrame(frame)}   // keeps ticking while Record is on screen (idle acting); each layer only redraws when it changes
// the BOW (16 Dec, picked from the line sketch: style C, mid strength, mid spread): only the straight row you grab bows.
// ---------- LIFTED ROW (editing): the whole straight row comes forward as one ribbon (approved in the bow sketch, 16 Dec) ----------
// Tap a part: the row springs forward (overshoot + ring + ripple), every clip on it riding as one continuous strip; corners never move.
// Each end curls back under and runs behind into its elbow. It stays up while you edit. Let go (tap empty space or a buddy):
// a small swell, then a wave rolls DOWNSTREAM laying the row back into the rainbow (the start pins to its real place), and a pulse
// of light runs on toward the buddies. What it covers is dimmed (cut from the lifted shapes themselves, never a dark blob).
const BUL={on:false,held:false,k:0,v:0,ant:0,rel:false,relT:0,landed:true,lt:0,A:.9,row:null,noRB:false,R:70,sa:0,sb:0};
let bowBG=null;const LF={on:false};
function liftAt(p){const F=-.15+BUL.relT/.42*1.3,z=(p-F)/.09;return Math.max(0,Math.min(1,.5+.5*Math.tanh(z*1.6)))+.28*Math.exp(-z*z)*(F<1.1?1:0)}
function liftSet(){const r=BUL.row;if(!r){LF.on=false;return}const Lk=L.k||1,sg=Math.sign(r.x1-r.x0)||1,Lr=Math.abs(r.x1-r.x0),A=BUL.A,N=Math.max(2,Math.ceil(Lr));
  const w=new Float32Array(N+1),R=Math.max(-.12,Math.min(.12,.05*BUL.v))*A;
  for(let i=0;i<=N;i++){const p=i/N,u=p*2-1,c=Math.cos(Math.PI*u/2);w[i]=BUL.rel?1+A*liftAt(p):1+A*BUL.k+R*Math.cos(1.5*Math.PI*u)*c}
  let W0=0;for(let i=0;i<N;i++)W0+=(w[i]+w[i+1])/2;const eS=Math.max(w[0],w[N]),rr=12*Lk*Math.max(1,eS),cap=L.W-16*Lk-2*rr;
  const f2=W0>cap?Math.max(0,(cap-Lr)/(W0-Lr)):1;for(let i=0;i<=N;i++)w[i]=1+(w[i]-1)*f2;
  const X=new Float32Array(N+1);for(let i=0;i<N;i++)X[i+1]=X[i]+(w[i]+w[i+1])/2;const W=X[N]*Lr/N;for(let i=0;i<=N;i++)X[i]*=Lr/N;
  const xc=(r.x0+r.x1)/2,lC=Math.max(8*Lk+rr,Math.min(L.W-8*Lk-rr-W,xc-W/2)),lP=sg>0?r.x0:r.x0-W;
  const up=0,pin=Math.max(0,Math.min(1,1-(w[up]-1)/Math.max(.01,A))),wt=BUL.rel?pin:0;
  Object.assign(LF,{on:true,r,sg,N,Lr,w,X,W,left:lC+(lP-lC)*wt,y:r.y})}
function liftS(s){const t=Math.max(0,Math.min(LF.N,s/LF.Lr*LF.N)),i=Math.min(LF.N-1,Math.floor(t)),u=t-i;
  const Xc=LF.X[i]+(LF.X[i+1]-LF.X[i])*u,w=LF.w[i]+(LF.w[i+1]-LF.w[i])*u;return [LF.sg>0?LF.left+Xc:LF.left+LF.W-Xc,w]}
function bulgePt(px,py){if(!LF.on||Math.abs(py-LF.y)>110*(L.k||1))return [px,py,1];const s=LF.sg*(px-LF.r.x0);if(s<-.5||s>LF.Lr+.5)return [px,py,1];
  const [X,w]=liftS(s);return [X,LF.y+(py-LF.y)*w,w]}
function bulgeMap(x){const q=bulgePt(x,LF.on?LF.y:0);return [q[0],q[2]]}
function unmapX(X){if(!LF.on)return X;let lo=0,hi=LF.Lr;for(let k=0;k<30;k++){const m=(lo+hi)/2,q=liftS(m)[0];if((q<X)===(LF.sg>0))lo=m;else hi=m}return LF.r.x0+LF.sg*(lo+hi)/2}
function liftExtent(){if(!LF.on)return null;const a=liftS(0)[0],b=liftS(LF.Lr)[0],h=(70*(L.k||1))*Math.max(LF.w[0],LF.w[LF.N>>1],LF.w[LF.N]);return {x0:Math.min(a,b),x1:Math.max(a,b),y0:LF.y-h,y1:LF.y+h}}
function atL(d){const p=at(d);if(!LF.on||BUL.k<.01)return p;const q=bulgePt(p[0],p[1]);return [q[0],q[1]]}
function bulge(on,x,y){
  if(on){if(y!=null){const r=L.rows.reduce((b,q)=>Math.abs(q.y-y)<Math.abs(b.y-y)?q:b,L.rows[0]);
      // another row is up (or still landing): it finishes its let-go wave first, then this one rises (never snaps flat)
      if(r!==BUL.row&&BUL.row&&(BUL.ant>0||BUL.rel||(BUL.held&&BUL.k>.3))){if(BUL.held){BUL.ant=.11;BUL.landed=false}BUL.held=false;BUL.on=false;BUL.next={r};loop();return}
      if(r!==BUL.row){BUL.k=0;BUL.v=0}BUL.row=r}
    BUL.next=null;BUL.on=true;BUL.held=true;BUL.rel=false;BUL.ant=0}
  else{if(BUL.held&&BUL.k>.3&&!BUL.rel){BUL.ant=.11;BUL.landed=false}BUL.held=false;BUL.on=false}
  loop()}
function letGo(){BUL.next=null;bulge(false)}
function renderBulge(t){const c=CV.BUL,dt=Math.min(.05,Math.max(0,t-(BUL.lt||t)));BUL.lt=t;const x=c.getContext('2d');
  if(BUL.held){BUL.v+=(1-BUL.k)*200*dt;BUL.v*=Math.exp(-7*dt);BUL.k+=BUL.v*dt}
  else if(BUL.ant>0){BUL.ant-=dt;BUL.k+=(1.14-BUL.k)*Math.min(1,dt*28);BUL.v=0;if(BUL.ant<=0){BUL.rel=true;BUL.relT=0}}
  else if(BUL.rel){BUL.relT+=dt;BUL.k=1;if(BUL.relT>=.44&&!BUL.landed&&BUL.row){BUL.landed=true;landPulse(BUL.row)}if(BUL.relT>=.5){BUL.rel=false;BUL.k=0;if(BUL.next){BUL.row=BUL.next.r;BUL.next=null;BUL.v=0;BUL.on=BUL.held=true}}}
  else{BUL.v+=(0-BUL.k)*200*dt;BUL.v*=Math.exp(-20*dt);BUL.k=Math.max(0,BUL.k+BUL.v*dt)}
  const active=BUL.held||BUL.rel||BUL.ant>0||BUL.k>.004;
  if(!active){LF.on=false;if(c._used){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);c._used=0;c._band=null;/* 17 Dec memory: the lifted row's work pictures are only needed while a row is up */const C_=partsPic.cvs;if(C_){for(const k of ['box','bars'])if(C_[k]){C_[k].width=C_[k].height=0;delete C_[k]}if(partsPic.c){delete partsPic.c.ready.box;delete partsPic.c.ready.bars}}for(const n of ['fr','fb','sa','sb','q','cl','pt']){const o=renderBulge[n];if(o){o.width=o.height=0;delete renderBulge[n]}}renderBulge._key=null}return}
  c._used=1;liftSet();   // (frame() already ticks every frame on Record; never schedule a second chain here)
  // SPEED (21:41): once the row has settled while held, nothing in it changes; don't redraw the same picture every frame
  {const sig=[BUL.held,BUL.rel,BUL.k.toFixed(4),BUL.relT.toFixed(3),BUL.ant.toFixed(3),BUL.row&&BUL.row.y,BASE.ver,FIT.s,CV.LV._on].join('|');if(sig===c._sig&&!CV.LV._on)return;c._sig=sig}
  const d=FIT.dpr,S_=FIT.s*d,ox=FIT.ox*d,oy=FIT.oy*d,Lk=L.k||1,h=62*Lk,r=LF.r,y=r.y,sg=LF.sg,w0=L.lane[0],gp=L.lane[1],cols=[BL,YE,OR],srcs=[CV.BASE];if(CV.LV._on)srcs.push(CV.LV);
  // all the work happens in a band around the row (much cheaper than the whole screen)
  const hb=h*Math.max(LF.w[0],LF.w[LF.N>>1],LF.w[LF.N])+34*Lk,Y0=Math.max(0,Math.floor(oy+(y-hb)*S_)),HH=Math.min(c.height-Y0,Math.ceil(2*hb*S_));
  const ex0=Math.min(liftS(0)[0],liftS(LF.Lr)[0],r.x0,r.x1)-50*Lk,ex1=Math.max(liftS(0)[0],liftS(LF.Lr)[0],r.x0,r.x1)+50*Lk,XA=Math.max(0,Math.floor(ox+ex0*S_)),XW=Math.max(1,Math.min(c.width,Math.ceil(ox+ex1*S_))-XA);
  const mk=(n,wd,ht,exact)=>{let o=renderBulge[n];if(!o){o=renderBulge[n]=document.createElement('canvas')}   // SPEED: work canvases only ever grow (resizing one every frame was the big cost on the phone)
    if(exact?(o.width!==wd||o.height!==ht):(o.width<wd||o.height<ht||o.width>wd*1.5)){o.width=exact?wd:wd;o.height=exact?ht:Math.ceil(ht*1.25/32)*32}return o};
  // SPEED (17 Dec hitch log): the rainbow + boxes of the lifted row end up as chunky 3-point pixels anyway, so draw them straight at that size (~80x fewer pixels than full res)
  const PXq=3*FIT.s*d,QW=Math.ceil(c.width/PXq),QH=Math.max(1,Math.ceil(HH/PXq)),kxq=c.width/QW,kyq=HH/QH;
  const FRc=mk('fr',QW,QH,1),fx=FRc.getContext('2d');fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,FRc.width,FRc.height);fx.setTransform(S_/kxq,0,0,S_/kyq,ox/kxq,(oy-Y0)/kyq);
  const yo=k=>-(1-k)*(w0+gp)*sg,dk=(hex,f)=>{const n=parseInt(hex.slice(1),16);return `rgb(${(n>>16&255)*f|0},${(n>>8&255)*f|0},${(n&255)*f|0})`};
  const ribbon=(pts,fill,blur)=>{for(let k=0;k<3;k++){const L_=[],R_=[];pts.forEach(([px,dy,sc])=>{L_.push([px,y+dy+(yo(k)-w0/2)*sc]);R_.push([px,y+dy+(yo(k)+w0/2)*sc])});
    fx.beginPath();L_.forEach((q,i)=>i?fx.lineTo(q[0],q[1]):fx.moveTo(q[0],q[1]));for(let i=R_.length-1;i>=0;i--)fx.lineTo(R_[i][0],R_[i][1]);fx.closePath();
    const f=fill(k);fx.fillStyle=f;if(blur){fx.shadowColor=cols[k];fx.shadowBlur=blur*S_/kxq}fx.fill();fx.shadowBlur=0}};
  // the ends: each curls back under, then runs behind into its elbow
  [[0,r.x0],[LF.N,r.x1]].forEach(([iE,ex])=>{const S=LF.w[iE],kk=Math.min(1,Math.max(0,(S-1)/BUL.A)*3);if(kk<.02)return;
    const sE=iE?LF.Lr:0,x0=liftS(sE)[0],dir=(iE?1:-1)*sg,off=Math.sign(L.H*.45-y)*26*Lk*kk,rr=11*Lk*kk*Math.max(1,S);
    const back=[];for(let i=0;i<=24;i++){const t=i/24,e=t*t*(3-2*t);back.push([x0+(ex-x0)*t,off*(1-e),1+(S-1)*.15*(1-t)])}ribbon(back,k=>dk(cols[k],.5),4);
    const at_=th=>{const q=(1-Math.cos(th))/2;return [x0+dir*rr*Math.sin(th),off*q,S-(S-1)*q]};
    for(const [t0,t1,d0,d1] of [[Math.PI,Math.PI/2,.35,.5],[Math.PI/2,0,.6,1]]){const pts=[];for(let i=0;i<=14;i++)pts.push(at_(t0+(t1-t0)*i/14));
      ribbon(pts,k=>{const g=fx.createLinearGradient(x0+dir*rr,0,x0,0);g.addColorStop(0,dk(cols[k],d0));g.addColorStop(1,d1>=1?cols[k]:dk(cols[k],d1));return g},0)}});
  // the row itself, lifted, in the approved retro look (16 Dec): rainbow + clip boxes STEPPED (chunky pixels), waveform bars SHARP on their own layer
  const rbS=rbHead?rbSprite():null,bxS=BASE.ptBox?partsPic('box'):null,brS=BASE.ptBars?partsPic('bars'):null,split=rbS&&(!BASE.ptBox||bxS)&&(!BASE.ptBars||brS);
  const FBc=mk('fb',c.width,HH),fb=FBc.getContext('2d');fb.setTransform(1,0,0,1,0,0);fb.clearRect(0,0,FBc.width,FBc.height);fb.setTransform(S_,0,0,S_,ox,oy-Y0);
  // SPEED: the row's own picture (rainbow + boxes, and the bars) is cut out ONCE per grab into two small strips; every frame only moves/scales those
  const xs=Math.min(r.x0,r.x1),SW=Math.max(1,Math.ceil(LF.Lr*S_)),SH=Math.max(1,Math.ceil(2*h*S_));
  const key=[r.y,xs,LF.Lr,S_,BASE.ver,split?1:0,rbS&&rbS.cv.width,bxS?1:0,brS?1:0].join('|');
  if(renderBulge._key!==key){renderBulge._key=key;const A=mk('sa',SW,SH,1),B=mk('sb',SW,SH,1),ax=A.getContext('2d'),bx=B.getContext('2d');ax.clearRect(0,0,SW,SH);bx.clearRect(0,0,SW,SH);
    const cut=(ctx,img,ws,hs,ox0=0,oy0=0)=>{const kx=img.width/ws,ky=img.height/hs;ctx.drawImage(img,(xs-ox0)*kx,(y-h-oy0)*ky,LF.Lr*kx,2*h*ky,0,0,SW,SH)};
    if(split){cut(ax,rbS.cv,rbS.w,rbS.h,rbS.x,rbS.y);if(bxS)cut(ax,bxS.cv,L.W,L.H);if(brS)cut(bx,brS.cv,L.W,L.H)}
    else for(const src of srcs)ax.drawImage(src,ox+xs*S_,oy+(y-h)*S_,SW,SH,0,0,SW,SH)}
  const SA=renderBulge.sa,SB=renderBulge.sb,live=split&&CV.LV._on;
  const lay=(sx,sw,X0,Ww,sc)=>{const u=(sx-xs)*S_,uw=Math.max(1,sw*S_);fx.drawImage(SA,u,0,uw,SH,X0,y-h*sc,Ww,2*h*sc);if(split)fb.drawImage(SB,u,0,uw,SH,X0,y-h*sc,Ww,2*h*sc);
    if(live)fb.drawImage(CV.LV,ox+sx*S_,oy+(y-h)*S_,sw*S_,2*h*S_,X0,y-h*sc,Ww,2*h*sc)};
  if(!BUL.rel){const a=liftS(0),b=liftS(LF.Lr),X0=Math.min(a[0],b[0]),Ww=Math.abs(b[0]-a[0]),sc=LF.w[LF.N>>1];lay(xs,LF.Lr,X0,Ww,sc)}
  else{const st=4;for(let s=0;s<LF.Lr;s+=st){const i=Math.min(LF.N,Math.round(s/LF.Lr*LF.N));if(LF.w[i]-1<.004*BUL.A)continue;
    const sx=Math.min(r.x0+sg*s,r.x0+sg*(s+st)),a=liftS(s),b=liftS(Math.min(LF.Lr,s+st)),X0=Math.min(a[0],b[0]),Ww=Math.abs(b[0]-a[0]);lay(sx,st,X0,Ww+.6/S_,a[1])}}
  // step the rainbow + boxes into chunky pixels (3 screen points each)
  // dim what the lifted row covers (cut from its own shapes, nudged down a touch) by showing the screen's background through it
  const F=6,CW=Math.ceil(c.width/F),CH=Math.ceil(HH/F),CLc=mk('cl',CW,CH),cx=CLc.getContext('2d');cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,CLc.width,CLc.height);
  cx.globalCompositeOperation='lighter';cx.drawImage(FRc,0,0,QW,QH,0,0,CW,CH);cx.drawImage(FRc,0,0,QW,QH,0,0,CW,CH);cx.globalCompositeOperation='source-over';
  if(!bowBG||bowBG.width!==c.width)bowBG=screenBG();const PT=mk('pt',c.width,HH),px_=PT.getContext('2d');px_.globalCompositeOperation='source-over';px_.clearRect(0,0,PT.width,PT.height);
  px_.drawImage(bowBG,XA,Y0,XW,HH,XA,0,XW,HH);px_.globalCompositeOperation='destination-in';px_.drawImage(CLc,0,0,CW,CH,0,8*Lk*S_,c.width,HH);px_.globalCompositeOperation='source-over';
  x.setTransform(1,0,0,1,0,0);if(c._band)x.clearRect(c._band[2],c._band[0],c._band[3],c._band[1]);x.clearRect(XA,Y0,XW,HH);c._band=[Y0,HH,XA,XW];
  x.globalAlpha=.6*Math.min(1,BUL.k);x.drawImage(PT,XA,0,XW,HH,XA,Y0,XW,HH);x.globalAlpha=1;{const qa=Math.max(0,Math.floor(XA/kxq)),qw=Math.min(QW-qa,Math.ceil(XW/kxq)+2);x.imageSmoothingEnabled=false;x.drawImage(FRc,qa,0,qw,QH,qa*kxq,Y0,qw*kxq,HH);x.imageSmoothingEnabled=true}
  x.drawImage(FBc,XA,0,XW,HH,XA,Y0,XW,HH)}
// when the row lands back, a pulse of light leaves its downstream end and runs on toward the buddies
/* 17 Dec beat 12 (voice): an edit SETS when the lifted rainbow drops back down. Then the energy runs along the rainbow to the buddy
   whose sound was edited and STOPS there (no run to the wall, no heart box). Buddies it passes under get a little tickle-hop; the
   edited buddy jumps up high with a sparky light burst and a happy boop (not its sound: you just heard it while editing). */
function landPulse(r){const i=window.__editI;window.__editI=null;if(i==null||i<0||i>=Math.min(8,S.pads.length))return;editPulse(i)}
function editPulse(i){const g=segsOf(i)[0];if(!g||!L.lslot)return;const col=COLORS[colOf(i)][0],La=Lnear((g.xa+g.xb)/2,g.cy),Lb=L.lslot[i],dir=Lb>=La?1:-1,D=Math.max(.35,Math.min(.9,Math.abs(Lb-La)/1000)),passed={};
  addFxB(D,q=>{const Lq=La+(Lb-La)*ease(q);for(let j=0;j<Math.min(8,S.pads.length);j++){if(j===i||passed[j])continue;const s_=L.lslot[j];if((s_-La)*dir>0&&(Lq-s_)*dir>=0){passed[j]=1;BUD.react[j]={t0:now(),side:0,amp:.35}}}
    return energy(Lq,dir,col,6,110,1-q*.3)+litBuddies(Lq,col,i)});
  setTimeout(()=>{const [x,y]=L.slots[i];BUD.react[i]={t0:now(),side:0,amp:2.2};burst(x,y,L.bud*.6,L.bud*1.5,12,.45,Math.random()*6);sparks(x,y,col);
    addFx(.6,k=>{const e=eout(k);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(L.bud*(.6+1.2*e)).toFixed(1)}" fill="#FFF6DA" opacity="${(.55*(1-k)).toFixed(2)}" style="mix-blend-mode:screen"/>`+ring(x,y,L.bud*(.6+1.1*e),col,5*(1-k)+.8,1-k)});
    tone(880,1320,.12,.08,'sine');tone(1320,1760,.1,.06,'sine',.08);loop()},D*1000)}
function loop(){if(!raf)raf=requestAnimationFrame(frame)}
// ---------- recording: leap, 3-2-1, SING!, the rainbow pours out with your voice ----------
const LIVE={level:0,lev:[],t0:0,stopAt:0,stretch0:0,pulses:[],last:0,drawnF:0,head0:0};
let stopDone=null,stopDoneRes=null,RECSTART='';
let rec=null,recStream=null,recChunks=[];
async function startFlow(o={}){if(FLOW.busy||['leap','count','rec','stopped','intro','rewind'].includes(M.mode))return;FLOW.busy=true;
  const a=ac();try{window.primeSpareAudio&&primeSpareAudio()}catch(e){}try{stopTransport()}catch(e){}   // this tap also unlocks a spare audio for after the mic
  // you feel the tap straight away: he pops, lights up and rings burst off him
  const fromHero0=M.mode==='hero'&&!o.landed;
  if(!o.landed){const m0=fromHero0?L.hero:L.mic,q_=m0.s/.95;if(!fromHero0){M.hop=q12(now());M.hopA=1}react('eee',450);SFX.pop();shake={t:now(),a:fromHero0?1.8:1.2};
    /* 17 Dec push ('no juice on tap'): a flash of light, thicker rings that travel further, twice the sparks, faster */
    flash(m0.x,m0.y,70*q_,300*q_,.32);
    [BL,YE,OR].forEach((c,j)=>addFx(.45,q=>ring(m0.x,m0.y,(92+(110+40*j)*eout(q))*q_,c,10*(1-q)+1,1-q)));burst(m0.x,m0.y,105*q_,360*q_,20,.4);burst(m0.x,m0.y,95*q_,230*q_,10,.34,Math.PI/10);echo(1)}
  if(fromHero0){M.mode='leap';M.t0=now();SFX.crackle();setTimeout(()=>{SFX.land();shake={t:now(),a:1};sparks(L.mic.x,L.mic.y+40,INK)},720);drawStatic();bubble('')}   // he leaves on your tap; the mic is asked for while he flies
  if(!navigator.mediaDevices||!window.MediaRecorder){bubble("CAN'T HERE");FLOW.busy=false;return}
  // the phone only asks for the mic sometimes: he says TAP ALLOW! only if we're actually left waiting
  if(window.__micOK)MICOK=true;   // already said yes during the logo
  const t0=now(),askT=setTimeout(()=>{if(!MICOK){react('listen2',15000);bubble('TAP ALLOW!')}},650);
  let stream;try{try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}stream=await getMic({echoCancellation:false,noiseSuppression:false,autoGainControl:false})}
  catch(e){clearTimeout(askT);FLOW.busy=false;if(M.mode==='leap'){M.mode='rest';drawStatic()}react('grumpy',2600);bubble('I NEED EARS!');M.hop=q12(now());M.hopA=.8;setTimeout(()=>{if(M.mode==='hero'||M.mode==='rest')bubble(M.mode==='hero'?'TAP ME!':'AGAIN?')},2600);return}
  clearTimeout(askT);const asked=!MICOK&&now()-t0>.9;MICOK=true;
  if(asked){react('ready',900);bubble('YAY! I HEAR YOU!');SFX.sing();M.hop=q12(now());M.hopA=1;await new Promise(r=>setTimeout(r,900));face='happy'}
  FLOW.busy=false;
  try{a&&a.state!=='running'&&a.resume()}catch(e){}
  const fromHero=fromHero0;singCancel++;arrived=null;lit={};
  const fresh=o.landed&&(FRESHOPEN||!(S.pads&&S.pads.length));   // landed with no sounds yet: straight into the count; with sounds, the old ones rewind away first
  let poofT=0;
  if(fromHero||fresh){}
  else if(o.landed){   /* 17 Dec 14:40: no rewind: everything stays where it is and POOFS into smoke, buddy by buddy */
    /* 17 Dec 19:16 + 19:24 (C): only the THINGS go (each sound on the rainbow, then each buddy); the rainbow stays. Each one goes in the
       16 Dec 8-bit ground-impact cloud from the reference sheet (two flat cream tones, speed streaks, curls, specks), not made-up spheres. */
    const n=Math.min(8,S.pads.length),pts=[];
    for(let j=0;j<n;j++)for(const g of segsOf(j))pts.push({j,x:(g.xa+g.xb)/2,y:g.cy,r:Math.max(62*(L.k||1),(g.xb-g.xa)/2+40*(L.k||1)),k:'seg',w:g.xb-g.xa});
    pts.sort((a,b)=>Lnear(a.x,a.y)-Lnear(b.x,b.y));const NS=pts.length;
    for(let j=0;j<n;j++)pts.push({x:L.slots[j][0],y:L.slots[j][1],k:'bud',j});
    POOF.buds={};POOF.circ=[];
    const hideAt=pt=>{if(pt.k==='bud'){POOF.buds[pt.j]=1;return}POOF.circ.push([pt.x,pt.y,pt.r]);BASE.dirty=true;loop()};
    pts.forEach((pt,i)=>setTimeout(()=>{poof(pt.x,pt.y+(pt.k==='bud'?L.bud*.5:34*(L.k||1)),0,-1,{free:1,quiet:1,col:COLORS[colOf(pt.j)][0],s:pt.k==='bud'?.9:Math.min(1.35,1+pt.w/(300*(L.k||1)))});
      tone(520-i*18,180,.22,.045,'sine');setTimeout(()=>hideAt(pt),210)},i*70));
    const pts_=pts;
    poofT=pts_.length*70+700;setTimeout(()=>{M.mode='count';BASE.uiA=1;imgHide('head');POOF.buds={};POOF.circ=[];drawStatic()},poofT);poofT+=380}
  else{M.mode='rewind';M.t0=now();arrived=S.pads.map(()=>true);REW.lastSlot=-1;REW.firstT=null;tone(1200,260,REW.T*.95,.07,'triangle')}
  UIS.early=false;   // a new recording: the heart box goes away until the next poof brings it back
  drawStatic();bubble('');
  const CK=750;   /* 17 Dec 14:41: 3, 2, 1, GO! at 0.8x (600 -> 750 ms a beat) */
  const T0=poofT?poofT:fresh?120:fromHero?Math.max(0,1050-(now()-M.t0)*1000):M.mode==='rewind'?REW.T*1000+120:150;
  /* 17 Dec beat 6: 3, 2, 1, GO! like a racing game: big chunky numbers in the logo's stripes slam in on each beat, he bounces on each, the pops rise in pitch, GO bursts into recording */
  [0,1,2].forEach(k=>setTimeout(()=>{if(k===0&&M.mode==='rewind')endRewind();M.mode='count';bubble('');bigCount(String(3-k),.72);SFX.blip(k);M.hop=q12(now());M.hopA=1;const c=[BL,YE,OR][k];addFx(.75,q=>ring(L.mic.x,L.mic.y,30+110*eout(q),c,7*(1-q)+1,1-q))},T0+k*CK));
  setTimeout(()=>{bubble('');bigCount('GO!',.875,true);SFX.go();M.hop=q12(now());M.hopA=1.2;shake={t:now(),a:1.4};[BL,YE,OR].forEach((c,j)=>addFx(.75,q=>ring(L.mic.x,L.mic.y,30+(150+40*j)*eout(q),c,9*(1-q)+1,1-q)));try{beginRec(stream)}catch(e){const errName=e&&e.name?e.name:'Error',errMessage=e&&e.message?e.message:String(e),mediaRecorderAvailable=typeof MediaRecorder!=='undefined';console.error('[CRT] recording start failed after GO ('+RECSTART+'): '+errName+': '+errMessage,{stage:RECSTART,name:errName,message:errMessage,mediaRecorderAvailable,error:e});try{if(rec&&rec.state!=='inactive'){rec.onstop=null;rec.stop()}}catch(_){}try{stream.getTracks().forEach(t=>t.stop())}catch(_){}rec=null;recStream=null;FLOW.busy=false;M.mode='rest';face='grumpy';react('grumpy',2600);bubble(!mediaRecorderAvailable?'NO RECORDER API':errName==='ReferenceError'?'REF ERROR':errName.length<=12?errName:'REC ERROR');drawStatic()}},T0+3*CK)}
// 17 Dec: a soft round puff of smoke in place (for clearing the old take); not the wall poof
function smokePuff(x,y,seed){const R=(L.k||1)*.8,B=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2+seed*.7;B.push({dx:Math.cos(a),dy:Math.sin(a)*.8,r:(.7+.5*((i*37+seed*13)%10)/10)})}
  addFx(.7,q=>{const e=eout(q),f=Math.pow(1-q,1.4);let o='';
    B.forEach((b,i)=>{const rr=(10+26*e)*b.r*R,cx=x+b.dx*(8+26*e)*R,cy=y+b.dy*(8+22*e)*R-14*e*R;
      o+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="${i%3?'#E9DCCB':'#B9AEA3'}" opacity="${(.75*f).toFixed(2)}"/>`});
    if(q<.25)o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${((14+30*q*4)*R).toFixed(1)}" fill="#FFF6E6" opacity="${(.8*(1-q*4)).toFixed(2)}"/>`;
    return o})}
// a bracket that bloops on around a sound's stretch of the rainbow
function bracket(i,col,dur){const gs=segsOf(i);if(!gs.length)return;addFx(dur,q=>{const t=q*dur,a=Math.min(1,t/.16),sc=t<.16?.6+.4*outback(t/.16,2.2):1,o=t>dur-.15?(dur-t)/.15:1;let s='';
  for(const h of gs){const x0=Math.min(h.xa,h.xb),x1=Math.max(h.xa,h.xb),cx=(x0+x1)/2,hh=36*L.k*sc,w=(x1-x0)/2*sc+10*L.k,arm=10*L.k;
    s+=`<g opacity="${(a*o).toFixed(2)}" fill="none" stroke="${col}" stroke-width="${(5*L.k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round">`+
      `<path d="M${(cx-w+arm).toFixed(1)} ${(h.cy-hh).toFixed(1)} H${(cx-w).toFixed(1)} V${(h.cy+hh).toFixed(1)} H${(cx-w+arm).toFixed(1)}"/>`+
      `<path d="M${(cx+w-arm).toFixed(1)} ${(h.cy-hh).toFixed(1)} H${(cx+w).toFixed(1)} V${(h.cy+hh).toFixed(1)} H${(cx+w-arm).toFixed(1)}"/></g>`}
  return s})}
function bigCount(txt,dur,go){const cx=L.W/2,cy=L.H*.44,fs=go?170:230;
  addFx(dur,q=>{const s=q<.26?1.35-.35*outback(q/.26,1.2):1,a=q<.7?1:1-(q-.7)/.3,s2=s*(q>.7?1+.25*(q-.7)/.3:1);
    let o=`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s2.toFixed(3)})" opacity="${a.toFixed(2)}"><g transform="skewX(-12)">`;
    [OR,YE,BL].forEach((c,j)=>{const d=(3-j)*7;o+=`<text x="${-d}" y="${d}" text-anchor="middle" dominant-baseline="central" font-family="SP" font-size="${fs}" fill="${c}">${txt}</text>`});
    o+=`<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="SP" font-size="${fs}" fill="${INK}" stroke="#2B2A2D" stroke-width="3">${txt}</text></g></g>`;
    if(go&&q<.6){const e=eout(q/.6);o=ring(cx,cy,60+260*e,'#FFE7C2',10*(1-e)+1,1-e)+o}
    return o})}
function beginRec(stream){RECSTART='RECORDER';if(typeof finishRec!=='function')throw new Error('record finalizer unavailable');recStream=stream;recChunks=[];rec=new MediaRecorder(recStream);rec.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data)};rec.onstop=finishRec;RECSTART='RECORDER START';rec.start();
  // Safari only runs audio nodes that lead to the speakers: the level meter goes through a silent gain so it actually gets data on iPhone/iPad
  RECSTART='AUDIO CONTEXT';const a=ac(),an=a.createAnalyser(),mute=a.createGain();an.fftSize=1024;mute.gain.value=0;RECSTART='MIC SOURCE';a.createMediaStreamSource(recStream).connect(an);RECSTART='AUDIO ROUTE';an.connect(mute);mute.connect(a.destination);
  const buf=new Float32Array(an.fftSize);
  RECSTART='RECORD UI';M.mode='rec';LIVE.peak=0;LIVE.rb=null;LIVE.zipped=0;LIVE.lastK=0;LIVE.t0=now();LIVE.lev=[];LIVE.pulses=[];LIVE.last=0;LIVE.drawnF=0;face='listen';envFor=null;set('PT','');set('BD','');budsBuilt='';clearCV('LV');CV.LV.style.opacity=1;
  stopDone=new Promise(r=>stopDoneRes=r);setTimeout(()=>{if(M.mode==='rec')bubble(' REC')},600);
  const tick=()=>{if(M.mode!=='rec'){try{an.disconnect();mute.disconnect()}catch(e){}return}an.getFloatTimeDomainData(buf);let raw=0;for(const v of buf)raw=Math.max(raw,Math.abs(v));LIVE.peak=Math.max(LIVE.peak*.997,raw);const m=Math.min(1,raw/Math.max(.02,LIVE.peak));LIVE.level=m;const el=now()-LIVE.t0;LIVE.lev.push([el,m]);
    if(m>.45&&el-LIVE.last>.3){LIVE.last=el;const v=Math.min(1,m*1.8);LIVE.pulses.push({t:now(),v});echo(.45+.55*v);try{const hp=at(rbHead>0&&rbHead<1e8?rbHead:L.LA);sparks(hp[0],hp[1],[BL,YE,OR][LIVE.pulses.length%3])}catch(e){}}   // 17 Dec: loud bits spark
    if(el>=REC_MAX){stopRec();return}requestAnimationFrame(tick)};tick();loop()}

async function finishRec(){
  const ended=rec,stream=recStream,chunks=recChunks;
  rec=null;recStream=null;recChunks=[];
  try{if(stream)stream.getTracks().forEach(t=>t.stop())}catch(e){}
  try{
    const blob=new Blob(chunks,{type:ended&&ended.mimeType||'audio/mp4'});
    if(!blob.size)throw new Error('empty recording');
    const ab=await blob.arrayBuffer();
    const b=await new Promise((resolve,reject)=>ac().decodeAudioData(ab,resolve,reject));
    const d=new Float32Array(b.length);
    for(let ch=0;ch<b.numberOfChannels;ch++){const x=b.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]+=x[i]/b.numberOfChannels}
    let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));
    if(pk>.001)for(let i=0;i<d.length;i++)d[i]*=.9/pk;
    snap();S.take={rate:b.sampleRate,data:d};
    FRESHOPEN=false;GOTTAKE=true;
    applyChop(false);
    await freshAudio('CRT recording');
    crtSingBack();
  }catch(e){
    console.error('[CRT] recording finalization failed:',e);
    M.mode='rest';face='grumpy';react('grumpy',1800);bubble('TRY AGAIN!');drawStatic();
  }
}

function stopRec(){FRESHOPEN=false;GOTTAKE=true;if(M.mode!=='rec'||!rec)return;M.mode='stopped';const t=now();LIVE.stopAt=t-LIVE.t0;LIVE.stretch0=t;LIVE.head0=LIVE.rb||L.LA;face='happy';react('eee',600);bubble('');SFX.pop();try{rec.stop()}catch(e){}
  // the light zips on to the end of the shelves, then the sound stretches to fill both rows (approved storyboard 9)
  const zip=Math.min(1.25,.7+(L.LEND-LIVE.head0)/2600);LIVE.zip=zip;LIVE.stretch=.7;PIANO.run(zip*.3,zip-.04);
  setTimeout(()=>{stopDoneRes&&stopDoneRes()},(zip+LIVE.stretch+.1)*1000)}
function liveLevel(T){const a=LIVE.lev;if(!a.length)return 0;let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi)>>1;if(a[m][0]<T)lo=m+1;else hi=m}let v=0;for(let j=Math.max(0,lo-2);j<=Math.min(a.length-1,lo+2);j++)v=Math.max(v,a[j][1]);return Math.min(1,Math.pow(v,.8))}
function rowXY(f){for(const r of L.rows)if(f>=r.f0&&f<=r.f1+1e-9)return [r.x0+(f-r.f0)/(r.f1-r.f0)*(r.x1-r.x0),r.y];return null}
function liveBars(c,f0,f1,span,glow){const n=L.rows.reduce((a,r)=>a+Math.abs(r.x1-r.x0),0),step=2.6/n;  // cream sound bars, a fresh bar every 3 units
  c.lineCap='round';c.shadowBlur=0;const path=new Path2D();for(let f=Math.ceil(f0/step)*step;f<=f1;f+=step){const xy=rowXY(f);if(!xy)continue;const lv=liveLevel(f*span);if(lv<.07)continue;const h=Math.pow(lv,.65)*104*L.k;path.moveTo(xy[0],xy[1]-h/2);path.lineTo(xy[0],xy[1]+h/2)}
  if(glow){c.strokeStyle='rgba(240,160,80,.10)';c.lineWidth=9;c.stroke(path);c.strokeStyle='rgba(246,211,161,.22)';c.lineWidth=4.4;c.stroke(path)}c.strokeStyle='#FFF1D6';c.lineWidth=1.5;c.stroke(path)}
function headGlow(c,p,v,big){const r=(40+34*v)*L.k*big;  // white-hot heart with the three colours split out of it
  for(const [dx,dy,col] of [[-.18,-.12,'59,167,211'],[0,0,'246,180,28'],[.18,.12,'229,87,31']]){const g=c.createRadialGradient(p[0]+dx*r,p[1]+dy*r,0,p[0]+dx*r,p[1]+dy*r,r);g.addColorStop(0,`rgba(${col},.85)`);g.addColorStop(.45,`rgba(${col},.45)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(p[0]+dx*r,p[1]+dy*r,r,0,7);c.fill()}
  const g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r*.8);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,246,226,.95)');g.addColorStop(.65,'rgba(255,233,196,.35)');g.addColorStop(1,'rgba(255,233,196,0)');c.fillStyle=g;c.beginPath();c.arc(p[0],p[1],r*.8,0,7);c.fill()}
// the light at the front: white-hot heart with blue/yellow/orange split out of it (vector, in the moving layer)
function headSVG(p,v,big){const r=(40+34*v)*L.k*big,x=p[0],y=p[1],e=(dx,dy,id,rr,o)=>`<ellipse cx="${(x+dx*r).toFixed(1)}" cy="${(y+dy*r).toFixed(1)}" rx="${(rr*r).toFixed(1)}" ry="${(rr*r).toFixed(1)}" fill="url(#${id})" opacity="${o}"/>`;
  return e(-.18,-.12,'ca0',1,.8)+e(0,0,'ca1',1,.7)+e(.18,.12,'ca2',1,.8)+e(0,0,'core',.85,1)}
function headSVG2(){const r=30*L.k,e=(dy,id,rx,ry,o)=>`<ellipse cx="0" cy="${(dy*r).toFixed(1)}" rx="${(rx*r).toFixed(1)}" ry="${(ry*r).toFixed(1)}" fill="url(#${id})" opacity="${o}"/>`;
  return e(-.42,'ca0',1.05,.62,.75)+e(0,'ca1',1.05,.62,.6)+e(.42,'ca2',1.05,.62,.75)+e(0,'core',.78,.78,1)+e(0,'core',.42,.42,1)}
function headAt(p,v,big){const sp=sprite('head|'+L.k,headSVG([0,0],0,1),-60*L.k,-60*L.k,120*L.k,120*L.k,pxu);if(sp)imgAt('head',sp,p[0],p[1],{s:(1+34/40*v)*big})}
function angAt(d){const a=at(Math.max(0,d-6)),b=at(d+6);return Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI}
function pulseSVG(t,head){
  // your voice as LIGHT: a soft bright band that runs down the rainbow (white-hot middle, warm halo), not a drawn shape like the bars
  const bw=3*L.lane[0]+2*L.lane[1],H_=bw*1.9,W_=bw*.9;
  const sp=sprite('wave2|'+L.k,`<defs><radialGradient id="wv"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".3" stop-color="#FFF3DC" stop-opacity=".85"/><stop offset=".6" stop-color="#FFC27A" stop-opacity=".35"/><stop offset="1" stop-color="#FF9A50" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="0" rx="${W_/2}" ry="${H_/2}" fill="url(#wv)"/><ellipse cx="0" cy="0" rx="${W_*.12}" ry="${bw*.55}" fill="#FFFFFF" opacity=".9"/>`,-W_/2,-H_/2,W_,H_,pxu);
  LIVE.pulses=LIVE.pulses.filter(q=>q.t>t-7);
  for(let j=0;j<8;j++){const q=LIVE.pulses[LIVE.pulses.length-1-j];if(!q||!sp){imgHide('pu'+j);continue}const d=L.LA+(t-q.t-.28)*300;if(d<L.LA||d>head-8){imgHide('pu'+j);continue}
    const pp=at(d),fade=Math.min(1,(d-L.LA)/40)*Math.min(1,(head-d)/60);imgAt('pu'+j,sp,pp[0],pp[1],{rot:angAt(d),s:(.6+.5*q.v),op:+((.5+.5*q.v)*fade).toFixed(2)})}return ''}
function swell(from,to,v){if(v<.12)return;from=Math.max(from,(L.LA||0)+20);if(to<=from)return;const c=ctxOf('LV'),P=L.pts,a=idx(from),n=idx(to);if(n<=a+1)return;
  // the stripes themselves get fatter: the outer blue and outer orange lanes grow outward, as wide as you are loud
  const half=Math.abs(L.lane[0])*1.5,e=Math.max(1.5,10*v*L.k);
  for(const [sg,col] of [[-1,BL],[1,OR]]){const pth=new Path2D();
    for(let i=a;i<=n;i++){const p0=P[Math.max(0,i-2)],p1=P[Math.min(P.length-1,i+2)],dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,o=sg*(half+e/2);
      const x=P[i][0]+nx*o,y=P[i][1]+ny*o;if(i===a)pth.moveTo(x,y);else pth.lineTo(x,y)}
    c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.globalAlpha=.35*v;c.lineWidth=e*2.2;c.stroke(pth);c.globalAlpha=.85;c.lineWidth=e;c.stroke(pth);c.restore()}}
// the rainbow is painted on, only the newly revealed stretch each frame
function visEnd(){let d=L.LEND;while(d>L.LA&&(at(d)[0]<18||at(d)[0]>L.W-18))d-=6;return d}
function revealRB(from,to){const sp=rbSprite();if(!sp)return false;clearCV('BASE');const c=ctxOf('BASE'),pat=c.createPattern(sp.cv,'no-repeat');pat.setTransform(new DOMMatrix([1/sp.res,0,0,1/sp.res,sp.x,sp.y]));
  const ui=statSprite(BASE.ui);if(ui)c.drawImage(ui.cv,0,0,L.W,L.H);
  if(!FRESHOPEN){c.globalAlpha=.26;c.drawImage(sp.cv,sp.x,sp.y,sp.w,sp.h);c.globalAlpha=1}   // 17 Dec (C): the unlit rainbow stays; recording lights it up
  const P=L.pts,a=0,n=idx(to);if(n<=a)return true;c.strokeStyle=pat;c.lineWidth=118*(L.lane[0]/9);c.lineJoin='round';c.lineCap='butt';
  c.beginPath();c.moveTo(P[a][0],P[a][1]);for(let i=a+1;i<=n;i++)c.lineTo(P[i][0],P[i][1]);c.stroke();return true}
function drawLive(t){
  if(M.mode==='rec'){const el=t-LIVE.t0,f=Math.min(1,el/REC_MAX),POUR=.42,head=Math.max(1,el<POUR?L.LA*(1-Math.pow(1-el/POUR,4))+(Lof(f)-L.LA)*(el/POUR):Lof(f));   /* 17 Dec: GO launches the light out of him (was a .7 s ease) */
    if(LIVE.rb==null){clearCV('BASE');BASE.dirty=false;LIVE.rb=0;const ui=statSprite(BASE.ui);if(ui)ctxOf('BASE').drawImage(ui.cv,0,0,L.W,L.H)}
    if(head>LIVE.rb+6){const from=LIVE.rb;if(revealRB(from,head)){LIVE.rb=head;}}rbHead=head;rbDirty=false;BASE.dirty=false;
    if(f>LIVE.drawnF){liveBars(ctxOf('LV'),LIVE.drawnF,f,REC_MAX,true);LIVE.drawnF=f}   // bars are added as they come in
    pulseSVG(t,head);headAt(at(head),Math.min(1,LIVE.level),el<POUR?1.9-.9*eout(el/POUR):1);return}
  // stopped: zip the light on to the end, then stretch the sound to fill both rows
  const v=t-LIVE.stretch0;
  if(v<LIVE.zip){const u=v/LIVE.zip;let head,big;
      /* 17 Dec: no stop-and-pull-back then fast-forward: it carries on at the speed it was recording at and smoothly accelerates to the end */
      const VE=visEnd(),D=Math.max(0,VE-LIVE.head0),v0=Math.min(D/LIVE.zip,Math.max(0,(Lof(Math.min(1,LIVE.stopAt/REC_MAX))-Lof(Math.max(0,LIVE.stopAt/REC_MAX-.01)))/(.01*REC_MAX)));
      const s0=v0*LIVE.zip;head=LIVE.head0+s0*u+(D-s0)*u*u;big=1+.6*ease(u);
      head=Math.max(L.LA,head);if(head>LIVE.rb&&revealRB(LIVE.rb,head))LIVE.rb=head;BASE.dirty=false;
    headAt(at(head),.6,big);return}
  if(!LIVE.zipped){LIVE.zipped=1;for(let j=0;j<8;j++)imgHide('pu'+j);{const dv=visEnd(),e=at(dv),e2=at(dv-20),nl=Math.hypot(e[0]-e2[0],e[1]-e2[1])||1;poof(e[0],e[1],(e2[0]-e[0])/nl,(e2[1]-e[1])/nl);
      /* (19:45) removed: the cream light that ran back up the rainbow to the mic (never asked for; it washed over the hit) *//* stretch tone removed: the approved piano sample (A) has only the run, the chord and the ding */
      try{CV.LV.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:520,iterations:4,easing:'ease-in-out'})}catch(err){}}Lr.TOP.innerHTML='';imgHide('head');rbHead=Infinity;rbDirty=false;BASE.dirty=true}
  const k=eout((v-LIVE.zip)/LIVE.stretch);if(LIVE.lastK===1)return;LIVE.lastK=k>=1?1:k;
  const span=REC_MAX+(Math.max(.5,LIVE.stopAt)-REC_MAX)*k,fEnd=Math.min(1,LIVE.stopAt/span),c=ctxOf('LV');
  clearCV('LV');liveBars(ctxOf('LV'),0,fEnd,span,k>=1)}
// ---------- sing-back: he sings each sound back; each buddy rides the rainbow to its spot ----------
let singCancel=0;
async function crtSingBack(){const run=++singCancel;if(M.mode==='stopped'&&stopDone)await stopDone;if(run!==singCancel)return;
  const a=ac();
  if(M.mode==='stopped'){   // straight after recording
    const Le=L.LEND;tone(180,720,.3,.1,'triangle');
    try{CV.BASE.animate([{filter:'brightness(1)'},{filter:'brightness(1.4) saturate(1.3)',offset:.36},{filter:'brightness(1)'}],{duration:800,easing:'ease-out'});CV.LV.animate([{filter:'brightness(1)'},{filter:'brightness(1.4)',offset:.36},{filter:'brightness(1)'}],{duration:800})}catch(e){}
    addFxB(.8,q=>{const k=q<.36?eout(q/.36):1-ease((q-.36)/.64);return streak(L.LA,Le,'#FFD9A0',2+5*k,.6*k)});
    await new Promise(r=>setTimeout(r,290));if(run!==singCancel)return}
  const fresh=M.mode==='stopped';
  // Arrival lifecycle: reset all pads to not-arrived; drawBuddies() hides them until ride() animates or falls back.
  M.mode='sing';Lr.TOP.innerHTML='';Lr.TOP._h='';arrived=S.pads.map(()=>false);lit={};drawStatic();
  if(fresh){SFX.land();noise(.12,.12,3200);shake={t:now(),a:2.4};
    S.pads.forEach((p,i)=>{if(p.lib)return;const col=COLORS[colOf(i)][0];for(const g of segsOf(i))for(const [x,real] of [[g.xa,g.starts],[g.xb,g.ends]])if(real){const h=54*L.k;
      addFx(.42,q=>{const hh=h*outback(Math.min(1,q/.6),2.2),o=1-q*q;return `<rect x="${(x-7*(1-q)-1.5).toFixed(1)}" y="${(g.cy-hh).toFixed(1)}" width="${(14*(1-q)+3).toFixed(1)}" height="${(2*hh).toFixed(1)}" rx="3" fill="${col}" opacity="${(.45*o).toFixed(2)}"/><rect x="${(x-2).toFixed(1)}" y="${(g.cy-hh).toFixed(1)}" width="4" height="${(2*hh).toFixed(1)}" rx="2" fill="#FFFFFF" opacity="${o.toFixed(2)}"/>`+ring(x,g.cy,8+46*eout(q),col,4*(1-q)+.6,.8*(1-q))})}})}
  CV.LV.style.transition='opacity .35s';CV.LV.style.opacity=0;setTimeout(()=>{clearCV('LV');CV.LV.style.transition=''},400);
  if(fresh)await new Promise(r=>setTimeout(r,520));if(run!==singCancel)return;
  bubble('LISTEN!');
  // TEMP: report timer, run, and mode state even if sing-back was cancelled or changed mode.
  // Report after the complete sing-back and landing sequence, not three seconds into it.
  const atT=(t,fn)=>setTimeout(()=>{if(run===singCancel&&!rec)fn()},Math.max(0,(t-a.currentTime)*1000));
  let T=a.currentTime+.45;
  /* 17 Dec (#38, voice): the BUDDY is the star and he is the backup singer. Per sound: a bracket bloops on around it, that bloops the
     buddy up into the air, it plays its sound up there, then dives back into the rainbow and rides to its spot. Nothing shoots down
     the rainbow from him; his rings are small and in the buddy's colour; a quarter second of quiet after each sound. */
  S.pads.forEach((p,i)=>{const b=bufs[i];if(!b||i>=8){if(arrived)arrived[i]=true;return}const col=COLORS[colOf(i)][0],syl0=syllables(b),syl=syl0&&syl0.length?syl0:[0],t0=T,LEAD=.3;
    atT(t0,()=>{bracket(i,col,LEAD+b.duration+.1);tone(660,990,.09,.05,'sine')});
    atT(t0+.08,()=>ride(i,run,b.duration+.06));
    hit(i,t0+LEAD);
    atT(t0+LEAD,()=>{face='sing';lit[i]=1;drawStatic()});
    syl.forEach((s,k)=>atT(t0+LEAD+s,()=>{M.hop=q12(now());M.hopA=.35;{const last=i===Math.min(7,S.pads.length-1)&&k===syl.length-1,nx=k<syl.length-1?syl[k+1]-s:Math.max(.25,b.duration-s);sayFace(sylFace(b,syl,k,last),Math.min(.7,nx))}
      addFx(.5,q=>ring(L.mic.x,L.mic.y,22+34*eout(q),col,3*(1-q)+.6,.45*(1-q)))}));   // backup singer: small rings in the buddy's colour
    atT(t0+LEAD+b.duration,()=>{lit[i]=0;face='listen';drawStatic()});
    T=t0+LEAD+b.duration+.25});
  const reportDelay=Math.max(3000,(T-a.currentTime)*1000+2450);
  setTimeout(()=>{const active=run===singCancel,mode=M.mode,pads=S.pads.length,ready=arrived?arrived.filter(Boolean).length:0,hidden=Object.keys(POOF.buds||{}).filter(k=>POOF.buds[k]).length,visible=BUD.list?BUD.list.length:0,geo=S.pads.reduce((n,_,i)=>n+(segsOf(i).length?1:0),0),d={timer:'after-sing-back',run,active,mode,pads,ready,hidden,visible,geo,fresh:FRESHOPEN};console.info('[CRT Buddy diagnostic] final',d);bubble('D'+(active?'=':'!')+mode.slice(0,1).toUpperCase()+ready+'/'+pads+'H'+hidden+'V'+visible+'G'+geo)},reportDelay);
  atT(T+1.5,()=>{face='cheer';react('s_finish',1300);bubble('YAY!');M.hop=q12(now());M.hopA=1;SFX.sing();
    // 17 Dec beat 10: all the buddies hop together ONCE, like a bow, and the heart box glows on it
    S.pads.forEach((_,i)=>{if(run===singCancel&&i<8){BUD.react[i]={t0:now(),side:0}}});
    {const T_=L.tile;if(T_)addFx(.9,q=>{const e=eout(q);return `<circle cx="${T_.x.toFixed(1)}" cy="${T_.y.toFixed(1)}" r="${(T_.s*(.7+.9*e)).toFixed(1)}" fill="#FF4D8D" opacity="${(.35*(1-q)).toFixed(2)}"/>`+ring(T_.x,T_.y,T_.s*(.6+1.1*e),'#FF8FB8',5*(1-q)+1,1-q)})}
    setTimeout(()=>{if(run!==singCancel)return;face='happy';M.mode='rest';revealUI();react('rest_ready',2500);const pads=S.pads.length,audio=bufs.filter(Boolean).length,geo=S.pads.reduce((n,_,i)=>n+(segsOf(i).length?1:0),0),hidden=Object.keys(POOF.buds||{}).filter(k=>POOF.buds[k]).length,ready=arrived?arrived.filter(Boolean).length:0,visible=BUD.list?BUD.list.length:0,render=buddyRenderSnapshot(),d={pads,audio,geo,hidden,ready,visible,mode:M.mode,fresh:FRESHOPEN,render};console.info('[CRT Buddy diagnostic]',d);bubble('B'+pads+'/'+audio+'/'+geo+' V'+visible+' I'+render.imageVisible+' S'+render.spriteLoaded+' P'+render.spritePending+' E'+render.spriteErrors+' G'+(render.globalHidden?1:0)+' H'+render.poofHidden);arrived=null},1400)})}
// Sing-back arrival path: with a current run and a first sound segment, animate source -> rainbow -> slot.
// IMPORTANT: the early return below is a DIRECT REVEAL, not an animation. Its combined condition currently
// conflates missing first-segment geometry with a stale/cancelled run; diagnose those causes separately.
function ride(i,run,hang=0){const g=segsOf(i)[0];if(!g||run!==singCancel){if(arrived)arrived[i]=true;budsBuilt='';drawBuddies();return}
  const col=COLORS[colOf(i)][0],La=Lnear((g.xa+g.xb)/2,g.cy),Lb=L.lslot[i],dir=Lb>=La?1:-1;let dd=hang?Math.max(.3,Math.min(.42,Math.abs(Lb-La)/1600)):Math.max(.5,Math.min(1.05,Math.abs(Lb-La)/1000))+.1,   /* 17 Dec draft: in sing-back the ride home is quicker, so it's done before the next bracket */
    [sx,sy]=L.slots[i];
  const sp=atL(La),POP=.62+hang,UP=52*(L.bud/52),RISE=.3*.62/POP,HOLD=(.58*.62+hang)/POP;SFX.pop();shock(sp[0],sp[1],.25,1400,-1);burst(sp[0],sp[1]-10,14,46,8,.4,.3);
  addFx(POP,q=>{const v=q12(q*POP)/POP;let sc,sx_=1,sy_=1,y;
    if(v<RISE){const k=v/RISE;sc=.2+.9*outback(k);sx_=1-.14*Math.sin(Math.PI*k);sy_=1+.2*Math.sin(Math.PI*k);y=sp[1]-UP*eout(k)}          // bursts up, stretched
    else if(v<HOLD){const kk=(v-RISE)*POP,k=Math.min(1,kk/.17),w=Math.cos(Math.PI*k*2)*(1-k),bob=Math.sin(kk*9)*(hang?3:0);sc=1.1;sx_=1+.08*w;sy_=1-.08*w;y=sp[1]-UP-5*Math.sin(Math.PI*Math.min(1,kk/.17))-bob}    // up in the air, singing its sound (a little bob)
    else{const k=(v-HOLD)/(1-HOLD),e=k*k;sc=1.1*(1-.72*e);sx_=1-.34*k;sy_=1+.5*k;y=sp[1]-UP+(UP+6)*e}                                          // dives nose-first into the rainbow
    return `<g transform="translate(${sp[0].toFixed(1)} ${y.toFixed(1)}) scale(${(sc*sx_).toFixed(3)} ${(sc*sy_).toFixed(3)})">${budOf(i,L.bud,'big','laugh')}</g>`});
  // inside the rainbow it is energy: a lit stretch of the line with a tail, passing BEHIND the seated buddies, who hop as it goes under them
  const passed={};
  setTimeout(()=>{if(run!==singCancel)return;sparks(sp[0],sp[1],col);addFx(.35,q=>ring(sp[0],sp[1],8+34*eout(q),'#FFF3DC',4*(1-q)+.6,1-q));
    const n0=[523,587,659,698,784,880,988,1047][i%8];tone(n0,n0*2,dd,.09,'triangle');tone(n0*2,n0*4,dd*.9,.035,'sine');
    addFxB(dd,q=>{const Lq=La+(Lb-La)*ease(q);
      if(arrived)arrived.forEach((ok,j)=>{if(ok&&j!==i&&!passed[j]&&Math.abs(Lq-L.lslot[j])<30){passed[j]=1;BUD.react[j]={t0:now(),side:dir,amp:1.6};BUD.faceOv[j]=['arcs','laugh'];drawBuddies();clearTimeout(BUD['to'+j]);BUD['to'+j]=setTimeout(()=>{delete BUD.faceOv[j];drawBuddies()},500);const f0=1100+j*60;tone(f0,f0*1.25,.06,.05,'triangle');tone(f0*1.1,f0*1.4,.06,.04,'triangle',.08);tone(f0,f0*1.3,.06,.035,'triangle',.16)}});
      return energy(Lq,dir,col,hang?4.5:7,(hang?80:130)*Math.sin(Math.PI*Math.min(1,q*1.15))+20,hang?.8:1)+litBuddies(Lq,col,i)})   /* 17 Dec draft: smaller, softer glow in sing-back */},POP*1000-30);
  dd+=POP;
  const base=at(Lb);   // then it pops out of the rainbow onto its spot: stretched launch, squash landing with sparks, settle
  setTimeout(()=>{if(run!==singCancel)return;SFX.hop();burst(base[0],base[1],10,44,8,.35);addFx(.3,q=>ring(base[0],base[1],8+40*eout(q),col,4*(1-q)+.6,1-q));
    addFx(.38,q=>{const k=q12(q*.38)/.38,x=base[0]+(sx-base[0])*k,y=base[1]+(sy-base[1])*k-60*Math.sin(Math.PI*k),z=.45+.55*eout(Math.min(1,k*2.2));return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.85*z).toFixed(3)} ${(1.2*z).toFixed(3)})">${budOf(i,L.bud,'big','laugh')}</g>`});
    setTimeout(()=>{if(run!==singCancel)return;SFX.land();sparks(sx,sy+22,col);landSquash(i);shock(sx,sy,.35,1400,i);if(arrived){arrived[i]=true;budsBuilt='';drawBuddies()}},380)},dd*1000)}
// buddies sliding along the rainbow to new slots (after a sound is added or removed): moves=[[newIndex,oldIndex],...]
function slide(moves,after){if(!moves.length){after&&after();return}const run=++slideRun;
  arrived=S.pads.map((_,j)=>(!arrived||arrived[j]!==false)&&!moves.some(m=>m[0]===j));budsBuilt='';drawBuddies();
  let left=moves.length;
  moves.forEach(([j,from],n)=>{const La=L.lslot[from],Lb=L.lslot[j],[sx,sy]=L.slots[j],d=.32+Math.min(.4,Math.abs(Lb-La)/900);
    setTimeout(()=>{if(run!==slideRun)return;SFX.blip(n%3);{const f0=Lb>La?600:900;tone(f0,f0*(Lb>La?1.6:.65),d,.06,'triangle')}
      addFx(d,q=>{const e=ease(q),pp=at(La+(Lb-La)*e),[fx,fy]=L.slots[from],bob=Math.sin(Math.PI*q);   // rides the rainbow, lifted a little off it, leaning into the move
        const x=fx+(sx-fx)*e,y=fy+(sy-fy)*e-26*bob,lean=(Lb>La?1:-1)*10*bob;
        return lightOrb(pp[0],pp[1],COLORS[colOf(j)][0],7*bob+2,[])+`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)}) scale(${(1-.08*bob).toFixed(3)} ${(1+.1*bob).toFixed(3)})">${budOf(j,L.bud,'big','laugh')}</g>`});
      setTimeout(()=>{if(run!==slideRun)return;SFX.land();sparks(sx,sy+22,COLORS[colOf(j)][0]);landSquash(j,()=>{if(--left===0){if(!arrived||arrived.every(Boolean)){arrived=null;budsBuilt='';drawBuddies()}after&&after()}});shock(sx,sy,.25,1400,j)},d*1000)},n*90)})}
let slideRun=0;
function landSquash(i,after){const [x,y]=L.slots[i];
  addFx(.55,q=>{const v=q12(q*.55);let sx,sy;if(v<.1){sx=1.3;sy=.68}else if(v<.3){const u=(v-.1)/.2;sx=1.3-.42*ease(u);sy=.68+.5*ease(u)}else{const u=(v-.3)/.25,w=Math.cos(Math.PI*u*2.5)*(1-u);sx=1+.12*w;sy=1-.14*w}
    return `<g transform="translate(${x} ${y}) translate(0 ${L.bud/2}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 ${-L.bud/2})">${budOf(i,L.bud,'arcs','laugh')}</g>`});
  setTimeout(()=>{if(arrived)arrived[i]=true;budsBuilt='';drawBuddies();after&&after()},550)}
function sparks(x,y,col){addFx(.4,q=>{let o=ring(x,y,20+40*q,col,4*(1-q),1-q);for(let j=0;j<9;j++){const a=Math.PI+Math.PI*j/8,r=26+34*q;o+=`<circle cx="${(x+Math.cos(a)*r).toFixed(1)}" cy="${(y+Math.sin(a)*r*.6).toFixed(1)}" r="${(2.6*(1-q)+.6).toFixed(1)}" fill="${[col,'#FFF3DC',PKL][j%3]}" opacity="${(1-q).toFixed(2)}"/>`}return o})}
// MAGIC SPLIT: a sparkle sweeps the whole recording, he cuts it into sounds again and sings each one back
// (buddies pop out of their sounds and ride home, same as after recording)
function magicSplit(){if(M.mode!=='rest')return;snap();react('thinking',700);bubble('MAGIC!');SFX.sing();M.hop=q12(now());M.hopA=1;shock(L.mic.x,L.mic.y,.5,1400);
  const Lend=L.LEND||CUM[CUM.length-1];
  addFx(.7,q=>{const Lq=Lend*eout(q);let o='';for(let j=0;j<6;j++){const d=Lq-j*26;if(d<0)continue;const pp=at(d),k=1-j/6,r=(5+4*Math.sin(q*30+j))*k;
    o+=`<path transform="translate(${pp[0].toFixed(1)} ${(pp[1]+Math.sin(j*2.3)*14).toFixed(1)}) rotate(${(q*400+j*50).toFixed(0)}) scale(${(r/10).toFixed(3)})" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill="${j%2?'#FFF8EC':[BL,YE,OR][j%3]}" opacity="${k.toFixed(2)}"/>`}return o});
  setTimeout(()=>{if(M.mode!=='rest')return;applyChop(true);drawStatic();crtSingBack()},700)}
// ---------- taps ----------
function pt(e){const r=root.getBoundingClientRect();return {x:(e.clientX-r.left-FIT.ox)/FIT.s,y:(e.clientY-r.top-FIT.oy)/FIT.s}}
function near(p,x,y,r){return Math.hypot(p.x-x,p.y-y)<r}
function hitButton(p){if(!UIS.on){if(!UIS.chan)return null;for(const b of L.btn)if(b.id==='chan'&&Math.abs(p.x-b.x)<b.w/2+6&&Math.abs(p.y-b.y)<b.h/2+6)return 'chan';return null}for(const b of L.btn)if(Math.abs(p.x-b.x)<b.w/2+6&&Math.abs(p.y-b.y)<b.h/2+6)return b.id;return null}
const H={};  // extra handlers other parts plug in (editing, Library)
root.addEventListener('pointerdown',e=>{ac();wake();const p=pt(e);
  if(window.CRTLIB&&CRTLIB.isOpen()){CRTLIB.down(p,e);return}
  if(M.mode==='rec'){stopRec();return}
  if(['leap','count','stopped','intro'].includes(M.mode))return;
  const m=M.mode==='hero'?L.hero:L.mic,onMic=near(p,m.x,m.y,104*m.s)||(Math.abs(p.x-m.x)<48*m.s&&p.y>m.y&&p.y<m.y+260*m.s);if(onMic){SFX.tap();startFlow();return}
  const b=hitButton(p);
  if(M.mode==='hero')return;
  if(b==='wand'){if(S.take)magicSplit();return}
  if(b==='undo'){undoTake();return}
  if(b==='fx'){$('dkFx').click();return}
  if(b==='chan'){$('dkMode').click();return}
  if(b==='tile'){window.CRTLIB&&CRTLIB.open();return}
  if(H.down&&H.down(p,e))return;
  for(let i=0;i<Math.min(8,S.pads.length);i++)if(near(p,L.slots[i][0],L.slots[i][1],L.bud*.6)){poke(i);M.hop=q12(now());M.hopA=1;return}
  if(S.take&&M.mode!=='hero'){for(const r of L.rows)if(Math.abs(p.y-r.y)<56*L.k){const f=r.f0+(p.x-r.x0)/(r.x1-r.x0)*(r.f1-r.f0);if(f>=r.f0&&f<=r.f1){const i=partAt(f);if(i>=0){poke(i);lit[i]=1;drawStatic();setTimeout(()=>{lit[i]=0;drawStatic()},350);return}}}}
});
// ---------- follow the app ----------
function visible(){return typeof cur!=='undefined'&&cur==='record'}
let wasBoot=true,lastLay='';
/* 17 Dec iPad portrait (typed + voice 17:25): the iPhone rainbow shape, made wider. Phone layout scaled to the screen height;
   only the straight middle band (x 80..330) stretches to the screen width, so corners stay round and the tail still runs off
   the left edge. Voice notes: less empty headroom (content moves up, rows spread apart, bottom row stays), thicker rainbow,
   bigger buddies bunched toward the middle (looser than iPhone), heart a bit off the wall, undo tucked top-right by the mic. */
const WP={r2:418,r3:561,a:80,b:330,top:45,bot:676,thick:1.25,big:1.25,gap:1.35,heartX:60};
/* 17 Dec 20:27: (2) the top gap follows the device's own safe area (camera cutout / status bar) plus a margin, never less than the drawn default */
function safeTopPx(){try{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden';document.body.appendChild(d);const h=d.getBoundingClientRect().height;d.remove();return h||0}catch(e){return 0}}
function widePhone(W,H){const P=D.phone,U=D.upright,s=H/P.H,a=WP.a,b=WP.b,ex=W-P.W*s;if(ex<=0)return P;const kk=((b-a)*s+ex)/((b-a)*s),
    topU=Math.max(WP.top,safeTopPx()/(H/P.H)+8-24),ky=(WP.bot-topU)/(WP.bot-110);
  const X=x=>x<=a?x*s:x>=b?b*s+ex+(x-b)*s:a*s+(x-a)*s*kk,
    // 17 Dec voice 17:29: even out the elbows: rows 1-3 sit closer together up top, giving the bottom gap (heart) more room.
    // Each row keeps a +-16 band unchanged (its round corners), only the straight drops between rows shrink or grow.
    RK=[[290,290],[450,WP.r2],[588,WP.r3],[674,674]],R=y=>{if(y<=RK[0][0]+16)return y;for(let i=0;i<RK.length;i++){const [o,n]=RK[i];if(Math.abs(y-o)<=16)return y+n-o;
      if(i<RK.length-1&&y>o+16&&y<RK[i+1][0]-16){const o2=RK[i+1][0],n2=RK[i+1][1];return (n+16)+(y-o-16)*((n2-16)-(n+16))/((o2-16)-(o+16))}}return y},
    Y=y0=>{const y=R(y0);return s*(y>=WP.bot?y:WP.bot-(WP.bot-y)*ky)},mp=o=>Object.assign({},o,{x:X(o.x),y:Y(o.y)});
  const pts=P.pts.map(([x,y])=>[+X(x).toFixed(1),+Y(y).toFixed(1)]);
  const c0=[0],c1=[0];for(let i=1;i<P.pts.length;i++){c0.push(c0[i-1]+Math.hypot(P.pts[i][0]-P.pts[i-1][0],P.pts[i][1]-P.pts[i-1][1]));c1.push(c1[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
  const arc=v=>{let i=c0.findIndex(c=>c>=v);if(i<=0)return v*s;const t=(v-c0[i-1])/(c0[i]-c0[i-1]||1);return c1[i-1]+t*(c1[i]-c1[i-1])};
  // buddies: bigger, centred on the row, spacing bud*gap; perched on the lane like on iPhone (offset grows with size)
  const bud=P.bud*s*WP.big,cx=(X(52)+X(340))/2,sp=bud*WP.gap,lift=(34*WP.big+4)*s,rowY=[Y(588),Y(674)];
  const near=(x,y)=>{let bi=0,bd=1e9;for(let i=0;i<pts.length;i++){const d=(pts[i][0]-x)**2+(pts[i][1]-y)**2;if(d<bd){bd=d;bi=i}}return c1[bi]};
  const tS=P.tile.s*s*WP.big,hp=[WP.heartX*s,rowY[1]-34*s*WP.big],tile={x:hp[0],y:hp[1],s:tS};
  // 21:39: the bottom row never touches the heart: it centres in the space between the heart and the right-hand curve
  const bL=hp[0]+tS/2+14*s,bR=X(338)-18*s*WP.thick,sp1=Math.min(sp,(bR-bL-bud)/3),cx1=(bL+bR)/2;
  const slots=[],lslot=[];for(let i=0;i<8;i++){const r=i<4?0:1,k=i%4,x=r?cx1+(k-1.5)*sp1:cx+(k-1.5)*sp;slots.push([x,rowY[r]-lift]);lslot.push(near(x,rowY[r]))}
  const ux=X(340),uy=Y(P.mic.y)+6*s,ui=U.ui.replace(/<g transform="translate\([0-9.]+ [0-9.]+\) scale\(1.45\)">(?=[\s\S]*$)/,`<g transform="translate(${ux.toFixed(1)} ${uy.toFixed(1)}) scale(1.45)">`);
  const bt=id=>U.btn.find(q=>q.id===id),pu=P.btn.find(q=>q.id==='undo');
  return Object.assign({},P,{W,H,pts,rows:P.rows.map(r=>Object.assign({},r,{y:Y(r.y),x0:X(r.x0),x1:X(r.x1)})),
    LA:arc(P.LA),LE1:arc(P.LE1),LE2:arc(P.LE2),LB:arc(P.LB),LEND:c1[c1.length-1],slots,lslot,
    mic:Object.assign(mp(P.mic),{s:P.mic.s*s}),bubble:mp(P.bubble),heroBubble:mp(P.heroBubble),tile,
    hero:{x:W/2,y:Y(P.hero.y),s:P.hero.s*s},bud,lane:P.lane.map(v=>v*s*WP.thick),k:s,edge:P.edge*s,bs:U.bs,ts:U.ts,tw:U.tw,ui,tag:U.tag,tagPlain:U.tagPlain,
    btn:[bt('chan'),bt('wand'),bt('fx'),{id:'undo',x:ux,y:uy,w:pu.w*1.45,h:pu.h*1.45},{id:'tile',x:tile.x,y:tile.y,w:tile.s,h:tile.s}]})}
/* 17 Dec voice: the iPhone has the same empty headroom. PREVIEW ONLY (?tall=a|b) until the iPad sample is approved.
   a = content moves up into the empty top (rows spread a little, bottom row stays); b = a + rows 1-3 evenly spaced like the iPad draft. */
function tallPhone(v){const P=D.phone,top=Math.max(62,safeTopPx()/(innerWidth/P.W)+8-24),bot=676,ky=(bot-top)/(bot-110),
    RK=v==='b'?[[290,290],[450,418],[588,561],[674,674]]:[[290,290],[450,450],[588,588],[674,674]],
    R=y=>{if(y<=RK[0][0]+16)return y;for(let i=0;i<RK.length;i++){const [o,n]=RK[i];if(Math.abs(y-o)<=16)return y+n-o;
      if(i<RK.length-1&&y>o+16&&y<RK[i+1][0]-16){const o2=RK[i+1][0],n2=RK[i+1][1];return (n+16)+(y-o-16)*((n2-16)-(n+16))/((o2-16)-(o+16))}}return y},
    Y=y0=>{const y=R(y0);return y>=bot?y:bot-(bot-y)*ky},mp=o=>Object.assign({},o,{y:Y(o.y)});
  const pts=P.pts.map(([x,y])=>[x,+Y(y).toFixed(1)]);
  const c0=[0],c1=[0];for(let i=1;i<P.pts.length;i++){c0.push(c0[i-1]+Math.hypot(P.pts[i][0]-P.pts[i-1][0],P.pts[i][1]-P.pts[i-1][1]));c1.push(c1[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
  const arc=v=>{let i=c0.findIndex(c=>c>=v);if(i<=0)return v;const t=(v-c0[i-1])/(c0[i]-c0[i-1]||1);return c1[i-1]+t*(c1[i]-c1[i-1])};
  const r1=Y(588),r2=Y(674),uy=Y(163);
  /* 21:39: the bottom row of buddies centres between the heart and the right-hand curve, so it never touches the heart */
  const nearA=(x,y)=>{let bi=0,bd=1e9;for(let i=0;i<pts.length;i++){const d=(pts[i][0]-x)**2+(pts[i][1]-y)**2;if(d<bd){bd=d;bi=i}}return c1[bi]},
    bL=90,bR=338-18,bsp=Math.min(66,(bR-bL-P.bud)/3),bcx=(bL+bR)/2,
    /* 21:51: iPhone heart sits evenly spaced between the wall and the first bottom-row buddy */
    hp=v==='b'?[(bcx-1.5*bsp-P.bud/2)/2,r2-34]:[P.tile.x,r2-34],
    SL=P.slots.map(([x,y],i)=>{if(y<600)return [[x,r1-34],arc(P.lslot[i])];const k=i-4,nx=bcx+(k-1.5)*bsp;return [[nx,r2-34],nearA(nx,r2)]});
  return Object.assign({},P,{pts,rows:P.rows.map(r=>Object.assign({},r,{y:Y(r.y)})),LA:arc(P.LA),LE1:arc(P.LE1),LE2:arc(P.LE2),LB:arc(P.LB),LEND:c1[c1.length-1],
    slots:SL.map(q=>q[0]),lslot:SL.map(q=>q[1]),mic:mp(P.mic),bubble:mp(P.bubble),heroBubble:mp(P.heroBubble),tile:Object.assign({},P.tile,{x:hp[0],y:hp[1]}),
    hero:mp(P.hero),ui:P.ui.replace('translate(340.0 163.0) scale(1)',`translate(340.0 ${uy.toFixed(1)}) scale(1)`),
    btn:P.btn.map(q=>q.id==='undo'?Object.assign({},q,{y:uy}):q.id==='tile'?Object.assign({},q,{x:hp[0],y:hp[1]}):q)})}
let TALL=null;
let WIDE=null;
function pickLayout(){const n=(typeof LAYOUT!=='undefined'&&LAYOUT.name)||'phonep',nl=n==='padp'?(WIDE&&WIDE.W===innerWidth&&WIDE.H===(window.fullH?fullH():innerHeight)?WIDE:(WIDE=widePhone(innerWidth,window.fullH?fullH():innerHeight))):(n==='pad'||n==='phonel')?D.sideways:(()=>{const t=(new URLSearchParams(location.search)).get('tall')||'b';if(t==='off')return D.phone;   /* 17 Dec 19:16: iPhone takes the iPad's spacing (B) */return TALL&&TALL._v===t?TALL:(TALL=Object.assign(tallPhone(t),{_v:t}))})(),sig=(nl===D.phone?'p':nl===TALL?'t':nl===WIDE?'w':'s')+innerWidth+'x'+(window.fullH?fullH():innerHeight);
  if(sig!==lastLay){lastLay=sig;L=nl;prep();fitLayers();Object.values(Lr).forEach(g=>{g.innerHTML='';g._h=null;g._k=null});micBuilt='';micLast='';micBG=null;micBox=null;budsBuilt='';imgClearAll();envFor=null;if(window.CRTLIB)CRTLIB.relayout&&CRTLIB.relayout()}}
// ALIGNMENT GUARD (17 Dec, your note: the light at the rainbow's head sat off the rainbow): if the TV's size changes after it has
// laid itself out (the iPhone home-screen app can do this), the canvases stretch but placed pictures don't. Re-lay out whenever it happens.
try{new ResizeObserver(()=>{if(root.classList.contains('hide'))return;const w=root.clientWidth,h=root.clientHeight;if(w&&h&&(Math.abs(w-FIT.w)>1||Math.abs(h-FIT.h)>1)){lastLay='';pickLayout();BASE.dirty=true;drawStatic();loop()}}).observe(root)}catch(e){}
function sync(){pickLayout();const on=visible();root.classList.toggle('hide',!on);document.documentElement.classList.toggle('tv',on);
  // the strip under the iPhone home bar shows the page colour, not our screen: keep it the tube's edge colour while the TV is on
  {const bg=on?'#151417':'';document.documentElement.style.background=bg;document.body.style.background=bg}
  if(on){if(wasBoot&&M.mode==='rest'&&typeof recHero!=='undefined'&&recHero){M.mode='hero';heroT0=now();bubble('TAP ME!')}wasBoot=false;drawStatic()}}
// bake every face in the quiet moments so the first time he pulls one it's already there
{const q=[...Object.keys(D.MICF).filter(k=>k.startsWith('p_bean')),...Object.keys(window.CRTFACES||{}),...Object.keys(D.MICF).filter(k=>/^p_(happy|dreamy)/.test(k))].slice(0,20);   /* 17 Dec: bake at most 20 ahead (memory) */addEventListener('pointerdown',()=>{window.__lastTouch=now()},true);const warm=()=>{if(!q.length)return;if(!root.classList.contains('hide')&&M.mode==='rest'&&!FRESHOPEN&&!document.getElementById('boot')&&!(window.CRTGUIDE&&document.querySelector('.crtg:not(.hide)'))&&now()-(window.__lastTouch||0)>4&&!BUL.held&&!BUL.rel&&!fx.length&&!PFX.length){const f=q[0];const a=micCrispSprite(f),b=micGlowSprite(f);if(a&&b)q.shift()}setTimeout(warm,1500)};setTimeout(warm,8000)}   /* 19 Dec iPad log: each bake blocked the screen ~0.5s and it ran during PRESS START, the opening and the menu (1-2 fps). Now only on the main screen after 4s untouched, one every 1.5s */
window.CRT={_ui:()=>({on:UIS.on,chan:UIS.chan}),_perf:()=>PERF,_pp:{partsPic,statSprite,BASE,SPR,RBG,STAT,pending:()=>Object.keys(sprWait).length,t0:()=>M.t0,now:()=>now(),pose:()=>{const p=micPose(now());return [p.x,p.y,p.s,p.sx,p.sy,p.rot].map(v=>+(+v).toFixed(3))}},faceId:()=>FXF.id,bulge,bulgeMap,bulgePt,BUL,unmapX,letGo,liftOn:()=>BUL.held&&LF.on,liftExtent,liftScale:()=>LF.on?LF.w[LF.N>>1]:1,safeTop,dbgPoof:()=>{const dv=visEnd(),e=at(dv),e2=at(dv-20),nl=Math.hypot(e[0]-e2[0],e[1]-e2[1])||1;poof(e[0],e[1],(e2[0]-e[0])/nl,(e2[1]-e[1])/nl)},dbgArrived:()=>arrived,PIANO,dbgHideUI:()=>{UIS.early=false;set('UI','');BASE.dirty=true},dbgRewind:()=>{M.mode='rewind';M.t0=now();arrived=S.pads.map(()=>true);REW.lastSlot=-1;REW.firstT=null;drawStatic();loop()},lipSync,dbgEnergy:(q,c)=>addFxB(3,k=>{const Lq=L.LA+(L.LEND-L.LA)*q;return energy(Lq,1,c||BL,5,130,1)+litBuddies(Lq,c||BL,-1)}),dbgLof:f=>[Lof(f),LofLin(f)],editPulse,startFlow,dbgLq:j=>(L.lslot[j]-L.LA)/(L.LEND-L.LA),faceSvg:id=>D.MICF[id],intro:p=>{const F_=FIT;M.from={x:(p.x-F_.ox)/F_.s,y:(p.y-F_.oy)/F_.s,s:p.s/F_.s};M.dest=p.toMic?'mic':'hero';M.mode='intro';
    if(p.toMic){M.t0=now();CV.MICC.style.visibility='hidden';micLast='';bubble('');drawStatic();
      [523.25,587.33,659.25,698.46].forEach((f,j)=>tone(f,f,.22,.07,'triangle',.14+j*.09));   // 17 Dec sound flow: a run up C D E F as he takes off
      setTimeout(()=>{tone(392,392,.5,.08,'triangle');tone(784,784,.35,.03,'sine');shake={t:now(),a:1.2};sparks(L.mic.x,L.mic.y+40,INK)},JMP.f*1000);   // lands on G
      setTimeout(()=>{M.dest='';M.mode='rest';if(!window.__testNoFlow)FRESHOPEN=true;drawStatic();if(!window.__testNoFlow)startFlow({landed:true})},JMP.e*1000);return}   // (the health check skips the boot without starting a recording)M.t0=now();CV.MICC.style.visibility='hidden';micLast='';bubble('');drawStatic();SFX.hop();
    setTimeout(()=>{addFx(.7,k=>ring(M.from.x,M.from.y,(60+260*eout(k))*L.hero.s/.95,INK,5*(1-k)+1,.7*(1-k)))},170);
    setTimeout(()=>{SFX.land();shake={t:now(),a:1.5}},500);
    setTimeout(()=>{M.mode='hero';heroT0=now();BASE.tag='';drawStatic();SFX.pop();if(p.go){react('ready',600);setTimeout(()=>{if(M.mode==='hero')startFlow()},380)}else bubble('TAP ME!')},1000)},shock,sprite,imgAt,imgHide,budSpriteSp,react:(i,side,amp)=>{BUD.react[i]={t0:now(),side:side||1,amp:amp??1};loop()},micHop:(amp)=>{M.hop=q12(now());M.hopA=1;M.hopA=amp??1;loop()},BASEel:CV.BASE,setFace:f=>{face=f;loop()},popBadge,poke,tone,noise,screenGrad,COLS:()=>COLORS,W,sync,draw:drawStatic,drawBuddies:()=>{budsBuilt='';drawBuddies()},M,L:()=>L,H,set,Lr,addFx,bubble,budOf,budFace,budSprite,heartSVG,tileSVG,ring,orb,sparks,landSquash,partAt,segsOf,Lnear,at,SFX,loop,shakeIt:a=>{shake={t:now(),a}},pt,near,now,ease,eout,outback,q12,svg,root,FIT:()=>FIT,lit:()=>lit,dbgLive:()=>LIVE,react,dbgSwell:(a,b,v)=>swell(a,b,v),tileHide:h=>{if(UIS.tile===!h)return;UIS.tile=!h;drawStatic()},arrivedSet:v=>{arrived=v;budsBuilt=''},slide,rideNew:(i,moves)=>{arrived=S.pads.map((_,j)=>j!==i&&!moves.some(m=>m[0]===j));budsBuilt='';drawBuddies();slide(moves);ride(i,singCancel);setTimeout(()=>{if(arrived&&arrived.every(Boolean)){arrived=null;budsBuilt='';drawBuddies()}},2600)},lightOrb};
const wrap=(n,after)=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{after()}catch(e){console.warn(e)}return r}};
wrap('show',sync);wrap('renderRecord',()=>{if(M.mode!=='rec'&&M.mode!=='stopped')drawStatic()});
window.singBack=crtSingBack;
prep();setTimeout(sync,0);addEventListener('resize',()=>setTimeout(sync,60));setInterval(()=>{if(!root.classList.contains('hide')!==visible()){if(document.getElementById('boot'))wasBoot=true;sync()}},250);
})();
