// Short mono effects generated once per cue. Private noise seed keeps gameplay RNG untouched.
let sound = (() => {
  const button = document.querySelector('#sound');
  const Audio = window.AudioContext || window.webkitAudioContext;
  const cache = new Map();
  let ctx, master, muted = false, lastStep = -1;
  try { muted = localStorage.getItem('survival.muted') === '1'; } catch {}
  function label() {
    button.textContent = muted ? 'Sem som' : 'Som ligado';
    button.setAttribute?.('aria-pressed', String(!muted));
  }
  button.hidden = !Audio;
  label();
  function unlock() {
    if (!Audio || muted) return;
    try {
      if (!ctx) {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = .52;
        master.connect(ctx.destination);
      }
      if (ctx.state !== 'running') ctx.resume().catch(()=>{});
    } catch { button.hidden = true; }
  }
  for (const event of ['pointerdown','touchend','keydown']) {
    window.addEventListener?.(event, unlock, {capture:true,passive:true});
  }
  button.onclick = () => {
    muted = !muted;
    label();
    try { localStorage.setItem('survival.muted', muted ? '1' : '0'); } catch {}
    unlock();
    if (master) master.gain.setTargetAtTime(muted ? 0 : .52, ctx.currentTime, .008);
    play('select');
  };

  // Each layer is [start, length, level, initial Hz, final Hz, noise low-pass Hz].
  const click = [0,.045,.19,0,0,4900];
  const cues = {
    lowBell:[[0,2,.24,220,220],[0,1.2,.10,444,444],[0,.5,.07,672,672]],
    midBell:[[0,2,.22,294,294],[0,1.3,.09,591,591],[0,.6,.07,891,891]],
    highBell:[[0,2,.20,392,392],[0,1.2,.08,790,790],[0,.7,.04,1193,1193]],
    wind:[[0,5,.26,0,0,360],[1.2,4,.16,0,0,650]],
    hush:[[0,5,.13,73.4,73.4],[.08,5,.1,110,110],[1.4,4,.06,146,147]],
    reed:[[0,5,.08,220,219],[.82,4,.056,261,261],[1.65,4,.06,196,195]],
    bass:[[0,4,.17,55,55],[.7,3,.08,82,82],[.9,3,.07,116,115]],
    chime:[[0,1,.12,294,294],[.15,1.1,.10,440,440],[.3,1.6,.1,587,587]],
    inhale:[[0,.55,.28,0,0,1200],[.11,.43,.34,0,0,2000],[.21,.31,.26,0,0,2700]],
    exhale:[[0,.62,.4,0,0,1800],[.1,.68,.25,0,0,970]],
    pulse:[[0,.18,.56,114,58],[.14,.16,.39,96,50]],
    pistol:[[0,.12,.97,0,0,8400],[0,.16,.68,245,63],[.02,.36,.5,0,0,1200],[.145,.31,.17,0,0,2300]],
    shotgun:[[0,.24,1.2,0,0,6900],[0,.32,.9,145,39],[.026,.65,1,0,0,950],[.18,.55,.3,0,0,2300],[.52,.12,.32,0,0,3400],[.65,.07,.4,0,0,5400]],
    switch:[click,[.06,.11,.32,0,0,3800],[.14,.08,.24,530,260]],
    empty:[click,[0,.065,.12,860,510]],
    step:[[0,.16,.24,0,0,980],[.01,.09,.11,132,60],[.042,.14,.09,0,0,5100]],
    impact:[[0,.13,.48,0,0,2900],[0,.22,.44,167,44]],
    hurt:[[0,.25,.65,0,0,1650],[0,.4,.56,119,36],[.035,.3,.23,337,115]],
    swing:[[0,.31,.24,0,0,1600],[.105,.2,.31,0,0,3800]],
    grab:[[0,.45,.36,0,0,970],[0,.65,.23,72,145],[.32,.47,.18,85,46]],
    open:[[0,.16,.29,0,0,960],[.04,.9,.19,152,290],[.09,.79,.12,309,574],[0,1,.25,0,0,930]],
    close:[[0,.92,.16,253,105],[0,.84,.12,504,202],[0,.87,.26,0,0,720]],
    latch:[[0,.3,.47,0,0,1400],[0,.32,.36,112,48],[.04,.15,.11,412,303]],
    select:[click,[0,.084,.12,625,510]],
    bag:[[0,.13,.12,415,415],[.065,.17,.11,622,622]],
    // Latch, air release and a short resonant confirmation.
    use:[[0,.047,.36,1550,400],[0,.077,.32,0,0,5600],[.043,.14,.23,240,90],
      [.062,.28,.17,0,0,2100],[.068,.23,.12,415,832],[.13,.37,.105,831,831],[.165,.41,.057,1245,1245]],
    loadItem:[[0,.068,.42,0,0,4300],[0,.12,.32,295,83],[.093,.064,.43,0,0,6500],
      [.098,.11,.19,1430,930],[.123,.22,.12,620,622]],
    pickup:[[0,.17,.1,932,932],[.035,.24,.07,1397,1397]]
  };
  function make(name) {
    const layers = cues[name], rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1,Math.ceil(rate*Math.max(...layers.map(l=>l[0]+l[1]))),rate);
    const samples = buffer.getChannelData(0);
    let seed = 107;
    for (const [start,len,level,hz,to,cutoff] of layers) {
      let phase=0, noise=0;
      const creak = !cutoff && (name==='open'||name==='close');
      const filter = cutoff ? 1-Math.exp(-2*Math.PI*cutoff/rate) : 0;
      for(let i=0, j=Math.floor(start*rate); i<len*rate; i++,j++) {
        const t=i/rate, p=t/len;
        let value;
        if (cutoff) {
          seed = Math.imul(seed,1664525)+1013904223 | 0;
          noise += filter*(seed/2147483648-noise);
          value = noise;
        } else {
          const drift = creak ? 12*Math.sin(47*t)+5*Math.sin(101*t) : 0;
          phase += 2*Math.PI*(hz+(to-hz)*p+drift)/rate;
          value = Math.sin(phase);
        }
        const env = creak ? Math.sin(Math.PI*p)*(.7+.3*Math.sin(79*t)) :
          Math.min(1,t/(len>=3?.7:.0015))*Math.exp(-5*p)*Math.min(1,(1-p)*30);
        samples[j] += value*level*env;
      }
    }
    for(let i=0;i<samples.length;i++) samples[i]=Math.tanh(samples[i]);
    return buffer;
  }
  function play(name, delay=0, volume=1) {
    if (muted || !master || document.hidden) return;
    if (name==='step') {
      if (ctx.currentTime-lastStep<.13) return;
      lastStep=ctx.currentTime;
    }
    if (!cache.has(name)) cache.set(name,make(name));
    const src=ctx.createBufferSource(), gain=ctx.createGain();
    src.buffer=cache.get(name);
    gain.gain.value=volume*(battleState?.focus&&!['pulse','inhale'].includes(name) ? .24:1);
    src.connect(gain);
    gain.connect(master);
    src.loop=false;
    src.onended=()=>{src.disconnect(); gain.disconnect();};
    src.start(ctx.currentTime+delay);
  }
  return play;
})();
