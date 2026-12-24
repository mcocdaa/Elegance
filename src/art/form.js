// Flexible rib sculpture. Its shape is determined by a single moving cross-section.
(() => {
  const tau = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => (n = clamp(n), n*n*(3-2*n));
  function shade(c, x, y, w, h, alpha) {
    c.save();
    c.translate(x,y);
    c.scale(w,h);
    const g = c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0, 'rgba(40,36,27,'+alpha+')');
    g.addColorStop(1, 'rgba(65,51,36,0)');
    c.fillStyle = g;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  const palette = [
    ['#a2bbb2','#4e7b76','#204744','#102929'],
    ['#ffc099','#fb7149','#cb4026','#832c1c'],
    ['#ffe8b4','#eebd76','#b27c41','#86562f'],
    ['#ccd0d5','#8597ac','#34496a','#1c2f49'],
  ];
  function bead(c,x,y,r,tone=0) {
    // Skip subpixel births. A near-zero radial gradient can be singular.
    if(r<.25)return;
    const g = c.createRadialGradient(x-.42*r,y-.53*r,0,x,y,r);
    const colors=palette[tone];
    [0,.35,.86,1].forEach((p,i)=>g.addColorStop(p,colors[i]));
    c.beginPath(); c.arc(x,y,r,0,tau);
    c.fillStyle=g; c.fill();
  }
  // Repeat one rotation, first around a point, then around the whole ring.
  window.drawRule=(c,x,y,t)=>{
    c.save();
    c.translate(x,y);
    const ring=smooth((t-1.3)/1.3), radius=110;
    for(let j=0;j<12;j++){
      const extent=j?smooth((t-1.65-j*.14)/.7):1;
      if(!extent)continue;
      c.save();
      c.rotate(tau*j/12);
      c.translate(0,-ring*145);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        const appear=i?smooth((t-i*.08)/.38):1;
        if(!appear)continue;
        const r=(i||j?16:34-18*smooth(t/.6))*(1-.48*ring)*appear*extent;
        bead(c,Math.sin(a)*radius,Math.cos(a)*radius+(1-ring)*(smooth(t/.6)-1)*radius,r,1);
      }
      c.restore();
    }
    c.restore();
  };
  window.drawForm = (c,t) => {
    const turn = smooth(t/4.2);
    const az = 0.32 + (1-turn)*0.72;
    const rings = [];
    const proj = (x,y,z) => {
      const ny = y*.765 - z*.644;
      const depth = y*.644 + z*.765;
      const f = 1350/(1350-depth);
      return [(x*.91 + ny*.414)*f,(ny*.91-x*.414)*f,depth];
    };
    shade(c,1100,822,356,37,.17);
    shade(c,1070,821,224,15,.085);
    c.save(); c.translate(1090,425);
    for (let i=0;i<154;i++) {
      const a=tau*i/154, twist = 1.5*a+az;
      const cs=Math.cos(a), sn=Math.sin(a);
      const ct=Math.cos(twist),st=Math.sin(twist);
      const z=64*Math.sin(a*2-az);
      const R=245+13*Math.sin(3*a);
      const path = [];
      for (let j=0;j<52;j++) {
        const b=j*tau/52;
        const u=151*Math.cos(b), v=74*Math.sin(b);
        const radius=R+u*ct-v*st;
        path.push(proj(radius*cs,radius*sn,z+u*st+v*ct));
      }
      rings.push({path,z:proj(R*cs,R*sn,z)[2]});
    }
    rings.sort((a,b)=>a.z-b.z);
    c.lineJoin='round';
    for (const ring of rings) {
      const weight=clamp((ring.z+225)/440);
      c.beginPath();
      for(const [x,y] of ring.path)c.lineTo(x,y);
      c.closePath();
      c.fillStyle='rgba(247,245,239,'+(.042+.07*weight)+')';
      c.fill();
      c.strokeStyle='rgba(13,44,44,'+(.38+.56*weight)+')';
      c.lineWidth=1.15+weight*.79;
      c.stroke();
    }
    const a=-.39-2.21*(1-turn);
    bead(c,Math.cos(a)*157,Math.sin(a)*117,28,1);
    c.restore();
  };

  const disorder=[[-221,-164],[-133,-30],[8,-213],[177,-166],[-17,-71],[205,-7],
                  [87,68],[-236,102],[-95,182],[27,235],[175,189],[-100,-185]];
  const colors=[0,3,1,2,2,3,0,1,0,2,1,3];
  function pin(c,x,y) {
    c.strokeStyle='#be391e';
    c.lineWidth=3;
    c.setLineDash([7,6]);
    c.beginPath(); c.arc(x,y,42,0,tau); c.stroke();
    c.setLineDash([]);
  }
  window.drawBeads=(c,step,t,points)=>{
    const rotation = step<2 ? 0 : step===2 ? smooth(t/2.4) : 1;
    for (let k=0;k<2;k++) {
      const cx= k?1154:446;
      const cy=480;
      for(let i=0;i<12;i++) {
        const a=tau*(i+rotation-3)/12;
        const x=cx+(k? 240*Math.cos(a):disorder[i][0]);
        const y=cy+(k? 240*Math.sin(a):disorder[i][1]);
        const missing=i=== (k?2:4);
        if (missing && (step===0||step===3))continue;
        const size = missing && (step===1||step===4)?smooth(t/.68):1;
        if (!size) continue;
        const r=34*size;
        shade(c,x+9,y+27,r*1.45,r*.56,.23);
        bead(c,x,y,r,step>=3?colors[i]:(missing&&step===1&&t<1.55?1:0));
      }
    }
    if(step<=1) {
      for(const p of points) if (p) pin(c,p.x,p.y);
    }
  };
})();
