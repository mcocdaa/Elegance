// One inventory of wooden pieces. The two states differ only in position and angle.
(() => {
  const wood=['#fff0cc','#e7b984','#b67440'];
  const red=['#fc9d79','#d75033','#89291c'];
  const jade=['#7bb5ab','#266361','#113d3f'];
  const coal=['#657374','#273436','#101b1d'];
  const pieces = [
    // shape, finish, size, assembled centre, loose centre and rotation
    ['brick',wood,710,85,800,585,801,690,-.03],
    ['brick',jade,253,256,601,416,334,431,-.29],
    ['brick',wood,405,179,925,454,1017,361,.28],
    ['brick',red,298,54,601,264,1220,542,-.18],
    ['brick',jade,100,120,1017,307,1277,250,.43],
    ['brick',jade,146,45,1017,233,577,513,-.45],
    ['wheel',coal,170,170,590,630,765,317,1.4],
    ['wheel',coal,140,140,834,640,310,704,-2.7],
    ['wheel',coal,140,140,1030,640,1325,708,-.7],
    ['wheel',red,98,98,590,630,198,238,.71],
    ['wheel',red,76,76,834,640,883,534,-2.4],
    ['wheel',red,76,76,1030,640,697,530,.65],
    ['window',wood,127,134,601,411,562,290,-.14],
    ['brick',red,52,160,1122,463,939,205,-1.4]
  ];
  function piece(c, kind, color, w, h) {
    const rounded=(d,rad)=>{
      c.beginPath();
      c.roundRect(-w/2+d,-h/2+d,w-2*d,h-2*d,rad);
    };
    const edge=kind==='wheel'?w/2:kind==='window'?21:10;
    c.save();
    c.shadowColor='rgba(40,28,13,.24)'; c.shadowBlur=21;
    c.shadowOffsetY=15; c.shadowOffsetX=7;
    c.translate(5,11); rounded(0,edge);
    c.fillStyle=color[2]; c.fill(); c.restore();
    const gradient=c.createLinearGradient(-w*.36,-h*.52,w*.43,h*.8);
    gradient.addColorStop(0,color[0]); gradient.addColorStop(.49,color[1]);
    gradient.addColorStop(1,color[2]);
    rounded(0,edge); c.fillStyle=gradient; c.fill();
    c.save();c.clip();
    c.lineWidth=.8;
    for(let i=0;i<55;i++){
      const y=(Math.sin(i*8+7)+1)*.5*h-h/2;
      c.beginPath();c.moveTo(-w/2,y);
      c.bezierCurveTo(-w/4,y+14*Math.cos(i),0,y-15*Math.sin(i/6),w/2,y);
      c.strokeStyle= i%3?'rgba(37,18,10,.048)':'rgba(255,253,220,.18)'; c.stroke();
    }
    c.restore();
    rounded(1.6,edge);c.strokeStyle='#ffffff54';c.lineWidth=2.5;c.stroke();
    if(kind==='wheel' && color===red) {
      rounded(w*.36,w/2); c.fillStyle='#94361f'; c.fill();
      c.translate(0,3); rounded(w*.37,w/2); c.fillStyle='#ffdaa6';c.fill();
    } else if(kind==='window'){
      rounded(15,12); c.fillStyle='#173332'; c.fill();
      const sky=c.createLinearGradient(-36,-55,15,42);
      sky.addColorStop(0,'#978875');sky.addColorStop(.22,'#dad5c7');sky.addColorStop(1,'#f7f5ef');
      c.translate(4,7);rounded(19,10);c.fillStyle=sky;c.fill();
    }
  }
  window.drawBlocks=(c,step,t)=>{
    pieces.forEach(([kind,finish,w,h,x,y,looseX,looseY,tilt],i)=>{
      const start=i*.115, u=step?Math.max(0,Math.min(1,(t-start)/1.28)):0;
      const p=u*u*(3-2*u);
      c.save();
      c.translate(looseX+(x-looseX)*p, looseY+(y-looseY)*p-62*Math.sin(p*Math.PI));
      c.rotate(tilt*(1-p));piece(c,kind,finish,w,h);c.restore();
    });
  };
})();
