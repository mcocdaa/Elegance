// Run after pack.py with jsdom and @napi-rs/canvas installed. No network or GPU needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const {createCanvas, loadImage, Path2D} = require('@napi-rs/canvas');

async function test(){
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, '“优雅”.html'), 'utf8');
  assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"|<(img|video) [^>]*src="(?!data:)/);
  const media = [];
  const compact = html.replace(/src="data:[^;]+;base64,([^"]+)"/g, (_,b64)=>{
    media.push(Buffer.from(b64,'base64'));
    return 'src="'+(media.length-1)+'"';
  });
  const dom = new JSDOM(compact,{runScripts:'outside-only', pretendToBeVisual:true});
  const w = dom.window, doc = w.document, $ = id=>doc.getElementById(id);
  const key = key=>doc.dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true}));
  const portrait=new w.EventTarget(), motion=new w.EventTarget();
  portrait.matches=false; motion.matches=true;
  w.matchMedia=query=>query.includes('portrait')?portrait:motion;
  const callbacks = new Map();
  let sequence=0;
  w.requestAnimationFrame=fn=>{callbacks.set(++sequence,fn);return sequence};
  w.cancelAnimationFrame=id=>callbacks.delete(id);
  function tick(ms){
    for(const [id,fn] of Array.from(callbacks)){callbacks.delete(id);fn(ms)}
  }

  const surface=createCanvas(1920,1080), ctx=surface.getContext('2d');
  w.Path2D=Path2D;
  const stage=$('stage');
  stage.getContext=()=>ctx;
  for(const dim of ['width','height']){
    Object.defineProperty(stage,dim,{get:()=>surface[dim],set:n=>surface[dim]=n});
  }
  stage.getBoundingClientRect=()=>({left:0,top:0,width:stage.width,height:stage.height});
  const create=doc.createElement.bind(doc);
  doc.createElement=(tag,...args)=>tag==='canvas'?createCanvas(1,1):create(tag,...args);
  for(const tag of doc.images){
    tag.native=await loadImage(media[Number(tag.getAttribute('src'))]);
    tag.decode=()=>Promise.resolve();
    assert.ok(tag.native.width>=1600);
  }
  for(const [id,file] of [['human','human.png'],['adapter','travel-adapter.png'],['map','planck.jpg']]){
    const bytes=media[Number($(id).getAttribute('src'))];
    assert.ok(bytes.equals(fs.readFileSync(path.join(root,'assets',file))));
  }
  const proto = Object.getPrototypeOf(ctx), draw = proto.drawImage;
  proto.drawImage=function(image,...args){return draw.call(this,image.native||image,...args)};
  const menu=$('topics'), video=$('clip');
  assert.match(html, /<video [^>]*src="data:video\/mp4;base64,/);
  assert.ok(video.hasAttribute('muted'));
  const original=fs.readFileSync(path.join(root,'assets/flow/01-dinosaur-to-giraffe/change.mp4'));
  assert.ok(media[Number(video.getAttribute('src'))].equals(original));
  menu.showModal=()=>{menu.open=true};
  menu.close=()=>{menu.open=false;menu.dispatchEvent(new w.Event('close'))};
  let active=false;
  video.play=async()=>{active=true};video.pause=()=>{active=false};
  const texts=[];
  const fill=ctx.fillText;
  ctx.fillText=function(s,...args){texts.push(s);return fill.call(this,s,...args)};
  for(const script of doc.scripts)w.eval(script.textContent);
  await new Promise(resolve=>setImmediate(resolve));
  const {frames}=w.discussion;
  const earth=frames.findIndex(f=>f.question==='地球');
  assert.equal(frames[earth-1].question,'人类');
  assert.equal(frames.filter(f=>f.id==='scale').at(-1).question,'夸克');
  const bridge=frames.findIndex(f=>f.question==='寻找统一的规律');
  assert.equal(frames[bridge-1].question,'夸克');
  assert.equal(frames[bridge+1].question,'我们为什么追求优雅？');
  assert.equal(frames.at(-5).id,'adapter');
  assert.equal(frames.at(-3).id,'message');
  assert.equal(frames.at(-3).step,1);
  assert.equal(frames.at(-2).question,'如何实现优雅？');
  assert.equal(frames.at(-1).id,'end');
  for(const f of frames.slice(-3))assert.equal(f.background,frames[0].background);
  const animation=createCanvas(480,270).getContext('2d');
  animation.scale(.3,.3);
  const definitions=frames.filter(f=>f.id==='guess'&&f.step>0);
  assert.equal(definitions.length,1);
  const [rule]=definitions;
  for(let i=0;i<=rule.duration*24;i++)w.discussion.renderFrame(animation,rule,i/24,{});
  const label=()=>stage.getAttribute('aria-label');
  function check(i) {
    assert.equal(label(),[frames[i].question,frames[i].description].filter(Boolean).join(' '));
    assert.equal($('tools').hidden,frames[i].id==='end');
    assert.equal(callbacks.size,0);
    if(frames[i]===rule)assert.deepEqual(texts,['优雅，是信息少','用更少的规则，解释更多的事情']);
    if(i===bridge)assert.equal(texts.join(''),'寻找统一的规律用尽可能少的信息，描述从夸克到星系的一切。这也是人类对优雅的追求。');
    if(i===frames.length-2)assert.deepEqual(texts,['如何实现优雅？']);
    if(i===frames.length-1)assert.deepEqual(texts,[]);
    if(frames[i].id==='blocks'&&frames[i].step===0)assert.deepEqual(texts,['一团乱']);
    if(i===frames.length-3)assert.equal(texts.join(''),'明天的评审会从下午三点改到四点，仍在二楼。');
  }
  for(const tall of [false,true]){
    portrait.matches=tall;portrait.dispatchEvent(new w.Event('change'));
    key('Home'); check(0);
    for(let i=1;i<frames.length;i++){texts.length=0;key('ArrowRight');check(i)}
    key('ArrowRight');check(frames.length-1);
    const paper=Buffer.from(frames[0].background.slice(1)+'ff','hex');
    const pixels=ctx.getImageData(0,0,stage.width,stage.height).data;
    assert.ok(pixels.every((v,i)=>v===paper[i%4]));
    key('ArrowLeft');check(frames.length-2);
    key('m'); assert.ok(menu.open);
    doc.querySelector('[data-topic="beads"]').click();
    assert.ok(!menu.open);
    const before=surface.toBuffer('image/png');
    for(const event of ['pointerdown','pointerup']){
      const e=new w.MouseEvent(event,{bubbles:true,clientX:tall?540:533,clientY:tall?610:550});
      Object.defineProperty(e,'isPrimary',{value:true});
      stage.dispatchEvent(e);
    }
    assert.ok(label().includes('在哪儿'));
    assert.ok(!surface.toBuffer('image/png').equals(before));
    key('r');assert.ok(surface.toBuffer('image/png').equals(before));
    key(' ');assert.ok(label().includes('两颗球出现'));
  }
  motion.matches=false;
  key('Home'); tick(0); tick(120);
  key('p');key('m');key('m');assert.equal(callbacks.size,0);
  key('p');tick(500);tick(5200);assert.equal(callbacks.size,0);
  key('r');key('m');assert.equal(callbacks.size,0);
  key('m');assert.equal(callbacks.size,1);
  key('End');assert.equal(callbacks.size,0);
  // Simulate a slow decoder. Navigating before loadeddata must still start
  // the embedded clip, without importing it or advancing the next slide.
  key('m');doc.querySelector('[data-topic="dino"]').click();
  key('ArrowRight');assert.ok(!active);
  key('ArrowRight');tick(0);
  assert.ok(active);assert.ok(!$('replay').disabled);
  const first=surface.toBuffer('image/png');
  Object.defineProperty(video,'readyState',{value:2});
  video.native=$('end').native;
  video.dispatchEvent(new w.Event('loadeddata'));
  tick(100);assert.ok(!surface.toBuffer('image/png').equals(first));
  video.dispatchEvent(new w.Event('ended'));
  assert.ok(!active);assert.equal(callbacks.size,0);
  key('r');assert.ok(active);
  key('ArrowRight');assert.ok(!active);
  key('ArrowLeft');assert.ok(!active);
  // A temporary replacement still plays immediately when selected.
  key('m');
  Object.defineProperty($('file'),'files',{value:[new w.File([], 'change.mp4')]});
  w.URL.createObjectURL=()=>'blob:local-test';
  $('file').dispatchEvent(new w.Event('change'));
  video.native=$('start').native;
  video.dispatchEvent(new w.Event('loadeddata'));
  tick(0);assert.ok(active);assert.ok(!menu.open);
  key('p');assert.ok(!active);
  key('p');assert.ok(active);
  const actual=surface.toBuffer('image/png');
  video.dispatchEvent(new w.Event('ended'));
  assert.ok(surface.toBuffer('image/png').equals(actual));
  assert.ok(!active);assert.equal(callbacks.size,0);
  key('r');assert.ok(active);
  key('ArrowRight');assert.ok(!active);assert.ok(label().includes('在哪儿'));
  dom.window.close();
  console.log(frames.length+' stops × 2 layouts, closing question and blank paper, guesses, pause/replay, dialog, embedded MP4 bytes and simulated playback OK');
}
test().catch(error=>{console.error(error);process.exitCode=1});
