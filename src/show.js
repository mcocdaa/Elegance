(() => {
  'use strict';
  const {frames,renderFrame}=window.discussion;
  const $=id=>document.getElementById(id);
  const stage=$('stage'), c=stage.getContext('2d',{alpha:false});
  const menu=$('topics'), clip=$('clip'), controls=$('tools');
  const images=Array.from(document.images);
  const state={...Object.fromEntries(images.map(image=>[image.id,image])),points:[],liveFrame:null};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const portrait=matchMedia('(orientation: portrait)');
  const videoCue=frames.findIndex(f=>f.id==='dino'&&f.step===2);
  let index=0, time=0, tick, handle, fade, hideMessage;
  let ready=false, movie=false, videoURL='', epoch=0, playing=false, interrupted;
  const frame=()=>frames[index];
  const blank=()=>frame().id==='end';

  function draw() {
    const tall=portrait.matches;
    const width=tall?1080:1920, height=tall?1800:1080;
    if(stage.width!==width){stage.width=width;stage.height=height}
    c.setTransform(1.2,0,0,1.2,0,0);
    renderFrame(c,frame(),time,state,tall);
  }
  function loop(now) {
    if(!playing)return;
    if(movie) {
      state.liveFrame=clip.readyState>=2 && !clip.seeking ? clip : state.start;
    }else{
      if(tick==null)tick=now;
      time=Math.min(frame().duration, time+(now-tick)/1000);
      tick=now;
      if(time>=frame().duration){playing=false;updatePause();}
    }
    draw();
    if(playing)handle=requestAnimationFrame(loop);
  }
  function updatePause() {
    const button=$('pause'), label=playing?'暂停':'继续';
    button.disabled=!movie&&time>=frame().duration;
    button.setAttribute('aria-label',label);
    button.dataset.tip=label+' · P';
    button.querySelector('path').setAttribute('d',playing?'M8 5v14M16 5v14':'M7 5v14l11-7Z');
  }
  function freeze() {
    playing=false;tick=null;
    cancelAnimationFrame(handle);
    if(movie)clip.pause();
    updatePause();
  }
  function play() {
    const current=epoch;
    playing=true;tick=null;
    updatePause();
    if(movie)clip.play().catch(error=>{
      if(epoch===current && error.name!=='AbortError'){
        movieEnd(false);
        notice('短片无法播放，已显示尾帧。');
      }
    });
    handle=requestAnimationFrame(loop);
  }
  function interrupt(){
    if(playing){interrupted=epoch;freeze();}
  }
  function resume(){
    if(menu.open||document.hidden)return;
    if(interrupted===epoch&&!playing)play();
    interrupted=undefined;
  }
  function movieEnd(keepLastFrame) {
    if(!movie)return;
    freeze();movie=false;
    state.liveFrame=keepLastFrame&&clip.readyState>=2?clip:null;
    updatePause();
    draw();
  }
  clip.addEventListener('ended',()=>movieEnd(true));
  function replay() {
    if(!ready || blank())return;
    if(frame().id==='beads'&&frame().step===0)state.points=[];
    move(index,true);
  }
  function pauseOrResume() {
    if(playing)freeze();
    else if(movie || time<frame().duration)play();
  }
  function move(target,restart=false) {
    if(!ready||target<0||target>=frames.length)return;
    const previous=index;
    epoch++;
    freeze();
    if(menu.open)menu.close();
    index=target;
    const f=frame();
    const still=!restart&&(motion.matches||target<previous);
    // Start playback in the navigation gesture, even if the first frame
    // is still decoding. The drawing loop holds the start image until then.
    const hasClip=index===videoCue&&!!clip.src&&!clip.error;
    movie=hasClip&&!still;
    state.liveFrame=movie?state.start:null;
    if(movie&&clip.currentTime)clip.currentTime=0;
    if(f.id!=='beads')state.points=[];
    time=still?f.duration:0;
    const description=[f.question,f.description].filter(Boolean).join(' ');
    stage.setAttribute('aria-label',description);
    $('spoken').textContent=description;
    document.title=index===0||blank()?'“优雅”':'“优雅” · '+f.name;
    document.body.style.backgroundColor=f.background;
    document.body.classList.toggle('blank',blank());
    $('notice').hidden=true;
    controls.hidden=blank();
    $('back').disabled=index===0;
    $('next').disabled=blank();
    $('replay').disabled=f.duration===0&&!hasClip&&f.id!=='beads';
    draw();
    if(movie||time<f.duration)play();
    else updatePause();
  }

  function notice(message) {
    if(blank())return;
    $('notice').textContent=message;$('notice').hidden=false;
    clearTimeout(hideMessage);hideMessage=setTimeout(()=>$('notice').hidden=true,3000);
  }
  function wake() {
    clearTimeout(fade);
    document.body.classList.remove('quiet');
    fade=setTimeout(()=>document.body.classList.add('quiet'),2300);
  }
  function openMenu() {
    if(menu.open){menu.close();return;}
    interrupt();wake();
    for(const button of $('choices').children){
      if(button.dataset.topic===frame().id)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
    menu.showModal();
    $('choices').querySelector('[aria-current]')?.focus();
  }
  frames.forEach((f,n)=>{
    if(f.step)return;
    const button=document.createElement('button');
    button.textContent=f.name;
    button.dataset.topic=f.id;
    button.onclick=()=>move(n);
    $('choices').append(button);
  });
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{notice('请使用浏览器的全屏功能。')}
  }
  document.addEventListener('fullscreenchange',()=>{
    const label=document.fullscreenElement?'退出全屏':'全屏';
    $('full').setAttribute('aria-label',label);$('full').dataset.tip=label+' · F';
  });
  $('menu').onclick=openMenu;
  $('close').onclick=()=>menu.close();
  $('back').onclick=()=>move(index-1);
  $('next').onclick=()=>move(index+1);
  $('pause').onclick=pauseOrResume;
  $('full').onclick=fullscreen;
  $('replay').onclick=replay;
  controls.addEventListener('click',event=>{
    if(event.detail>0)event.target.closest('button')?.blur();
    wake();
  });
  menu.addEventListener('click',e=>{
    if(e.target!==menu)return;
    const b=menu.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)menu.close();
  });
  menu.addEventListener('close',()=>{
    if(document.activeElement===$('menu')&&!$('menu').matches(':focus-visible'))$('menu').blur();
    resume();
  });
  document.addEventListener('pointermove',wake,{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||!ready)return;
    if(menu.open){if(e.key.toLowerCase()==='m')menu.close();return;}
    if(e.key===' '&&e.target.closest?.('button'))return;
    const go={
      arrowright:()=>move(index+1),arrowdown:()=>move(index+1),pagedown:()=>move(index+1),
      arrowleft:()=>move(index-1),arrowup:()=>move(index-1),pageup:()=>move(index-1),
      ' ':()=>move(index+(e.shiftKey?-1:1)),home:()=>move(0),end:()=>move(frames.length-1),
      r:replay,m:openMenu,f:fullscreen,p:pauseOrResume,
    }[e.key.toLowerCase()];
    if(go){e.preventDefault();if(!e.repeat)go();}
  });
  function mark(e) {
    const b=stage.getBoundingClientRect(),tall=portrait.matches;
    let x=(e.clientX-b.left)/b.width*(tall?900:1600);
    let y=(e.clientY-b.top)/b.height*(tall?1500:900);
    const k=Number(tall?y>=809:x>=800);
    if(tall){x=(x-150)*1.2+86+k*708;y=(y-235-k*574)*1.2+140;}
    if(Math.abs(x-(446+k*708))>340||Math.abs(y-480)>322)return false;
    state.points[k]={x,y};draw();return true;
  }
  let start;
  const surface=document.querySelector('main');
  surface.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.button===0)start=[e.clientX,e.clientY];
  });
  surface.addEventListener('pointercancel',()=>{start=null;});
  surface.addEventListener('pointerup',e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)){move(index+(dx<0?1:-1));return;}
    if(Math.abs(dx)+Math.abs(dy)>24)return;
    if(blank()){move(index-1);return;}
    if(frame().id==='beads'&&!frame().step&&mark(e)){wake();return;}
    move(index+(e.clientX<innerWidth*.15?-1:1));
  });
  $('import').onclick=()=>$('file').click();
  $('file').onchange=()=>{
    const file=$('file').files[0];
    if(!file)return;
    if(state.liveFrame){
      freeze();movie=false;state.liveFrame=null;
      draw();updatePause();
    }
    if(videoURL)URL.revokeObjectURL(videoURL);
    videoURL=URL.createObjectURL(file);
    clip.src=videoURL;
    $('file').value='';
  };
  clip.addEventListener('loadeddata',()=>{
    if(ready&&videoURL)move(videoCue,true);
  });
  clip.addEventListener('error',()=>{
    if(movie)movieEnd(false);
    if(menu.open)menu.close();
    notice('读不到这段视频，仍可用两张图片讨论。');
  });
  portrait.addEventListener('change',()=>{if(ready)draw();});
  document.addEventListener('visibilitychange',()=>document.hidden?interrupt():resume());
  Promise.all(images.map(image=>image.decode())).then(()=>{
    ready=true;move(0);stage.hidden=false;wake();
    const idle=window.requestIdleCallback||((callback)=>setTimeout(callback,400));
    const g=document.createElement('canvas').getContext('2d');
    const prepare=step=>idle(()=>{
      if(index<frames.findIndex(f=>f.id==='scale')&&!playing)drawScale(g,step,3.8);
      if(step<2)prepare(step+1);
    });
    setTimeout(()=>prepare(0),4500);
  },()=>notice('图片未能载入。请打开完整的单文件版。'));
})();
