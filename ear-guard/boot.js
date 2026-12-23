// Echo Pop startup: a dark CRT screen where the mic buddy waits for a tap, then the signature loop plays
// and the logo builds with it. Ends with a CRT switch-off into Record. Tap during the show to skip.
(()=>{
const EV={"kick": [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0], "bass": [0.5, 1.0, 1.5, 2.0, 2.5, 3.0], "mel": [1.0, 1.25, 1.5, 1.75], "answer": [2.0, 2.25, 2.5, 2.75], "pop": [3.0]}, FACES={"wait": "<path d=\"M-46 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-16 28 h32 q0 20 -16 20 q-16 0 -16 -20z\" fill=\"#F6D3A1\"/><path d=\"M-8 41 q8-6 16 0 q-8 7 -16 0z\" fill=\"#1E1D20\"/>", "listen": "<path d=\"M-46 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-12 34 q12 8 22 -4\" stroke=\"#F6D3A1\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "sing": "<path d=\"M-46 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"0\" cy=\"38\" rx=\"11\" ry=\"13\" fill=\"#F6D3A1\"/><ellipse cx=\"0\" cy=\"44\" rx=\"6\" ry=\"4\" fill=\"#1E1D20\"/>", "cheer": "<path d=\"M-46 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18 8 q14-18 28 0\" stroke=\"#F6D3A1\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-22 26 h44 q0 30 -22 30 q-22 0 -22 -30z\" fill=\"#F6D3A1\"/><path d=\"M-12 45 q12-9 24 0 q-12 10 -24 0z\" fill=\"#1E1D20\"/>"}, HANDLE="M-30 92 L30 92 L18 236 Q18 250 0 250 Q-18 250 -18 236 Z";
const BL='#3BA7D3',YE='#F6B41C',OR='#E5571F',INK='#F6D3A1',DUR=3.3;   // 17 Dec: the show ends as he lands from his POP! jump (was 4.1 + .35)
const y0=128,h=24;
const STR=[BL,YE,OR].map((c,i)=>`<path d="M0 ${y0+i*h} H${216-i*6} l-6 ${h-3} H0z" fill="${c}"/>`);
const WORD=`<g transform="translate(226 ${y0+60}) skewX(-12)"><text font-family="EPSpartan" font-size="82" fill="${INK}" letter-spacing="-3">Echo</text></g>`;
const TAGIN=`<g transform="skewX(-12)"><rect x="-96" y="-20" width="192" height="40" rx="3" fill="${INK}"/><text x="0" y="11" text-anchor="middle" font-family="EPSpartan" font-size="32" fill="#2B2A2D" letter-spacing="1">POP!</text></g>`;
const MLINE='#F3C48A';
const MIC=`<g fill="#1E1D20" stroke="${MLINE}" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><path d="${HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>`;
// power-on timeline for him (seconds from load): a point of light at .45, blooms, draws his head from the top round, then the handle, fills, face appears
const DRAW={pt:.55,bloom:.8,head:1.0,handle:1.85,fill:2.27,face:2.6,end:2.5,d0:.62,d1:2.27}   /* 21:22: the line finishes exactly as the burst goes off; 21:29 face gets its own beat AFTER the pop */,SH=DRAW.d1+.03-1.55;   // 16 Dec review: slower, so you actually watch his outline being drawn
// 17 Dec (beat 3 talk): the line is a MIX of slow stretches and fast pushes with eases between, brightest on the pushes
const DKEY=[[0,0],[.16,.04],[.36,.38],[.48,.45],[.58,.48],[.68,.63],[.79,.69],[.91,.95],[1,1]];
function dCurve(u){u=clamp(u);const K=DKEY,n=K.length;let i=0;while(i<n-2&&u>K[i+1][0])i++;
  const m=K.map((k,j)=>{if(j===0||j===n-1)return 0;const a=(K[j][1]-K[j-1][1])/(K[j][0]-K[j-1][0]),b=(K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]);return a*b<=0?0:2/(1/a+1/b)});
  const [x0,y0]=K[i],[x1,y1]=K[i+1],h=x1-x0,s=(u-x0)/h,s2=s*s,s3=s2*s;
  const P=(2*s3-3*s2+1)*y0+(s3-2*s2+s)*h*m[i]+(-2*s3+3*s2)*y1+(s3-s2)*h*m[i+1];
  const dP=((6*s2-6*s)*y0+(3*s2-4*s+1)*h*m[i]+(-6*s2+6*s)*y1+(3*s2-2*s)*h*m[i+1])/h;return [P,dP]}
function drawIn(t){if(t>=DRAW.end)return null;const k=(a,b)=>clamp((t-a)/(b-a)),u=k(DRAW.d0,DRAW.d1),[P,dP]=dCurve(u);return {P,spd:clamp(dP/2.6),u   /* starts moving straight away (carries the squeeze's momentum), eases into the last of the collar */,fill:k(DRAW.fill,DRAW.end),face:k(DRAW.face,DRAW.end),t}}
// 21:08 (voice notes): ONE light does it all. The screen's glow squeezes down into a single dot (tvOn), and that same dot draws
// him in ONE continuous line: round his head from where the handle joins, straight on down the handle, then round the collar.
// The line gets hotter and brighter as it goes (he charges up instead of dimming); he fills in at his brightest, then bursts.
const A0=114,COLLAR="M-33 76 H33 A11 11 0 0 1 33 98 H-33 A11 11 0 0 1 -33 76";
const DLEN={head:2*Math.PI*88,handle:410,collar:200};DLEN.all=DLEN.head+DLEN.handle+DLEN.collar;
let MEAS={};function pathAt(key,d,u){try{if(!MEAS[key]){const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);sv.appendChild(p);document.body.appendChild(sv);MEAS[key]={p,len:p.getTotalLength()}}
  const q=MEAS[key].p.getPointAtLength(Math.max(0,Math.min(1,u))*MEAS[key].len),a=6*Math.PI/180;return [q.x*Math.cos(a)-q.y*Math.sin(a),q.x*Math.sin(a)+q.y*Math.cos(a)]}catch(e){return [0,120]}}
function startPt(){const a=A0*Math.PI/180;return [88*Math.cos(a),88*Math.sin(a)]}
function drawMIC(d,layer){const G=layer==='g',P=d.P,f=d.fill,dl=P*DLEN.all,h=clamp(dl/DLEN.head),cl=clamp((dl-DLEN.head)/DLEN.collar),hd=clamp((dl-DLEN.head-DLEN.collar)/DLEN.handle);   /* 21:22: top to bottom: head, then collar, then down the handle */
  const dash=v=>`pathLength="1" stroke-dasharray="${v.toFixed(4)} 2"`,H6=`<g transform="rotate(6)">`,hdl=c=>`${H6}<path d="${HANDLE}" fill="${c}"/></g>`,col=c=>`${H6}<path d="${COLLAR}" fill="${c}"/></g>`,
    mk=(id,cover)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="1000"><rect x="-400" y="-400" width="800" height="1000" fill="#fff"/>${cover}</mask>`;
  // the three parts, each as a function of its own dash so the same shapes make the line, its glow and its hot stretch
  const head=a=>`<g mask="url(#bootmh)"><circle r="88" transform="rotate(${A0})" ${a}/></g>`,hand=a=>`<g mask="url(#bootmc)">${H6}<path d="${HANDLE}" ${a}/></g></g>`,coll=a=>`${H6}<path d="${COLLAR}" ${a}/></g>`;
  const all=(hv,dv,cv)=>(hv>0?head(dash(hv)):'')+(dv>0?hand(dash(dv)):'')+(cv>0?coll(dash(cv)):'');
  const seg=(v,len)=>{const a0=Math.max(0,v-90/len);return `pathLength="1" stroke-dasharray="0 ${a0.toFixed(4)} ${(v-a0).toFixed(4)} 2"`};
  const SP=d.spd||0,seg2=(v,len)=>{const a0=Math.max(0,v-(50+170*SP)/len);return `pathLength="1" stroke-dasharray="0 ${a0.toFixed(4)} ${(v-a0).toFixed(4)} 2"`};
  const hotA=(h>0&&h<1?head(seg2(h,DLEN.head)):'')+(hd>0&&hd<1?hand(seg2(hd,DLEN.handle)):'')+(cl>0&&cl<1?coll(seg2(cl,DLEN.collar)):'');
  // charge: the drawn line warms from his outline colour toward white-hot and its glow grows as more of him exists
  const ch=P,lineCol=mixC(MLINE,'#FFFAF0',ch*.85);
  let o=`<defs>${mk('bootmh',hdl('#000')+col('#000'))}${mk('bootmc',col('#000'))}<radialGradient id="bootbl"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".16" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".34" stop-color="#FFD7A0" stop-opacity=".75"/><stop offset=".6" stop-color="#F0A050" stop-opacity=".28"/><stop offset="1" stop-color="#F0A050" stop-opacity="0"/></radialGradient>${BUILD()}</defs>`;
  // 21:16: NOT a thick cable. The line itself stays his normal weight and goes white-hot; the glow is light spreading off it
  // (only in the page's blurred glow copies), growing with the charge until it fills inside and around him.
  const bu=Math.pow(clamp(d.u||0),1.4);   // 17 Dec: the light inside him builds the whole time he's drawn, until it bursts
  if(bu>0)o+=`<circle r="${(80*Math.min(1,.35+h)).toFixed(1)}" fill="url(#bootin)" opacity="${(G?.9*bu:.85*bu).toFixed(2)}" style="mix-blend-mode:screen"/>`;
  if(!G)o+=`<g opacity="${(1-f).toFixed(2)}" fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="${lineCol}" stroke-width="7">${all(h,hd,cl)}</g><g stroke="#FFFFFF" stroke-width="${(7+3*SP).toFixed(1)}">${hotA}</g></g>`;
  else o+=`<g opacity="${(1-f).toFixed(2)}" fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="#FFE2B8" stroke-width="${(10+8*ch).toFixed(1)}" opacity="${(.35+.6*ch).toFixed(2)}">${all(h,hd,cl)}</g><g stroke="#FFFFFF" stroke-width="${(12+16*SP).toFixed(1)}">${hotA}</g></g>`;
  // fill in: his full drawing fades up over the lines, glowing hot, then settles
  if(f>0)o+=`<g opacity="${f.toFixed(2)}" fill="#1E1D20" stroke="${mixC(MLINE,'#FFF1DC',.7*(1-f))}" stroke-width="7" stroke-linejoin="round"><circle r="88"/><g transform="rotate(6)"><path d="${HANDLE}"/><rect x="-44" y="76" width="88" height="22" rx="11"/></g></g>`;
  // the drawing dot (the same light that came off the screen), with embers behind it
  if(P>0&&P<1){const tp=h<1?[88*Math.cos((A0+360*h)*Math.PI/180),88*Math.sin((A0+360*h)*Math.PI/180)]:cl<1?pathAt('c',COLLAR,cl):pathAt('h',HANDLE,hd);
    o+=`<circle cx="${tp[0].toFixed(1)}" cy="${tp[1].toFixed(1)}" r="${(30+14*ch+34*SP).toFixed(1)}" fill="url(#bootbl)" opacity="${(.55+.45*SP).toFixed(2)}" style="mix-blend-mode:screen"/>`;
    for(let e=1;e<=5;e++){const pe=P-e*.018;if(pe<0)continue;const de=pe*DLEN.all,eh=clamp(de/DLEN.head),ec=clamp((de-DLEN.head)/DLEN.collar),ed=clamp((de-DLEN.head-DLEN.collar)/DLEN.handle),
      p=eh<1?[88*Math.cos((A0+360*eh)*Math.PI/180),88*Math.sin((A0+360*eh)*Math.PI/180)]:ec<1?pathAt('c',COLLAR,ec):pathAt('h',HANDLE,ed),ang=e*2.3+P*40,dr=e*6;
      o+=`<circle cx="${(p[0]+Math.cos(ang)*dr).toFixed(1)}" cy="${(p[1]+Math.sin(ang)*dr+e*3).toFixed(1)}" r="${(3.6-e*.5).toFixed(1)}" fill="#FFF3DC" opacity="${(1-e/6).toFixed(2)}"/>`}}
  // at full charge (drawn + filling): a halo swells round him just before the burst
  if(false){const q=0;o=`<circle r="${(100+60*q).toFixed(1)}" fill="url(#bootbl)" opacity="${(.25+.55*q).toFixed(2)}" style="mix-blend-mode:screen"/>`+o}
  return o}
// the colour of the light that builds inside him (two options to compare in samples; 17 Dec: bright, but not flat white)
window.BOOTIN=window.BOOTIN||'gold';
function BUILD(){const o=window.BOOTIN==='cream'?['#FFFDF6','#FFF0CF','#FFD9A0']:['#FFF6DA','#FFD36A','#F6B41C'];
  return `<radialGradient id="bootin"><stop offset="0" stop-color="${o[0]}"/><stop offset=".45" stop-color="${o[1]}" stop-opacity=".85"/><stop offset=".85" stop-color="${o[2]}" stop-opacity=".35"/><stop offset="1" stop-color="${o[2]}" stop-opacity="0"/></radialGradient>`}
function mixC(a,b,k){k=Math.max(0,Math.min(1,k));const p=x=>[1,3,5].map(i=>parseInt(x.substr(i,2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')}
// his face arrives after his body is drawn: closed lines stretch on from the middle, a beat, then it blinks open with an overshoot
function faceArrive(t){const a=DRAW.face-.05,k=(t-a);if(k>=.75)return null;if(k<0)return {hide:true};
  if(k<.16){const u=k/.16;return {closed:true,sx:.15+.85*outc(u),sy:1}}
  if(k<.3)return {closed:true,sx:1,sy:1};
  const u=(k-.3)/.45,sy=u<.35?.15+1.1*outc(u/.35):1.25-.25*outc((u-.35)/.65)+.06*Math.sin((u-.35)*20)*(1-u),sx=u<.35?1.12-.06*(u/.35):1.06-.06*outc((u-.35)/.65);return {sx,sy}}
// while he waits he's alive: his eyes glance about now and then (toward you, to the side), and drift back
function glance(t){const c=(t-2)%9,side=Math.floor((t-2)/9)%2?1:-1;let x=0,y=0;if(c>4.5&&c<5.6){const k=c<4.72?(c-4.5)/.22:c>5.38?(5.6-c)/.22:1;x=7*side*k;y=(side<0?3:-2)*k}return [x,y]}   /* 17 Dec: one slow glance every 9 s, alternating sides */
const clamp=x=>Math.max(0,Math.min(1,x)),outc=x=>{x=clamp(x);return 1-Math.pow(1-x,3)};
const outBack=(x,o=1.7)=>{x=clamp(x);const c=o+1;return 1+c*Math.pow(x-1,3)+o*Math.pow(x-1,2)};
const pulse=(t,arr,d)=>{let s=0;for(const e of arr)if(t>=e)s+=Math.exp(-(t-e)/d);return Math.min(1.3,s)};
let L={};
function layout(W,H){ // A: he's the source (sideways + iPad); B: logo over mic (upright phone)
  const up=H>W,A=!up||Math.min(W,H)>=700;const o={W,H,A};
  if(A){const R=.64;let LS=W*(up?.9:.82)/(442+88*R);if(338*R*LS>.8*H)LS=.8*H/(338*R);
    o.LS=LS;o.MS=R*LS;const total=LS*(442+88*R),left=(W-total)/2;o.MX=left+88*o.MS;o.MY=(H-338*o.MS)/2+88*o.MS;o.LX=o.MX+70*LS;o.LY=(o.MY+16*o.MS)-60*LS}
  else{o.LS=W*.9/424;const lh=236*o.LS;o.MS=H*.3/338;const block=lh*.75+o.MS*338,top=(H-block)/2;
    o.LY=top-20*o.LS;o.LX=(W-424*o.LS)/2+70*o.LS;o.MX=W/2;o.MY=top+lh*.75+88*o.MS}
  return o}
const LP=(x,y)=>[L.LX+(x-70)*L.LS,L.LY+(y-104)*L.LS];
function micPose(t,idle){ // characters move on 2s: 12 drawings a second
  t=Math.floor(t*12)/12;let dy=0,sx=1,sy=1,rot=0,face='wait';
  if(idle){const c=t-2.2,n=Math.floor(Math.max(0,c)/3.9),u=c-n*3.9;if(c>0&&u>3.7&&u<3.86)face='@blink'}   /* 17 Dec, your note 'talks and looks around too much': just a blink about every 4 s, no face swaps */
  if(idle||t<1){const ph=(t%.5)/.5;dy=-8*Math.sin(ph*Math.PI);rot=2*Math.sin(ph*2*Math.PI);if(idle){const ph2=(t%1.2)/1.2;dy=-10*Math.sin(ph2*Math.PI);rot=2.5*Math.sin(ph2*2*Math.PI);
    if(t<2.2+SH){const k=clamp((t-1.55-SH)/.6),w=Math.sin(k*Math.PI*2.2)*(1-k);sx=1+.05*w;sy=1-.04*w;dy=t<1.55+SH?0:dy*k;rot=t<1.55+SH?0:rot*k}}}
  else if(false){}
  if(!idle&&t<.42){face='pop';const k=Math.max(0,t)/.42;dy=-46*Math.sin(k*Math.PI);rot=-5*Math.sin(k*Math.PI);sx=1-.03*Math.sin(k*Math.PI);sy=1+.03*Math.sin(k*Math.PI)}
  else if(idle||t<1){if(!idle){const ph=(t%.5)/.5;dy=-12*Math.sin(ph*Math.PI);rot=4*Math.sin(ph*2*Math.PI)}}
  else if(t<2){face='listen';const n=pulse(t,EV.mel,.12),sw=Math.sin(t*Math.PI*2.2);dy=10*n-4;rot=5*sw;sx=1+.02*n;sy=1-.02*n}
  else if(t<3){const hp=pulse(t,EV.answer,.11);face=hp>.4?'sing':'sing2';dy=-22*hp;sx=1-.02*hp;sy=1+.03*hp}
  else{face='cheer';const x=(t-3)/.62;if(x<1){const up=x<.3?outc(x/.3):x<.55?1-.06*((x-.3)/.25):1-.06-.94*Math.pow((x-.55)/.45,2);dy=-95*up}}   /* 17 Dec beat 5: jumps on POP! with a little hang time, lands as the show ends */
  return {dy:dy*L.MS/1.18,sx,sy,rot,face}}
let NOMIC=false,lastT=0,lastIdle=true;
function scene(t,layer,idle){
  const P=layer;let defs='',g='',parts=[];const A=L.A;
  if(!idle){
    const sounds=[EV.kick,EV.bass,EV.mel.concat(EV.answer)];
    for(let i=0;i<3;i++){const on_t=sounds[i][0];if(t<on_t)continue;
      const k=clamp((t-on_t)/.32),on=outc(k),ent=Math.exp(-(t-on_t)/.28),pl=pulse(t,sounds[i],.15);let el;
      if(A){const w=4+212*outBack(k,.6),cid=P+'sc'+i;defs+=`<clipPath id="${cid}"><rect x="-20" y="${y0+i*h-6}" width="${(w+20).toFixed(1)}" height="${h+8}"/></clipPath>`;el=`<g clip-path="url(#${cid})">${STR[i]}</g>`}
      else{const dx=-300*(1-outc(k));el=`<g transform="translate(${dx.toFixed(1)} 0)">${STR[i]}</g>`}
      parts.push([0,layer==='c'?on:Math.min(1.6,on*(.45+.55*pl)+1.3*ent),el])}
    const c0=EV.mel[0];if(t>=c0){const k=clamp((t-c0)/.95),on=outc(k),pl=pulse(t,EV.mel,.18);parts.push([(1-on)*14,layer==='c'?on:on*(.5+.45*pl)+.9*Math.exp(-(t-c0)/.4),WORD])}
    parts.forEach(([bl,op,el],j)=>{const fid=P+'lf'+j;g+=`<filter id="${fid}" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="${bl.toFixed(2)}"/></filter><g filter="url(#${fid})" opacity="${(layer==='c'?Math.min(1,op):op).toFixed(3)}">${el}</g>`});
    if(A){EV.answer.forEach((e,n)=>{const last=n===EV.answer.length-1,span=last?EV.pop[0]-e:.32,a=(t-e)/span;if(a<0||a>1.15)return;
      const xend=last?440:232,x=-10+(xend+10)*clamp(a),fade=a<=1?1:1-(a-1)/.15,gid=P+'hg'+n,cid=P+'hc'+n;
      let clip=[0,1,2].map(i=>`<path d="M0 ${y0+i*h} H${216-i*6} l-6 ${h-3} H0z"/>`).join('');
      if(last)clip+=`<text transform="translate(226 ${y0+60}) skewX(-12)" font-family="EPSpartan" font-size="82" letter-spacing="-3">Echo</text>`;
      defs+=`<clipPath id="${cid}">${clip}</clipPath><linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="#FFF6E2" stop-opacity="0"/><stop offset=".5" stop-color="#FFF6E2"/><stop offset="1" stop-color="#FFF6E2" stop-opacity="0"/></linearGradient>`;
      g+=`<g clip-path="url(#${cid})"><rect x="${(x-60).toFixed(1)}" y="${y0-30}" width="120" height="140" fill="url(#${gid})" opacity="${((layer==='c'?.8:1.4)*fade).toFixed(2)}"/></g>`})}}
  const logo=`<g transform="translate(${L.LX} ${L.LY}) scale(${L.LS}) translate(-70 -104)">${g}</g>`;
  let tag='';const hit=EV.pop[0];
  if(!idle){
    if(A){if(t>=hit-.02){const k=clamp((t-hit+.02)/.28),s=(.55+.45*outBack(k,2.2))*L.LS,pl=pulse(t,EV.pop,.25),[hx,hy]=LP(328,218),op=layer==='c'?clamp(k*4):.5*clamp(k*4)+1.1*pl;
      tag=`<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) scale(${s.toFixed(3)})" opacity="${op.toFixed(3)}">${TAGIN}</g>`}}
    else{const e=EV.answer[EV.answer.length-1];if(t>=e){const [hx,hy]=LP(328,218),k=clamp((t-e)/(hit-e)),ke=k*k*(3-2*k);
      const x=L.MX+(hx-L.MX)*ke,y=L.MY+(hy-L.MY)*ke-60*(L.MS/1.18)*Math.sin(k*Math.PI),s=(.35+.65*ke)*L.LS,pl=pulse(t,EV.pop,.25),op=layer==='c'?clamp(k*3):.5*clamp(k*3)+.9*pl;
      tag=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" opacity="${op.toFixed(3)}">${TAGIN}</g>`}}}
  const p=micPose(t,idle);
  const DR=idle?drawIn(t):null;
  const CF=window.CRTFACES,FM={wait:'tapme',listen:'listen1',sing:'s_singalong',sing2:'s_hum',cheer:'s_finish',pop:'ready'},fid=p.face[0]==='@'?p.face.slice(1):FM[p.face],face=((CF&&CF[fid])||FACES[p.face]||FACES.wait).split(INK).join(MLINE),GL=idle&&t>2+SH?glance(t-SH):[0,0],FA=idle?faceArrive(t):null,fstr=FA&&FA.closed?`<g stroke="${MLINE}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-44 0 H-24 M24 0 H44"/><path d="M-7 22 q7 5 14 0"/></g>`:face,mb=(DR?drawMIC(DR,layer):MIC)+(FA&&FA.hide?"":`<g transform="translate(${GL[0].toFixed(1)} ${GL[1].toFixed(1)})${FA?` translate(0 8) scale(${FA.sx.toFixed(3)} ${FA.sy.toFixed(3)}) translate(0 -8)`:""}">${fstr}</g>`),lineOnly=c=>mb.split('#1E1D20').join('none').split(MLINE).join(c);
  const fr=layer==='c'?`<g transform="translate(3.4 0)" opacity=".55">${lineOnly('#F6300F')}</g><g transform="translate(-3.4 0)" opacity=".35">${lineOnly('#3A4F8A')}</g>`:'';
  const micg=`<g transform="translate(${L.MX} ${(L.MY+p.dy).toFixed(1)}) scale(${L.MS}) translate(0 250) scale(${p.sx.toFixed(3)} ${p.sy.toFixed(3)}) rotate(${p.rot.toFixed(2)}) translate(0 -250)" opacity="${layer==='c'?1:.55}">${fr}${mb}</g>`;
  let rip='';
  if(!idle)EV.answer.forEach((e,i)=>{const a=t-e;if(a<0||a>.6)return;const K=L.MS/1.18,kk=a/.6;let r,w,o;
    if(A){r=(96+70*outc(kk))*K;w=(6*(1-kk)+2)*K;o=.45*Math.pow(1-kk,1.4)}else{r=(100+230*outc(kk))*K;w=(14*(1-kk)+3)*K;o=Math.pow(1-kk,1.4)}
    const col=A?INK:[BL,YE,OR,BL][i];rip+=`<circle cx="${L.MX}" cy="${(L.MY+p.dy).toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w.toFixed(1)}" opacity="${o.toFixed(2)}"/>`});
  if(!NOMIC){const K=L.MS/1.18,cs=[BL,YE,OR],R=(r,w,o,c)=>`<circle cx="${L.MX}" cy="${(L.MY+p.dy).toFixed(1)}" r="${(r*K).toFixed(1)}" fill="none" stroke="${c}" stroke-width="${(w*K).toFixed(1)}" opacity="${Math.max(0,o).toFixed(2)}"/>`;
    if(idle&&t>1.55+SH&&t<2.5+SH){const q=(t-1.55-SH)/.95;cs.forEach((c,j)=>{const qq=Math.min(1,q*(1+j*.12));rip+=R(100+(160+50*j)*outc(qq),10*(1-qq)+1.5,1-qq,c)})}
    // 21:08: the burst carries LIGHT: a flash of white-hot light blows out from him with the rings (a bright disc that expands and thins, and a white shock ring ahead of the colours)
    if(idle?t>1.52+SH&&t<2.1+SH:t<.58){const q=idle?(t-1.52-SH)/.58:Math.max(0,t)/.58,cx_=L.MX,cy_=(L.MY+p.dy);
      rip+=`<radialGradient id="bootburst${layer}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".45" stop-color="#FFF1DC" stop-opacity=".8"/><stop offset="1" stop-color="#FFD7A0" stop-opacity="0"/></radialGradient>`+
        `<circle cx="${cx_}" cy="${cy_.toFixed(1)}" r="${((120+260*outc(q))*K).toFixed(1)}" fill="url(#bootburst${layer})" opacity="${(.9*Math.pow(1-q,1.6)).toFixed(2)}" style="mix-blend-mode:screen"/>`+R(110+300*outc(Math.min(1,q*1.15)),14*(1-q)+2,Math.pow(1-q,1.2),'#FFFFFF')}
    if(idle&&t>2.6+SH){const n=Math.floor(t/1.5),k=(t%1.5)/1.3;[0,1].forEach(j=>{const q=(k-j*.14)/(1-j*.14);if(q>0&&q<1)rip+=R(112+130*outc(q),5*(1-q)+1.2,.6*(1-q),cs[(n+j)%3])})}
    {const hq=(t-EV.pop[0])/.7;if(!idle&&hq>=0&&hq<1){const cx_=L.MX,cy_=(L.MY+p.dy);
      rip+=`<radialGradient id="bootjoy${layer}"><stop offset="0" stop-color="#FFF6DA" stop-opacity="1"/><stop offset=".4" stop-color="#FFD36A" stop-opacity=".7"/><stop offset="1" stop-color="#F6B41C" stop-opacity="0"/></radialGradient>`+
        `<circle cx="${cx_}" cy="${cy_.toFixed(1)}" r="${((110+230*outc(hq))*K).toFixed(1)}" fill="url(#bootjoy${layer})" opacity="${(.85*Math.pow(1-hq,1.5)).toFixed(2)}" style="mix-blend-mode:screen"/>`;
      cs.forEach((c,j)=>{const qq=Math.min(1,hq*(1+j*.15));rip+=R(105+(200+60*j)*outc(qq),12*(1-qq)+1.5,1-qq,c)});
      for(let j=0;j<16;j++){const a=j/16*Math.PI*2+.2,r0=(120+150*outc(hq))*K,r1=r0+(40*(1-hq)+8)*K;rip+=`<path d="M${(cx_+Math.cos(a)*r0).toFixed(1)} ${(cy_+Math.sin(a)*r0).toFixed(1)}L${(cx_+Math.cos(a)*r1).toFixed(1)} ${(cy_+Math.sin(a)*r1).toFixed(1)}" stroke="${cs[j%3]}" stroke-width="${(5*K).toFixed(1)}" stroke-linecap="round" opacity="${(1-hq).toFixed(2)}"/>`}}}
    if(!idle&&t<.6){const q=Math.max(0,t)/.6;cs.forEach((c,j)=>{rip+=R(110+(90+34*j)*outc(q),8*(1-q)+1.5,1-q,c)})}}
  // the "tap" cue while he waits
  let cue='';if(false){const pul=.55+.45*Math.sin(t*4);const [cx,cy]=A?LP(250,178):[L.MX,L.MY+(250+70)*L.MS];cue=`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" font-family="EPSpartan" font-size="${((A?62*L.LS:40*L.MS)).toFixed(1)}" fill="${INK}" opacity="${pul.toFixed(2)}" letter-spacing="${((A?6*L.LS:4*L.MS)).toFixed(1)}">TAP!</text>`}
  const body=NOMIC?logo:(A?logo+micg:micg+logo);if(NOMIC)rip='';
  return `<defs>${defs}</defs>${rip}${body}${tag}${cue}`}
// ---------- page ----------
const css=`@font-face{font-family:EPSpartan;src:url(fonts/league-spartan-900.woff2) format('woff2');font-display:block}
@font-face{font-family:EPPixel;src:url(fonts/press-start-2p-400.woff2) format('woff2');font-display:block}
#boot{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(ellipse at 50% 50%,#2E2D31 0%,#232226 55%,#151417 100%);overflow:hidden;touch-action:none;transform-origin:50% 50%}
#boot svg.L{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
#boot .g1{mix-blend-mode:screen;opacity:.55}#boot .g2{mix-blend-mode:screen;opacity:.75}
#boot .fx{position:absolute;inset:0;pointer-events:none}
#boot .mask{background:repeating-linear-gradient(90deg,rgba(255,60,60,.10) 0 1px,rgba(60,255,90,.10) 1px 2px,rgba(60,120,255,.10) 2px 3px);mix-blend-mode:screen}
#boot .scan{background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 2px,transparent 2px 5px);mix-blend-mode:multiply}
#boot .roll{height:120px;bottom:auto;background:linear-gradient(180deg,transparent,rgba(255,255,255,.05),transparent)}
#boot .vig{background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%)}
#pressStart{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-family:EPSpartan,system-ui,sans-serif;font-weight:900;font-size:min(10vw,52px);letter-spacing:.14em;color:#FFF3DC;pointer-events:none;
  /* 18 Dec 01:12 (B): 'not readable' on the phone — a crisp cream core and a tighter, softer warm glow */
  text-shadow:0 0 1px #FFF,0 0 4px rgba(255,231,194,.9),0 0 12px rgba(246,180,28,.65),0 0 30px rgba(229,87,31,.5);animation:psWarm 2s cubic-bezier(.33,.4,.25,1) both}
#pressStart b{font-weight:900;display:block;animation:psBlink 1.2s steps(1,end) 2s infinite}
#pressStart small{display:block;margin-top:min(7vw,34px);font:min(3vw,15px) EPPixel,monospace;letter-spacing:.14em;color:#BFE6F7;text-shadow:0 0 6px #3BA7D3,0 0 14px rgba(59,167,211,.8)}   /* 17 Dec: A's hot neon words + the quiet '1 PLAYER' (no rainbow) */   /* speeds to be re-dialed against the true-speed clip */
@keyframes psWarm{0%{opacity:0;filter:blur(7px) brightness(.25) sepia(1)}40%{opacity:.55;filter:blur(3px) brightness(.6) sepia(.8)}100%{opacity:1;filter:blur(0) brightness(1) sepia(0)}}
@keyframes psBlink{0%{opacity:1}62%{opacity:.18}}
/* 17 Dec 14:37: no flicker on press: the words press IN (a small compression, like a button), then EXPAND into the light burst */
#pressStart.go{animation:psPress .45s both}
@keyframes psPress{0%{opacity:1;transform:translateY(-50%) scale(1);filter:brightness(1)}
  32%{opacity:1;transform:translateY(-50%) scale(.7,.52);filter:brightness(.75);animation-timing-function:cubic-bezier(.15,.85,.25,1)}   /* 17 Dec 15:19: presses in much harder */
  62%{opacity:1;transform:translateY(-50%) scale(1.75);filter:brightness(3) blur(.6px)}
  100%{opacity:0;transform:translateY(-50%) scale(3.1);filter:brightness(4.2) blur(5px)}}   /* ...and bursts out much bigger */
#bootline{position:fixed;left:50%;top:50%;width:0;height:4px;transform:translate(-50%,-50%);background:radial-gradient(ellipse 60% 50% at 50% 50%,#fff 0%,#FFF3DC 55%,rgba(255,236,205,.85) 100%);box-shadow:0 0 18px 6px rgba(255,255,255,.8);border-radius:2px;z-index:2147483001;pointer-events:none;opacity:0}`;
function start(){
  if(document.getElementById('boot'))return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const b=document.createElement('div');b.id='boot';b.setAttribute('aria-label','Echo Pop. Tap to start');
  b.innerHTML='<svg class="L c"></svg><svg class="L g1"></svg><svg class="L g2"></svg><div id="pressStart"><b>PRESS START</b><small>1 PLAYER</small></div><div class="fx mask"></div><div class="fx roll"></div><div class="fx scan"></div><div class="fx vig"></div>';
  document.body.appendChild(b);const line=document.createElement('div');line.id='bootline';document.body.appendChild(line);
  const [sc,s1,s2]=b.querySelectorAll('svg'),roll=b.querySelector('.roll');
  // 17 Dec (beat 1): the machine warms up softly (dark -> dim, warm, soft -> crisp) and PRESS START comes up; silent until it's pressed
  // 17 Dec 14:28: it starts from the launch screen's own dark grey, not black (the dip to black read as a flicker)
  try{b.animate([{filter:'brightness(.55) blur(3px)'},{filter:'brightness(.7) sepia(.45) blur(1.6px)',offset:.45},{filter:'brightness(1) blur(0)'}],{duration:1800,easing:'cubic-bezier(.33,.4,.25,1)'});
    /* 20:55: the old flat white line/rectangle is replaced by tvOn() below */}catch(e){}
  let buf=null,src=null,t0=null,ended=false,idleStart=performance.now(),pressed=false,BX=0,BY=0;const ps=b.querySelector('#pressStart');
  // fetch and decode the loop early so the tap can start it instantly
  fetch('sounds/startup.mp3').then(r=>r.arrayBuffer()).then(a=>{try{const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const oc=new OC(2,44100,44100);const p=oc.decodeAudioData(a,d=>{buf=d},()=>{});if(p&&p.then)p.then(d=>{buf=d}).catch(()=>{})}catch(e){}}).catch(()=>{});
  // TV TURN-ON (20:55, first of the power-on fixes): an old tube warming up, not a flat rectangle.
  // a dot of light flickers on, stretches into a hot line edge to edge (blue + orange fringes = the rainbow), the line
  // snaps open top and bottom as a bright raster full of scanlines with glowing edges, then the glass glows and cools,
  // leaving a soft bloom in the middle that becomes his point of light.
  const tv=document.createElement('canvas');tv.id='bootTV';tv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483001;pointer-events:none';document.body.appendChild(tv);
  /* 17 Dec 20:03: split the difference between the full blowout and the small bloom, biased small (30% of the way up);
     the light HOLDS at its apex, then SNAPS to the small point */
  const BURSTR=(W,H)=>{const a=Math.min(W,H)*.42,b=Math.hypot(W,H)*.8;return a+(b-a)*.3},B_GROW=.46,B_SNAP=.54,B_PT=.62;   /* 20:14 'more': the growth is spread over ~10 frames on a sine ease-out, so you SEE it slow into its full size */   /* 20:13: eases more into the full expansion (longer grow, quint ease-out) */
  function tvOn(t){const W=innerWidth,H=(window.fullH?fullH():innerHeight),d=Math.min(3,devicePixelRatio||1);if(tv.width!==Math.round(W*d)){tv.width=Math.round(W*d);tv.height=Math.round(H*d)}
    const c=tv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);if(t>DRAW.d0){tv.style.display='none';return}tv.style.display='';
    const cx=W/2,cy=H/2,eo=u=>1-Math.pow(1-u,3),cl=u=>Math.max(0,Math.min(1,u));
    const glow=(x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,248,232,${a})`);g.addColorStop(.35,`rgba(255,226,180,${a*.45})`);g.addColorStop(1,'rgba(255,220,170,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
    const scan=(y0,h,a)=>{c.fillStyle=`rgba(0,0,0,${a})`;for(let y=Math.floor(y0);y<y0+h;y+=3)c.fillRect(0,y,W,1.4)};
    const tube=a=>{const g=c.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(W,H)*.55);g.addColorStop(0,`rgba(255,252,242,${a})`);g.addColorStop(.45,`rgba(255,236,205,${a*.8})`);g.addColorStop(1,`rgba(255,214,170,${a*.4})`);return g};
    if(!pressed||t<.1)return;
    // 17 Dec (beat 1): the light bursts out from PRESS START to fill the screen, then pulls back in (below) to the point that draws him
    if(t<B_SNAP){const u=Math.min(1,(t-.1)/(B_GROW-.1)),e=Math.sin(u*Math.PI/2),hold=t>B_GROW?(t-B_GROW)/(B_SNAP-B_GROW):0,R=40+BURSTR(W,H)*e,   /* 20:11: holds dead still at the apex (no wobble) */g=c.createRadialGradient(BX,BY,0,BX,BY,R);   /* 17 Dec 19:56: a burst of light, NOT a screen blowout: it stays a contained bloom around the words */
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,246,226,.9)');g.addColorStop(.45,'rgba(255,214,150,.5)');g.addColorStop(.75,'rgba(246,180,28,.18)');g.addColorStop(1,'rgba(229,87,31,0)');
      c.fillStyle=g;c.fillRect(0,0,W,H);
      for(const [col,k] of [['#3BA7D3',.62],['#F6B41C',.8],['#E5571F',.95]]){c.strokeStyle=col;c.globalAlpha=Math.max(0,1-(t-.1)/.3);c.lineWidth=10*(1-u)+2;c.beginPath();c.arc(BX,BY,R*k,0,7);c.stroke()}c.globalAlpha=1;scan(0,H,.18);return}
    if(t<.2){const u=(t-.1)/.1,on=!(u>.3&&u<.45)&&!(u>.6&&u<.68);if(on){glow(cx,cy,34,.9);c.fillStyle='#fff';c.fillRect(cx-2,cy-2,4,4)}return}
    if(t<.3){const u=eo((t-.2)/.1),w=W*1.15*u;glow(cx,cy,60+80*u,.5);
      const g=c.createLinearGradient(0,cy-16,0,cy+16);g.addColorStop(0,'rgba(255,226,180,0)');g.addColorStop(.5,'rgba(255,240,215,.75)');g.addColorStop(1,'rgba(255,226,180,0)');c.fillStyle=g;c.fillRect(cx-w/2,cy-16,w,32);
      c.fillStyle='#3BA7D3';c.fillRect(cx-w/2*.96,cy-4,w*.96,1.5);c.fillStyle='#E5571F';c.fillRect(cx-w/2*.96,cy+2.5,w*.96,1.5);c.fillStyle='#fff';c.fillRect(cx-w/2,cy-1.5,w,3);return}
    if(t<.4){const u=eo((t-.3)/.1),h=H*1.06*u,y0=cy-h/2,jx=((t*97)%1-.5)*3,bow=26*u;
      // the raster opens as a curved tube of light: brightest in the middle, darker toward the glass edges, heavy scanlines, bowed edges
      c.save();c.beginPath();c.moveTo(jx,y0+bow);c.quadraticCurveTo(cx+jx,y0-bow,W+jx,y0+bow);c.lineTo(W+jx,y0+h-bow);c.quadraticCurveTo(cx+jx,y0+h+bow,jx,y0+h-bow);c.closePath();c.clip();
      c.fillStyle=tube(.95);c.fillRect(0,0,W,H);scan(0,H,.22);c.restore();
      for(const [yE,dir] of [[y0,-1],[y0+h,1]]){c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.95)';c.beginPath();c.moveTo(jx,yE-dir*bow);c.quadraticCurveTo(cx+jx,yE+dir*bow,W+jx,yE-dir*bow);c.stroke();
        c.lineWidth=2;c.strokeStyle=dir<0?'#3BA7D3':'#E5571F';c.beginPath();c.moveTo(jx,yE-dir*bow+dir*4);c.quadraticCurveTo(cx+jx,yE+dir*bow+dir*4,W+jx,yE-dir*bow+dir*4);c.stroke()}return}
    // 21:08: the glow doesn't fade out and get replaced by a new spark: the whole lit screen pulls IN and squeezes down into the
    // one dot that will draw him (where his handle meets his head), getting brighter as it shrinks
    {const u=cl((t-B_SNAP)/(B_PT-B_SNAP)),e=u*u*u,sp=startPt(),tx=L&&L.MS?L.MX+sp[0]*L.MS:cx,ty=L&&L.MS?L.MY+sp[1]*L.MS:cy,px_=BX+(tx-BX)*e,py_=BY+(ty-BY)*e,
      R0=40+BURSTR(W,H),R1=38*(L&&L.MS?L.MS:1),r=R0+(R1-R0)*Math.pow(e,.7),fl=1;
      const g=c.createRadialGradient(px_,py_,0,px_,py_,r);g.addColorStop(0,`rgba(255,255,255,${fl})`);g.addColorStop(.16,`rgba(255,250,238,${.95*fl})`);g.addColorStop(.34,`rgba(255,215,160,${(.6+.15*e)*fl})`);g.addColorStop(.6,`rgba(240,160,80,${(.18+.1*e)*fl})`);g.addColorStop(1,'rgba(240,160,80,0)');
      c.fillStyle=g;c.fillRect(0,0,W,H);scan(0,H,.2*(1-e))}}
  function draw(){
    tvOn((performance.now()-idleStart)/1000);   // 17 Dec: timed from when the app opens, so the power-on plays once (your tap used to restart it)
    if(ended)return;
    const W=innerWidth,H=(window.fullH?fullH():innerHeight);L=layout(W,H);
    const k=W<H?W/720:H/1280*1.6;
    s1.style.filter=`blur(${(8*k).toFixed(1)}px) saturate(2) hue-rotate(-20deg)`;s2.style.filter=`blur(${(34*k).toFixed(1)}px) saturate(2.2) hue-rotate(-20deg) brightness(1.2)`;
    let t,idle=t0===null;
    if(idle)t=(performance.now()-idleStart)/1000;else t=(performance.now()-t0)/1000;
    if(!pressed){for(const s of [sc,s1,s2])s.innerHTML='';roll.style.top=((performance.now()/1000*240)%(H+240)-120)+'px';requestAnimationFrame(draw);return}
    if(idle&&t>=SHOWAT){startShow();t=0;idle=false}   // 17 Dec: no waiting for a tap: he's drawn, his face arrives, the logo show goes
    if(idle){if(DR_last<.6&&dspd(t)>=.6)sfx('zip',dspd(t));DR_last=dspd(t);}   // the picture runs on its own clock; the sound joins it (an iPhone's audio clock can sit still for a second after the tap)
    for(const s of [sc,s1,s2])s.setAttribute('viewBox',`0 0 ${W} ${H}`);
    lastT=t;lastIdle=idle;sc.innerHTML=scene(t,'c',idle);const gl=scene(t,'g',idle);s1.innerHTML=gl.replace(/\bg(lf|sc|hg|hc)/g,'a$1');s2.innerHTML=gl.replace(/\bg(lf|sc|hg|hc)/g,'b$1');
    roll.style.top=((t*240)%(H+240)-120)+'px';
    if(!idle&&t>=DUR+.32)return off();
    requestAnimationFrame(draw)}
  const SHOWAT=1.52+SH;   /* 17 Dec sound flow: his burst lands on the first note of the title jingle */let DR_last=0,burstSnd=0;const dspd=t=>{const d=drawIn(t);return d&&t>DRAW.d0&&t<DRAW.d1?d.spd:0};
  // 17 Dec: little synth sounds for each moment (the phone only plays sound after the first tap, so these start at PRESS START)
  function sfx(k,v){try{const c=window.ac&&ac();if(!c||c.state!=='running'&&k!=='start')return;const o=(typeof master!=='undefined'&&master)||c.destination,T=c.currentTime+.01;
      const env=(g,a,peak,dec)=>{g.gain.setValueAtTime(0,T+a);g.gain.linearRampToValueAtTime(peak,T+a+.008);g.gain.exponentialRampToValueAtTime(.0005,T+a+dec)};
      if(k==='start'){[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>{const os=c.createOscillator(),g=c.createGain();os.type='square';os.frequency.value=f;env(g,i*.055,.12,.22+(i===4?.35:0));os.connect(g);g.connect(o);os.start(T+i*.055);os.stop(T+i*.055+.7)})}
      else if(k==='zip'){const os=c.createOscillator(),g=c.createGain();os.type='triangle';os.frequency.setValueAtTime(392,T);os.frequency.exponentialRampToValueAtTime(v>.8?1567.98:1046.5,T+.14);env(g,0,.07,.16);os.connect(g);g.connect(o);os.start(T);os.stop(T+.2)}
      else if(k==='hum'){const a=.35+DRAW.d0,b=.35+1.52+SH,os=c.createOscillator(),g=c.createGain(),os2=c.createOscillator(),g2=c.createGain();os.type='triangle';os2.type='sine';
        os.frequency.setValueAtTime(130.81,T+a);os.frequency.exponentialRampToValueAtTime(392,T+b);os2.frequency.setValueAtTime(261.63,T+a);os2.frequency.exponentialRampToValueAtTime(784,T+b);
        g.gain.setValueAtTime(0,T+a);g.gain.linearRampToValueAtTime(.05,T+a+.3);g.gain.linearRampToValueAtTime(.09,T+b-.05);g.gain.linearRampToValueAtTime(0,T+b);g2.gain.setValueAtTime(0,T+a);g2.gain.linearRampToValueAtTime(.03,T+b-.05);g2.gain.linearRampToValueAtTime(0,T+b);
        os.connect(g);g.connect(o);os2.connect(g2);g2.connect(o);os.start(T+a);os2.start(T+a);os.stop(T+b+.05);os2.stop(T+b+.05)}
      else if(k==='burst'){const n=c.createBuffer(1,c.sampleRate*.5|0,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
        const ns=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();ns.buffer=n;f.type='lowpass';f.frequency.setValueAtTime(5000,T);f.frequency.exponentialRampToValueAtTime(300,T+.45);env(g,0,.22,.5);ns.connect(f);f.connect(g);g.connect(o);ns.start(T);
        const os=c.createOscillator(),g2=c.createGain();os.frequency.setValueAtTime(160,T);os.frequency.exponentialRampToValueAtTime(48,T+.35);env(g2,0,.3,.4);os.connect(g2);g2.connect(o);os.start(T);os.stop(T+.45)}}catch(e){}}
  function press(){if(pressed)return;pressed=true;
    let c=null;try{c=ac();if(window.wakeAudio)wakeAudio()}catch(e){}
    const go_=()=>{sfx('start');sfx('hum')};if(c&&c.state==='running')go_();else if(c){try{const p=c.resume();p&&p.then&&p.then(go_)}catch(e){}}
    const r=ps.getBoundingClientRect();BX=r.left+r.width/2;BY=r.top+r.height/2;ps.classList.add('go');
    idleStart=performance.now()+450-100;   // the words flash for .45 s, then the burst (tvOn t=.1) goes
    setTimeout(()=>{ps.style.display='none'},460);setTimeout(primeMic,350)}
  function go(){if(!pressed)return press();if(t0!==null)return off()}   // a tap during the show skips ahead; taps while he's drawn do nothing
  function startShow(){
    t0=performance.now();src=null;
    let c=null;try{c=ac();if(window.wakeAudio)wakeAudio()}catch(e){}
    const join=()=>{if(ended||src||!c||!buf||c.state!=='running')return;const el=(performance.now()-t0)/1000;if(el>buf.duration-.2)return;
      try{src=c.createBufferSource();src.buffer=buf;const gn=c.createGain();gn.gain.value=1;src.connect(gn);gn.connect((typeof master!=='undefined'&&master)||c.destination);src.start(0,Math.max(0,el))}catch(e){src=null}};
    if(c){if(c.state==='running')join();else{try{const p=c.resume();if(p&&p.then)p.then(join)}catch(e){}c.onstatechange=join;setTimeout(join,250);setTimeout(join,700)}}
  }
  async function primeMic(){try{if(window.__micOK||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
      try{const q=navigator.permissions&&await navigator.permissions.query({name:'microphone'});if(q&&q.state==='granted'){window.__micOK=true;return}}catch(e){}
      const st=await navigator.mediaDevices.getUserMedia({audio:true});st.getTracks().forEach(t=>t.stop());window.__micOK=true}
    catch(e){}finally{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
      /* 19 Dec iPad log: the mic check here ran at the same moment the sound engine started -> 'Failed to start the audio device', every sound silent.
         Once the mic check is done, if the engine didn't start, build it fresh */
      setTimeout(()=>{try{if(typeof ctx!=='undefined'&&ctx&&ctx.state!=='running'&&window.freshAudio)freshAudio('after mic check')}catch(e){}},300)}}
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();go()});
  function off(){
    if(ended)return;ended=true;try{tv.width=tv.height=0;tv.remove()}catch(e){}   /* 17 Dec: free its 11 MB */try{if(src)src.stop(src.context.currentTime+1.0)}catch(e){}   /* 17 Dec: let the POP! hit ring out under his jump */
    // the small hop into Record (locked 14 Dec): he leaves the logo and hops up into his TAP ME! spot on the TV underneath;
    // his spring sends a soft ripple that makes the logo waver and dissolve
    if(window.CRT&&CRT.intro&&typeof cur!=='undefined'&&cur==='record'){
      NOMIC=true;const W=innerWidth,H=(window.fullH?fullH():innerHeight);L=layout(W,H);sc.innerHTML=scene(lastT,'c',lastIdle);const gl=scene(lastT,'g',lastIdle);s1.innerHTML=gl.replace(/\bg(lf|sc|hg|hc)/g,'a$1');s2.innerHTML=gl.replace(/\bg(lf|sc|hg|hc)/g,'b$1');
      const p=micPose(lastT,lastIdle);b.style.background='transparent';b.querySelectorAll('.fx').forEach(e=>e.style.display='none');b.style.pointerEvents='none';
      CRT.intro({x:L.MX,y:L.MY+p.dy,s:L.MS,go:t0!==null,toMic:true});   // 17 Dec beat 5: straight to his spot, then 3-2-1 GO!
      const a=b.animate([{opacity:1,transform:'none'},{opacity:1,transform:'none',offset:.22},{opacity:.75,transform:'translateX(-7px) skewX(-5deg)',offset:.34},{opacity:.5,transform:'translateX(6px) skewX(4deg)',offset:.48},{opacity:.25,transform:'translateX(-3px) skewX(-2deg)',offset:.66},{opacity:0,transform:'none'}],{duration:760,easing:'linear',fill:'forwards'});
      a.onfinish=()=>{b.remove();line.remove();st.remove();window.dispatchEvent(new Event('echopop-boot-done'))};return}
    // anywhere else: CRT switch-off (squash to a line, then a dot, then gone)
    const a=b.animate([{transform:'scale(1,1)',filter:'brightness(1)'},{transform:'scale(1,.006)',filter:'brightness(3)',offset:.6},{transform:'scale(0,.006)',filter:'brightness(3)'}],{duration:420,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'});
    line.style.opacity='1';line.animate([{width:'100vw',opacity:0},{width:'100vw',opacity:1,offset:.55},{width:'0px',opacity:1,offset:.9},{width:'0px',opacity:0}],{duration:420,fill:'forwards'});
    a.onfinish=()=>{b.remove();line.remove();st.remove();window.dispatchEvent(new Event('echopop-boot-done'))}}
  window.echoPopSkipBoot=off;
  requestAnimationFrame(draw)}
if(new URLSearchParams(location.search).has('noboot'))return;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
