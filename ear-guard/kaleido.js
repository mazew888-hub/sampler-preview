// Echo Pop kaleidoscope: a lacy, mirrored pattern (blue, cyan, gold) that turns and blooms with every drum hit
const Kaleido=(cv)=>{const gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:false});if(!gl)return null;
  const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const FS=`precision mediump float;
uniform vec2 R;uniform float T,K,SPIN,ZOOM,SHIFT,SEG;uniform vec3 C;uniform vec2 CC;
vec3 grad(float t){t=clamp(t,0.,1.)*5.;
 vec3 a=vec3(.03,.02,.12),b=vec3(.16,.10,.50),c=vec3(.25,.38,.95),d=vec3(.45,.85,1.),e=vec3(.95,.85,.62),f=vec3(1.,1.,.95);
 if(t<1.)return mix(a,b,t);if(t<2.)return mix(b,c,t-1.);if(t<3.)return mix(c,d,t-2.);if(t<4.)return mix(d,e,t-3.);return mix(e,f,t-4.);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
 float r=length(uv),a=atan(uv.y,uv.x)+SPIN,s=6.2831853/SEG;a=mod(a,s);a=abs(a-.5*s);
 vec2 p=vec2(cos(a),sin(a))*r*ZOOM*(1.-.12*K);
 float acc=0.,prev=0.,mn=9.;
 for(int i=0;i<11;i++){float d=max(dot(p,p),1e-4);p=abs(p)/d+CC;float m=length(p);if(i>2)acc+=exp(-1.4*abs(m-prev));prev=m;mn=min(mn,m);}
 float v=acc/8.;
 vec3 col=grad(clamp(pow(v,1.5)*1.35-.05+SHIFT,0.,1.));
 float gold=pow(clamp(1.-mn*1.3,0.,1.),2.);
 col=col*(1.-gold*.7)+vec3(.98,.82,.55)*gold*.9;
 col+=C*K*(.1+.32*v);
 col*=.55+.45*clamp(1.5-r,0.,1.);
 gl_FragColor=vec4(col,1.);}`;
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const L=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(L);gl.vertexAttribPointer(L,2,gl.FLOAT,false,0,0);
  const U={};['R','T','K','SPIN','ZOOM','SHIFT','SEG','C','CC'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
  const st={t:0,k:0,spin:0,spinV:0,zoom:1.25,shift:0,shiftT:0,seg:8,segT:8,col:[.5,.5,.9],cc:[-.7,-.75],ccT:[-.7,-.75]};
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  return{
    seed(a,b,c){st.cc=[-.62-.16*a,-.68-.14*b];st.ccT=st.cc.slice();st.seg=st.segT=[6,8,10,12][Math.floor(c*4)%4];st.shift=st.shiftT=a*.4},
    hit(hex,combo=0){const big=Math.min(1,combo/12);st.k=Math.min(1.4,st.k+.75+.5*big);st.spinV+=(Math.random()<.5?-1:1)*(.7+.9*big);st.shiftT+=.05+.06*big;st.col=rgb(hex);
      if(combo&&combo%8===0)st.segT=[6,8,10,12][Math.floor(Math.random()*4)];
      st.ccT=[-.7+(Math.random()-.5)*.12*(1+big),-.75+(Math.random()-.5)*.1*(1+big)]},
    frame(dt,scale){st.t+=dt;st.k*=Math.exp(-dt*4);st.spin+=st.spinV*dt+dt*.04;st.spinV*=Math.exp(-dt*2.8);
      st.shift+=(st.shiftT-st.shift)*Math.min(1,dt*2.5);st.shift*=.9995;st.seg+=(st.segT-st.seg)*Math.min(1,dt*3);
      st.cc[0]+=(st.ccT[0]-st.cc[0])*Math.min(1,dt*1.2);st.cc[1]+=(st.ccT[1]-st.cc[1])*Math.min(1,dt*1.2);st.zoom=1.25+.05*Math.sin(st.t*.21);
      const w=Math.max(2,Math.round(cv.clientWidth*scale)),h=Math.max(2,Math.round(cv.clientHeight*scale));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
      gl.uniform2f(U.R,w,h);gl.uniform1f(U.T,st.t);gl.uniform1f(U.K,st.k);gl.uniform1f(U.SPIN,st.spin);gl.uniform1f(U.ZOOM,st.zoom);gl.uniform1f(U.SHIFT,st.shift%0.6);
      gl.uniform1f(U.SEG,Math.round(st.seg));gl.uniform3fv(U.C,st.col);gl.uniform2fv(U.CC,st.cc);gl.drawArrays(gl.TRIANGLES,0,3)}}};
