// Each entry is a place to stop, not a timed slide. Labels also describe the visuals off-screen.
(() => {
  const paper='#f7f5ef', ink='#1b2928', red='#b83d26', space='#0b1014';
  const serif='"Noto Serif CJK SC", "Songti SC", "STSong", "SimSun", serif';
  const sans='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => (n=clamp(n),n*n*(3-2*n));
  const frames=[];
  function topic(id,name,items,seconds=3,background=paper) {
    items.forEach(([question,description,duration],step)=>{
      frames.push({id,name,question,description,step,duration:duration??seconds,background});
    });
  }
  topic('cover','“优雅”', [['“优雅”','一条曲线环绕成雕塑，朱红色的小球停在其间。',4.2]]);
  topic('blocks','一堆玩具',[
    ['一团乱','一堆散开的木制玩具零件。',0],
    ['一辆小火车','同一组零件拼成了一辆小火车，一块也没少。']
  ]);
  topic('plugs','三根线',[
    ['三根线，三种插头','三根线分别是 Micro-USB、Lightning 和 USB-C。',0],
    ['三根线，一种插头','三个插头都变成了 USB-C。']
  ]);
  topic('dino','两只恐龙',[
    ['哪只更优雅？','左边是一体成型的恐龙，右边是木制积木恐龙。'],
    ['明天，我想要一只长颈鹿','两只恐龙还在原地。'],
    ['','左边的恐龙没变，右边的积木拼成了长颈鹿。']
  ],0,'#f2eae1');
  topic('beads','少了一颗',[
    ['各少了一颗。在哪儿？','第一组散放，第二组沿圆周排列。可在两组中分别点出猜测的位置。',0],
    ['','两颗球出现，虚线圈保留刚才的猜测。',1.9],
    ['转过一格，图案不变','第二组小球绕圆心转过三十度。',2.5],
    ['这次猜颜色','两组球重新上色，各藏起一颗。',0],
    ['','揭开被藏住的小球，颜色没有沿用位置的规律。',1.2]
  ]);
  topic('guess','优雅的定义',[
    ['你眼中的优雅','留一点时间，让大家说说自己的理解。'],
    ['优雅，是信息少\n用更少的规则，解释更多的事情','同一种旋转把一颗球排成一个圆，再把十二个圆排成一朵花。',4]
  ],0);
  topic('human','人类',[
    ['人类','一个人站在山脊上，仰望星空。']
  ],0,space);
  topic('scale','两个方向',[
    ['地球','地球示意。'],
    ['银河系','银河系示意。'],
    ['宇宙大尺度结构','星系沿丝状结构分布的示意。'],
    ['宇宙微波背景','普朗克卫星观测的全天温度起伏图。',1.8],
    ['甲烷分子','一个碳原子与四个氢原子结合的示意。'],
    ['碳原子','原子核和电子云示意。'],
    ['碳－12 原子核','六个质子和六个中子。'],
    ['夸克','质子里的夸克示意。']
  ],3.8,space);
  topic('unify','大一统',[
    ['寻找统一的规律','用尽可能少的信息，描述从夸克到星系的一切。\n这也是人类对优雅的追求。'],
    ['我们为什么追求优雅？','接下来是两座积木塔。']
  ],0);
  topic('tower','三个平面',[
    ['一层平台，两种搭法','两座塔都能触及第一个平面。第一座用斜撑，第二座有通用卡口。',0],
    ['再加一层','第二个目标出现，原来的平台仍需保留。'],
    ['','一边增加支架，一边接上另一条横臂。'],
    ['第三层，怎么搭？','第三个目标出现。'],
    ['三层平台，两种代价','一座塔不断增加斜撑，另一座塔沿用已有的卡口。']
  ]);
  topic('water','换一桶水',[
    ['换一家送水','饮水机上装着一只圆桶。',0],
    ['桶换了，饮水机照用','水桶换了样子，桶口仍然合适。']
  ]);
  topic('adapter','万能转接头',[
    ['插头不通用，出门得带转接头','圆脚和扁脚插头之间，放着一只更大的万能旅行转接头。']
  ],0);
  topic('message','会议通知',[
    ['AI 写的会议通知','一则虚构的会议改期通知。',0],
    ['','明天的评审会从下午三点改到四点，仍在二楼。',1.8]
  ]);
  topic('how','如何实现优雅',[['如何实现优雅？','']],0);
  topic('end','留白',[['','讨论结束。']],0);

  // Layout uses a 1600 × 900 projection or a 900 × 1500 upright page.
  function label(c,s,x,y,size,color=ink,font=serif,width=1410) {
    if (!s) return;
    c.font='400 '+size+'px '+font;
    c.textBaseline='middle';
    c.textAlign='center';
    c.fillStyle=color;
    c.fillText(s,x,y,width);
  }
  const temp=document.createElement('canvas');
  temp.width=1920; temp.height=1080;
  function artwork(c,f,t,state,tall){
    const {id,step}=f;
    const g=tall?temp.getContext('2d'):c;
    g.save();
    if(tall){
      g.setTransform(1.2,0,0,1.2,0,0);
      g.fillStyle=f.background;g.fillRect(0,0,1600,900);
    }
    switch(id){
      case 'cover': drawForm(g,t);break;
      case 'blocks': drawBlocks(g,step,t);break;
      case 'plugs': drawPlugs(g,step,t);break;
      case 'human': case 'adapter': g.drawImage(state[id],0,0,1600,900);break;
      case 'tower': drawTowers(g,step,t);break;
      case 'water': drawWater(g,step,t);break;
      case 'beads': drawBeads(g,step,t,state.points);break;
      case 'scale': {
        if(step!==3){drawScale(g,step,t);break;}
        const w=1210+90*ease(t/1.7);
        g.beginPath();g.ellipse(800,407,w*.497,w*.247,0,0,Math.PI*2);g.clip();
        g.drawImage(state.map,800-w/2,407-w/4,w,w/2);
        break;
      }
      case 'dino':{
        const media=step===2?(state.liveFrame||state.end):state.start;
        g.drawImage(media,0,0,1600,900);
        break;
      }
    }
    g.restore();
    if(!tall)return;
    const part=(sx,sy,sw,sh,x,y,w,h)=>c.drawImage(temp,sx*1.2,sy*1.2,sw*1.2,sh*1.2,x,y,w,h);
    if(id==='cover')part(650,0,950,900,0,455,900,853);
    else if(id==='human')part(530,0,540,900,0,0,900,1500);
    else if(id==='tower'||id==='beads'){
      for(let k=0;k<2;k++){
        const left = id==='tower'?k*670+110:k*708+86;
        part(left,140,720,688,150,235+574*k,600,573.3);
      }
    }
    else if(id==='water')part(350,0,900,900,0,320,900,900);
    else if(id==='scale'&&![1,2,3].includes(step))part(350,0,900,900,0,300,900,900);
    else part(0,0,1600,900,0,497,900,506.25);
  }
  function words(step,w,h){
    const tall=w<h;
    const lines=[
      tall?['大家好，关于明天的评审会，','现将会议时间调整的有关事宜','通知如下。会议开始时间将','从原定的下午三点改到下午四点，','会议地点保持不变，仍在二楼。','请大家知悉，提前做好安排。']:
        ['大家好，关于明天的评审会，现将会议时间调整的有关事宜','通知如下。会议开始时间将从原定的下午三点改到下午四点，','会议地点保持不变，仍在二楼。请大家知悉，提前做好安排。'],
      tall?['明天的评审会','从下午三点改到四点，','仍在二楼。']:['明天的评审会从下午三点改到四点，仍在二楼。']
    ][step];
    const size=step?66:44;
    return lines.flatMap((line,i)=>Array.from(line,(glyph,j)=>({
      glyph,size,x:w/2+(j-(line.length-1)/2)*size,
      y:h*(step ? .5 : .55)+(i-(lines.length-1)/2)*(step?105:75)
    })));
  }
  // The short notice is a subsequence of the original. Surviving characters
  // keep their identity, so the audience can see exactly what was omitted.
  function shorten(c,step,t,w,h){
    const source=words(Math.max(0,step-1),w,h), target=words(step,w,h);
    const move=ease((t-.48)/1.26), fade=1-ease(t/.62);
    let next=0;
    c.save();
    for(const a of source){
      const kept=a.glyph===target[next]?.glyph;
      const b=kept?target[next++]:a;
      c.globalAlpha=kept?1:fade;
      if(c.globalAlpha)label(c,a.glyph,a.x+move*(b.x-a.x),a.y+move*(b.y-a.y),
        a.size+move*(b.size-a.size),ink,sans);
    }
    c.restore();
  }
  function renderFrame(c,f,time,state,tall=false){
    const w=tall?900:1600,h=tall?1500:900;
    c.save();
    c.fillStyle=f.background;c.fillRect(0,0,w,h);
    if(f.id==='message'){
      if(f.step===0)label(c,f.question,w/2,h*.24,tall?56:58);
      shorten(c,f.step,time,w,h);
    } else if(f.id==='guess'&&f.step){
      const [definition,explanation]=f.question.split('\n');
      const x=tall?w/2:465;
      label(c,definition,x,tall?350:397,tall?91:82);
      label(c,explanation,x,tall?475:502,tall?47:42,'#385856',serif,tall?818:764);
      drawRule(c,tall?w/2:1175,tall?906:450,time);
    } else if(f.id==='unify'&&f.step===0){
      label(c,f.question,w/2,tall?582:350,tall?76:82);
      const lines=(tall?f.description.replace('，','，\n'):f.description).split('\n');
      lines.forEach((line,i)=>label(c,line,w/2,tall?734+i*76:482+i*70,
        tall?48:44,'#385856',serif,w*.88));
    } else if(f.id==='guess'||f.id==='unify'||f.id==='how') {
      label(c,f.question,w/2,h*.5,tall?66:82,ink,serif,w*.87);
    } else if(f.id!=='end'){
      artwork(c,f,time,state,tall);
      if(f.id==='cover')label(c,f.question,tall?450:407,tall?334:438,tall?190:172);
      else if(f.id==='scale'||f.id==='human'){
        const y=tall?(f.id==='human'?1330:1204):799;
        label(c,f.question,w/2,y,tall?54:44,'#f4f1e9',serif);
        if(f.step===3)label(c,'ESA and the Planck Collaboration',w/2,tall?1280:854,tall?25:19,'#b7c1c4',sans);
      } else {
        label(c,f.question,w/2,tall?152:92,tall?58:56,ink,serif,w*.9);
      }
    }
    c.restore();
  }
  window.discussion={frames,renderFrame};
})();
