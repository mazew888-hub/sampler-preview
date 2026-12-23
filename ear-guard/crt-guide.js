// Echo Pop: the TV guide (approved Dec 2026). The channel tag opens it; tiles are drawn in light, the current
// channel wears the diagonal rainbow band. Picking a channel switches the old TV off and on into it.
(()=>{
const GD=window.CRTG;if(!GD)return;
const NS='http://www.w3.org/2000/svg';
const el=document.createElement('div');el.id='crtguide';el.className='hide';
el.innerHTML=`<style>
#crtguide{position:fixed;inset:0;z-index:70;background:radial-gradient(ellipse at 50% 50%,#2E2D31 0%,#232226 55%,#151417 100%);touch-action:pan-y;-webkit-user-select:none;user-select:none;overflow-y:auto;transform-origin:50% 50%;padding:calc(env(safe-area-inset-top) + 6px) 0 calc(env(safe-area-inset-bottom) + 10px);box-sizing:border-box}
#crtguide.hide{display:none}#crtguide svg{display:block;margin:0 auto;width:100%;max-width:520px;height:auto}
#crtguide .scan,#crtsw .scan{position:fixed;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 2px,transparent 2px 5px);mix-blend-mode:multiply;pointer-events:none}
#crtguide .vig{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%);pointer-events:none}
#crtsw{position:fixed;inset:0;z-index:80;pointer-events:none;display:none}
#crtsw .h{position:absolute;left:0;right:0;height:50.5%;background:#0B0A0C}#crtsw .t{top:0}#crtsw .b{bottom:0}#crtsw .t::after,#crtsw .b::before{content:'';position:absolute;left:0;right:0;height:46px}#crtsw .t::after{top:100%;background:linear-gradient(#0B0A0C,rgba(11,10,12,0))}#crtsw .b::before{bottom:100%;background:linear-gradient(rgba(11,10,12,0),#0B0A0C)}#crtsw .fl{position:fixed;inset:0;background:#FFF1DE;opacity:0;mix-blend-mode:screen}
#crtsw .ln{position:absolute;left:0;right:0;top:50%;height:4px;margin-top:-2px;background:#FFF6E6;box-shadow:0 0 18px 6px rgba(255,236,210,.8),0 0 60px 20px rgba(255,200,160,.35)}
</style><svg viewBox="0 0 390 810" xmlns="${NS}"><defs>${CRTD.DEFS}</defs><g id="gdS"></g></svg><div class="scan"></div><div class="vig"></div>`;
document.body.append(el);
const sw=document.createElement('div');sw.id='crtsw';sw.innerHTML='<div class="fl"></div><div class="h t"></div><div class="h b"></div><div class="ln"></div><div class="scan"></div>';document.body.append(sw);
const S=el.querySelector('#gdS'),svg=el.querySelector('svg');
// the guide art was drawn for these ten channels, in this order; a channel that's no longer in MODES (Silly Voices,
// removed 18 Dec) is skipped and the tiles after it slide up into the free slots
const SOON=['song','tunes','piano','paint','dj'];   // greyed out for now (user 21:55): shown, but can't be opened
const ART=['record','beats','tunes','piano','drums','voices','copy','paint','song','dj'];
const live=ART.map((id,j)=>({id,j})).filter(o=>MODES.some(m=>m.id===o.id));
const ids=live.map(o=>o.id);
const WIDE=live[0]&&live[0].id==='record'&&live.length%2===1;   // odd count: Record goes WIDE across the top, the rest drop down two by two (user 21:20)
function slot(n){const P=GD.pos;if(WIDE)return n===0?P[0]:P[n+1];if(n===live.length-1&&live.length%2===1){const a=P[n];return [(390-a[2])/2,a[1]]}return P[n]}
function widen(svg){return svg.replace(/rotate\(-28 101\.0 159\.0\)/g,'rotate(-13 195.0 159.0)').replace(/x="-59\.0"/g,'x="-125.0"').replace(/width="320"/g,'width="640"')   // the rainbow stripe runs the full width (flatter, longer)
  .replace(/width="174"/g,'width="362"').replace(/translate\(101\.0 /g,'translate(195.0 ').replace(/x="101\.0"/g,'x="195.0"')}
function draw(){const k=ids.indexOf(cur);
  const tiles=live.map((o,n)=>{const from=GD.pos[o.j],to=slot(n),dx=to[0]-from[0],dy=to[1]-from[1];
    let art=n===k?GD.on[o.j]:GD.off[o.j];if(WIDE&&n===0)art=widen(art);
    if(SOON.includes(o.id)){const P=GD.pos[o.j];art=`<g opacity=".28">${art}</g><g transform="translate(${P[0]+P[2]/2} ${P[1]+P[3]/2}) rotate(-8)"><rect x="-62" y="-13" width="124" height="26" rx="4" fill="#1E1D20" stroke="#F6B41C" stroke-width="2"/><text y="6" text-anchor="middle" font-family="SP" font-size="14" fill="#F6B41C">COMING SOON</text></g>`}
    return `<g data-i="${n}" transform="translate(${dx} ${dy})">${art}</g>`}).join('');
  S.innerHTML=GD.title+tiles+`<g data-close="1">${GD.close}</g>`;
  // centre each picture on its own drawing (the mockups do the same)
  S.querySelectorAll('g[transform^="translate"]').forEach(g=>{const inner=g.firstElementChild;if(!inner||!(inner.getAttribute('transform')||'').startsWith('scale'))return;
    const core=inner.lastElementChild;try{const b=core.getBBox(),s=parseFloat(inner.getAttribute('transform').match(/scale\(([\d.]+)/)[1]);inner.setAttribute('transform',`scale(${s}) translate(${-(b.x+b.width/2)} ${-(b.y+b.height/2)})`)}catch(e){}})}
const tone=(...a)=>{try{CRT.tone(...a)}catch(e){}},noise=(...a)=>{try{CRT.noise(...a)}catch(e){}};
// the guide itself never scales (Safari kept a blurry squashed copy); the TV effects happen on a cover in front of it
const swT=()=>sw.querySelector('.t'),swB=()=>sw.querySelector('.b'),swL=()=>sw.querySelector('.ln');
function coverOpen(after){  // black halves part from a bright line: the tube switching on
  sw.style.display='block';const ln=swL(),t=swT(),b=swB();sw.getAnimations({subtree:true}).forEach(a=>a.cancel());
  ln.animate([{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1}],{duration:120,easing:'ease-out',fill:'forwards'}).onfinish=()=>{
    t.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}],{duration:240,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
    b.animate([{transform:'translateY(0)'},{transform:'translateY(101%)'}],{duration:240,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
    ln.animate([{opacity:1,transform:'scaleX(1) scaleY(1)'},{opacity:0,transform:'scaleX(1) scaleY(40)'}],{duration:240,fill:'forwards'}).onfinish=()=>{sw.style.display='none';sw.getAnimations({subtree:true}).forEach(a=>a.cancel());after&&after()}}}
function coverClose(after){  // black halves slam together into a bright line that shrinks to a dot: the tube switching off
  sw.style.display='block';const ln=swL(),t=swT(),b=swB();sw.getAnimations({subtree:true}).forEach(a=>a.cancel());
  t.animate([{transform:'translateY(-101%)'},{transform:'translateY(0)'}],{duration:170,easing:'ease-in',fill:'forwards'});
  b.animate([{transform:'translateY(101%)'},{transform:'translateY(0)'}],{duration:170,easing:'ease-in',fill:'forwards'});
  sw.querySelector('.fl').animate([{opacity:0},{opacity:.45,offset:.55},{opacity:0}],{duration:300,fill:'forwards'});
  ln.animate([{opacity:0,transform:'scaleX(1) scaleY(30)'},{opacity:1,transform:'scaleX(1) scaleY(1)',offset:.6},{opacity:1,transform:'scaleX(0) scaleY(1)'}],{duration:300,easing:'ease-in',fill:'forwards'}).onfinish=()=>after&&after()}
function open(){ac();el.classList.remove('hide');draw();el.scrollTop=0;tone(900,1400,.06,.08,'square');sw.style.display='block';coverOpen()}
// closing (or picking the channel you're already on) JUST CLOSES: no tube switch-off (your v31 note; the switch-off is only for changing channel)
function closeG(){tone(1400,700,.06,.06,'square');sw.style.display='none';try{CRT.sync()}catch(e){}
  const a=el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.985)'}],{duration:170,easing:'ease-in'});a.onfinish=()=>{el.classList.add('hide')}}
// the old TV switching off and on into the picked channel
function switchTo(id,tileEl){if(id===cur){closeG();return}tone(320,60,.28,.18,'sawtooth');noise(.25,.06,4000);
  if(tileEl)tileEl.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:120,transformOrigin:'center'});
  coverClose(()=>{el.classList.add('hide');if(id!==cur)show(id);try{CRT.sync()}catch(e){}
    setTimeout(()=>{tone(80,140,.35,.12,'sine');noise(.2,.04,7000);coverOpen()},120)})}
el.addEventListener('click',e=>{const c=e.target.closest('[data-close]');if(c){closeG();return}const g=e.target.closest('[data-i]');if(!g)return;const id=ids[+g.dataset.i];if(SOON.includes(id)){tone(220,160,.12,.08,'square');g.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:180});return}switchTo(id,g)});
// the channel tag opens the guide on every screen
const dk=document.getElementById('dkMode');if(dk)dk.onclick=()=>{open()};
window.CRTGUIDE={open,close:closeG,switchTo};
})();
