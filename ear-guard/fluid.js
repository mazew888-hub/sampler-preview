// Tiny WebGL fluid simulation (stable fluids), for glowing liquid smoke.
// Based on the standard approach: advect, curl/vorticity, divergence, pressure solve, gradient subtract.
(function(){
function Fluid(canvas,opts){
  opts=Object.assign({sim:96,dye:384,curl:22,pressureIters:12,velFade:.25,dyeFade:1.1,bg:[0.07,0.05,0.12]},opts||{});
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false,premultipliedAlpha:false});
  if(!gl||!gl.getExtension('EXT_color_buffer_float'))return null;
  gl.getExtension('OES_texture_float_linear');
  const vs=`precision highp float;attribute vec2 aPos;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;
    void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(aPos,0.,1.);}`;
  const P='precision highp float;precision highp sampler2D;varying vec2 vUv,vL,vR,vT,vB;';
  const fs={
    splat:P+`uniform sampler2D uTarget;uniform float aspect,radius;uniform vec3 color;uniform vec2 point;
      void main(){vec2 p=vUv-point;p.x*=aspect;vec3 s=exp(-dot(p,p)/radius)*color;gl_FragColor=vec4(texture2D(uTarget,vUv).xyz+s,1.);}`,
    advect:P+`uniform sampler2D uVel,uSrc;uniform vec2 texel;uniform float dt,fade;
      void main(){vec2 c=vUv-dt*texture2D(uVel,vUv).xy*texel;gl_FragColor=texture2D(uSrc,c)/(1.+fade*dt);}`,
    div:P+`uniform sampler2D uVel;void main(){float L=texture2D(uVel,vL).x,R=texture2D(uVel,vR).x,T=texture2D(uVel,vT).y,B=texture2D(uVel,vB).y;
      vec2 C=texture2D(uVel,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}`,
    curl:P+`uniform sampler2D uVel;void main(){float L=texture2D(uVel,vL).y,R=texture2D(uVel,vR).y,T=texture2D(uVel,vT).x,B=texture2D(uVel,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}`,
    vort:P+`uniform sampler2D uVel,uCurl;uniform float curl,dt;void main(){float L=texture2D(uCurl,vL).x,R=texture2D(uCurl,vR).x,T=texture2D(uCurl,vT).x,B=texture2D(uCurl,vB).x,C=texture2D(uCurl,vUv).x;
      vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;vec2 v=texture2D(uVel,vUv).xy+f*dt;gl_FragColor=vec4(clamp(v,-1000.,1000.),0.,1.);}`,
    pressure:P+`uniform sampler2D uP,uDiv;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x,d=texture2D(uDiv,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}`,
    grad:P+`uniform sampler2D uP,uVel;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;vec2 v=texture2D(uVel,vUv).xy-vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}`,
    scale:P+`uniform sampler2D uT;uniform float k;void main(){gl_FragColor=k*texture2D(uT,vUv);}`,
    show:P+`uniform sampler2D uDye;uniform vec3 bg;void main(){vec3 c=texture2D(uDye,vUv).rgb;float m=max(c.r,max(c.g,c.b));
      // keep the colour's hue as it gets denser: brightness eases toward the hue, never burns to white
      vec3 hue=c/max(m,.0001);float lvl=1.-exp(-m*1.8);vec3 col=hue*lvl*.92;
      gl_FragColor=vec4(bg*(1.-lvl)+col,1.);}`
  };
  function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s}
  const V=sh(gl.VERTEX_SHADER,vs),prog={};
  for(const k in fs){const p=gl.createProgram();gl.attachShader(p,V);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs[k]));gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const nm=gl.getActiveUniform(p,i).name;u[nm]=gl.getUniformLocation(p,nm)}prog[k]={p,u}}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
  function fbo(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return {t,f,w,h}}
  function dbl(w,h){let a=fbo(w,h),b=fbo(w,h);return {get r(){return a},get w(){return b},swap(){[a,b]=[b,a]},W:w,H:h}}
  let vel,dye,div,curlF,pres,simW,simH;
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;const asp=w/h;
    simH=opts.sim;simW=Math.round(simH*asp);const dh=opts.dye,dw=Math.round(dh*asp);
    vel=dbl(simW,simH);pres=dbl(simW,simH);div=fbo(simW,simH);curlF=fbo(simW,simH);dye=dbl(dw,dh)}
  function use(k){gl.useProgram(prog[k].p);return prog[k].u}
  function tex(u,name,unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[name],unit)}
  function blit(target){if(target){gl.viewport(0,0,target.w,target.h);gl.bindFramebuffer(gl.FRAMEBUFFER,target.f)}else{gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
    gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0)}
  function resize(){const dpr=1,k=opts.scale?opts.scale():1;
    const W=Math.max(2,Math.round(canvas.clientWidth*k*dpr)),H=Math.max(2,Math.round(canvas.clientHeight*k*dpr));
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const asp=canvas.clientWidth/Math.max(1,canvas.clientHeight);if(canvas.clientWidth>0&&(!vel||Math.abs(asp-lastAsp)>.01)){lastAsp=asp;size()}}
  let lastAsp=0;
  const pend=[];
  let lastSplat=performance.now();
  function splat(x,y,dx,dy,color,r){lastSplat=performance.now();pend.push([x,y,dx,dy,color,r||.0025])}
  function doSplat(x,y,dx,dy,c,r){const asp=canvas.clientWidth/canvas.clientHeight;let u=use('splat');
    gl.uniform1f(u.aspect,asp);gl.uniform2f(u.point,x,y);gl.uniform1f(u.radius,r);
    gl.uniform3f(u.color,dx,dy,0);tex(u,'uTarget',0,vel.r.t);blit(vel.w);vel.swap();
    gl.uniform3f(u.color,c[0],c[1],c[2]);tex(u,'uTarget',0,dye.r.t);blit(dye.w);dye.swap()}
  function step(dt){if(!vel)return;if(performance.now()-lastSplat>7000&&!pend.length)return; // smoke has faded: nothing to simulate

    while(pend.length)doSplat(...pend.shift());
    const tx=[1/simW,1/simH];let u;
    u=use('curl');gl.uniform2f(u.texel,...tx);tex(u,'uVel',0,vel.r.t);blit(curlF);
    u=use('vort');gl.uniform2f(u.texel,...tx);tex(u,'uVel',0,vel.r.t);tex(u,'uCurl',1,curlF.t);gl.uniform1f(u.curl,opts.curl);gl.uniform1f(u.dt,dt);blit(vel.w);vel.swap();
    u=use('div');gl.uniform2f(u.texel,...tx);tex(u,'uVel',0,vel.r.t);blit(div);
    u=use('scale');gl.uniform2f(u.texel,...tx);tex(u,'uT',0,pres.r.t);gl.uniform1f(u.k,.8);blit(pres.w);pres.swap();
    u=use('pressure');gl.uniform2f(u.texel,...tx);tex(u,'uDiv',1,div.t);
    for(let i=0;i<opts.pressureIters;i++){tex(u,'uP',0,pres.r.t);blit(pres.w);pres.swap()}
    u=use('grad');gl.uniform2f(u.texel,...tx);tex(u,'uP',0,pres.r.t);tex(u,'uVel',1,vel.r.t);blit(vel.w);vel.swap();
    u=use('advect');gl.uniform2f(u.texel,...tx);gl.uniform1f(u.dt,dt);tex(u,'uVel',0,vel.r.t);tex(u,'uSrc',1,vel.r.t);gl.uniform1f(u.fade,opts.velFade);blit(vel.w);vel.swap();
    tex(u,'uVel',0,vel.r.t);tex(u,'uSrc',1,dye.r.t);gl.uniform1f(u.fade,opts.dyeFade);blit(dye.w);dye.swap();
    u=use('show');gl.uniform2f(u.texel,0,0);tex(u,'uDye',0,dye.r.t);gl.uniform3f(u.bg,...opts.bg);blit(null)}
  resize();
  return {splat,step,resize,canvas};
}
window.Fluid=Fluid;
})();
