// Ear guard: the last thing every sound in Echo Pop goes through before the speaker. Kids can stack anything on anything;
// this decides how hard the result may come out, never what they are allowed to play.
//   1. The piercing part (above 1.8 kHz, where ears are most sensitive) has its own, lower limit, so fizz is held down without dulling the rest.
//   2. The body of the sound has its own limit, stricter for a shriek than for a deep note (a tilt before the limiter, undone after it).
//   3. A hard ceiling at EAR_CEIL of full scale. Past it there is nothing: the curve is flat.
// It limits what the app sends out. It cannot see or change the device's volume or the headphones.
const EAR_CEIL=.5;
function earGuard(a){
  const bq=(type,f)=>{const n=a.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=-3.0103;return n};   // -3 dB: Butterworth, two in a row add back up flat
  // browsers quietly turn a compressor's output UP (its automatic make-up gain); undo exactly that, so these only ever turn things down
  const squash=(thr,ratio,rel)=>{const c=a.createDynamicsCompressor(),g=a.createGain();c.threshold.value=thr;c.knee.value=0;c.ratio.value=ratio;c.attack.value=.001;c.release.value=rel;
    g.gain.value=Math.pow(10,.6*thr*(1-1/ratio)/20);c.connect(g);return {in:c,out:g}};
  const shelf=g=>{const n=a.createBiquadFilter();n.type='highshelf';n.frequency.value=700;n.gain.value=g;return n};
  const input=a.createGain(),sum=a.createGain(),l1=bq('lowpass',1800),l2=bq('lowpass',1800),h1=bq('highpass',1800),h2=bq('highpass',1800),up=shelf(6),down=shelf(-6),low=squash(-7,12,.15),high=squash(-26,20,.12);
  input.connect(l1);l1.connect(l2);l2.connect(up);up.connect(low.in);low.out.connect(down);down.connect(sum);
  input.connect(h1);h1.connect(h2);h2.connect(high.in);high.out.connect(sum);
  const ceil=a.createWaveShaper(),n=4097,c=new Float32Array(n),k=EAR_CEIL*.7;
  for(let i=0;i<n;i++){const x=i/(n-1)*2-1,m=Math.abs(x);c[i]=Math.sign(x)*(m<k?m:k+(EAR_CEIL-k)*Math.tanh((m-k)/(EAR_CEIL-k)))}   // straight up to 70% of the ceiling, then a soft shoulder
  ceil.curve=c;sum.connect(ceil);
  return {in:input,out:ceil}}
// for pages with their own sound (Drums, Jam): use this in place of the speaker. One guard per page, however many sounds.
function earOut(a){if(!a.__ear){const g=earGuard(a);g.out.connect(a.destination);a.__ear=g.in}return a.__ear}
