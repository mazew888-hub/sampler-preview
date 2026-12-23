// Echo Pop record deck: plays a sound continuously at any speed, forwards or backwards,
// like a real record under a finger. Also does the crunch (bit-crusher) and stutter.
class Deck extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[
    {name:'rate',defaultValue:0,minValue:-8,maxValue:8,automationRate:'k-rate'},
    {name:'crush',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'},
    {name:'stutter',defaultValue:0,minValue:0,maxValue:16,automationRate:'k-rate'}]}
  constructor(){super();this.buf=null;this.pos=0;this.r=0;this.hold=0;this.hc=0;this.t=0;this.gate=1;
    this.port.onmessage=e=>{if(e.data.buf){this.buf=e.data.buf;this.pos=Math.min(this.pos,this.buf.length-1)}if(e.data.seek!==undefined)this.pos=e.data.seek*(this.buf?this.buf.length:0)};
    this.tick=0}
  process(_,outs,P){const out=outs[0][0],b=this.buf;if(!out)return true;
    let target=P.rate[0];if(!isFinite(target))target=0;const crush=P.crush[0]||0,stut=P.stutter[0]||0,n=out.length;if(!isFinite(this.r))this.r=0;if(!isFinite(this.pos))this.pos=0;
    const bits=crush>0?Math.max(2,16-crush*13):0,step=bits?Math.pow(2,bits-1):0,hold=1+Math.floor(crush*crush*24);
    for(let i=0;i<n;i++){this.r+=(target-this.r)*.0025; // a little inertia, like a heavy platter
      let v=0;if(b&&b.length>1&&Math.abs(this.r)>.004){this.pos+=this.r;const L=b.length;this.pos=((this.pos%L)+L)%L;
        const i0=Math.floor(this.pos),f=this.pos-i0,a=b[i0],c=b[(i0+1)%L];v=(a+(c-a)*f)*Math.min(1,Math.abs(this.r)*3)}
      if(hold>1){if(this.hc++%hold===0)this.hv=v;v=this.hv}
      if(step)v=Math.round(v*step)/step;
      if(stut>0){this.t+=stut/sampleRate;const ph=this.t%1;const g=ph<.5?1:0;this.gate+=(g-this.gate)*.02;v*=this.gate}
      out[i]=isFinite(v)?Math.max(-1,Math.min(1,v)):0}
    for(let c=1;c<outs[0].length;c++)outs[0][c].set(out);
    if((this.tick++&15)===0)this.port.postMessage({pos:b?this.pos/b.length:0});
    return true}}
registerProcessor('deck',Deck);
