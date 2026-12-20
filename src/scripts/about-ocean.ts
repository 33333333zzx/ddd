// @ts-nocheck
export function mountOcean(shadow: ShadowRoot, config: any) {
const controller = new AbortController();
const listenWindow = (type: string, listener: EventListener, options: AddEventListenerOptions = {}) => window.addEventListener(type, listener, { ...options, signal: controller.signal });

const BEACH_IMAGES=["/images/demo-banner.png", "/images/demo-banner.png", "/images/demo-banner.png"];
// ✅ 在这里替换成你自己的相册内容、每个章节标题和照片。
const CONTENT=config.chapters;
const $=id=>shadow.getElementById(id);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const simplifyMotion=reduceMotion||matchMedia('(pointer: coarse), (max-width: 1024px)').matches;
let active=0,selected=0,spread=0,opened=false,busy=false,wheelAt=0,mobile=innerWidth<760;
// 纸张、干花、蝴蝶结、瓶塞和折光完全是独立 SVG 图层，可以单独做动画。
const BOTTLE_IMAGE='/images/demo-banner.png';
const UNCORKED_IMAGE='/images/demo-banner.png';
const CORK_IMAGE='/images/demo-banner.png';
for(const src of BEACH_IMAGES){const image=new Image();image.src=src;}
function bottleSVG(i){return `<img class="bottle-art" src="${BOTTLE_IMAGE}" draggable="false" alt="">`;}

function init(){
 $('bottles').innerHTML=CONTENT.map((c,i)=>`<div class="slot ${i===0?'selected':''}" style="--r:${[-10,4,-7,7,-9,3,-11][i]}deg;--shift:${[15,-23,19,-15,22,-17,11][i]}px;--bob:${(4.6+i*.36).toFixed(1)}s;--delay:-${(i*1.43).toFixed(2)}s" data-i="${i}" role="button" tabindex="0" aria-label="打捞${c.title}"><div class="wet-shadow"></div><div class="reflection"><img src="${BOTTLE_IMAGE}" alt="" aria-hidden="true"></div><div class="water-ring"></div><div class="float">${bottleSVG(i)}</div><div class="foam-front"><svg viewBox="0 0 200 35" preserveAspectRatio="none"><path d="M3 17 Q22 8 37 16 T70 16 T105 16 T146 14 T197 19" stroke="#f8ffff" stroke-opacity=".68" stroke-width="2.3" fill="none"/><path d="M22 22 Q47 28 74 20 T137 22 T186 25" stroke="#e9fbff" stroke-opacity=".5" stroke-width="2" fill="none"/><path d="M29 17 L24 25 M107 15 L111 23 M161 18 L166 27" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/></svg></div><div class="glass-glint"></div><div class="bottle-name"><b>${String(i+1).padStart(2,'0')}</b>${c.title}</div></div>`).join('');
 $('sideGuide').innerHTML=CONTENT.map((c,i)=>`<button data-i="${i}" class="dot ${i===0?'selected':''}" aria-label="选择${c.title}" title="${c.title}"></button>`).join('');
 shadow.querySelectorAll('.slot').forEach(e=>{e.addEventListener('click',()=>requestBottle(+e.dataset.i));e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();requestBottle(+e.dataset.i)}})});
 shadow.querySelectorAll('.side-guide button').forEach(e=>e.addEventListener('click',()=>requestBottle(+e.dataset.i)));
 // stable pseudo-random sparkles with no network assets
 for(let k=0;k<43;k++) {const d=document.createElement('span');d.className='spark';d.style.left=`${(k*73+19)%94+3}%`;d.style.top=`${(k*37+13)%35+57}%`;d.style.animationDelay=`-${(k%9)*.65}s`;d.style.animationDuration=`${3.3+(k%5)*.5}s`;$('glitter').appendChild(d)}
}
function mark(){shadow.querySelectorAll('.slot').forEach(e=>e.classList.toggle('selected',+e.dataset.i===selected));shadow.querySelectorAll('.side-guide button').forEach(e=>e.classList.toggle('selected',+e.dataset.i===selected));}
function spreadContent(i,s,side){const c=CONTENT[i],page=c.pages[s],n=s+1,imL=BEACH_IMAGES[(i+s)%BEACH_IMAGES.length],imR=BEACH_IMAGES[(i+s+1)%BEACH_IMAGES.length];
 if(side==='left')return `<div class="left-inner"><div class="chapter-top"><span>YYN'S LIFE · ${String(i+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}</span><span class="seal">SEA<br>MAIL</span></div><h2 class="journal-title">${escapeHTML(page.heading)}</h2><p class="journal-sub">${escapeHTML(c.english)} · Vol.${String(i+1).padStart(2,'0')}</p><p class="journal-paragraph">${escapeHTML(page.body)}</p><div class="postcard"><span class="washi"></span><img draggable="false" alt="海边拾忆手账照片" src="${imL}"/></div><div class="quote">「${escapeHTML(page.quote)}」</div></div>`;
 const keepsakes = page.honors ? `<div class="honor-list" aria-label="完整荣誉记录">${page.honors.map((honor) => `<div><time>${escapeHTML(honor.date)}</time><strong>${escapeHTML(honor.name)}</strong><span>${escapeHTML(honor.award)}</span></div>`).join('')}</div>` : `<div class="right-photo"><span class="tape"></span><img draggable="false" alt="海边拾忆拼贴照片" src="${imR}"/></div>`;
 return `<div class="right-inner"><div class="chapter-top"><span>THE LITTLE THINGS</span><span>${String(n).padStart(2,'0')} / 03 ✦</span></div>${keepsakes}<div class="right-small"><div class="postmark">Y Y N<br>LETTER<br>✦ ✦</div><div class="smalltext">${escapeHTML(page.note)}</div></div><a class="journal-link" href="${escapeHTML(c.href)}">${escapeHTML(c.link)} ↗</a><span class="deco-sticker">${escapeHTML(c.icon)}</span><span class="lace"></span></div>`;
}
function render(i,s){$('pageLeft').innerHTML=spreadContent(i,s,'left');$('pageRight').innerHTML=spreadContent(i,s,'right');$('bookCounter').textContent=`${String(s+1).padStart(2,'0')} / 03 · ${CONTENT[i].title}`;}
function showBook(v){
 $('veil').classList.toggle('show',v);$('bookWrap').classList.toggle('show',v);$('bookControlsTop').classList.toggle('visible',v);$('bookControlsBottom').classList.toggle('visible',v);
 $('hint').style.opacity=v?'0':'1';$('hero').style.opacity=v?'.33':'1';
}
async function runAnim(el,keyframes,options){
 if(reduceMotion){return;}
 const anim=el.animate(keyframes,{...options,fill:'forwards'});
 try{await anim.finished;}catch(e){}
 anim.cancel();
}
function prepPickup(i,left,top,width){
 const p=$('pickup');p.className='pickup';p.style.transition='none';
 p.innerHTML=`<img class="bottle-art" src="${BOTTLE_IMAGE}" draggable="false" alt=""><img class="bottle-art uncorked-bottle" src="${UNCORKED_IMAGE}" draggable="false" alt=""><img class="flying-cork" src="${CORK_IMAGE}" draggable="false" alt="">`;
 p.style.left=left;p.style.top=top;p.style.width=`${width}px`;
 p.style.opacity='1';p.style.filter='';p.style.transform='translate(-50%,-50%) scale(1)';p.style.display='block';
 return p;
}
function clearPickup(){const p=$('pickup');p.style.display='none';p.className='pickup';p.style.transition='none';p.style.opacity='0';p.style.filter='';}
async function openBottle(i){
 if(busy)return;if(opened){if(i===active)return;await throwBack(i);return;}
 $('toast').classList.remove('visible');clearTimeout(toastTimer);
 busy=true;active=(i+CONTENT.length)%CONTENT.length;selected=active;spread=0;mark();render(active,spread);
 const slot=shadow.querySelector(`.slot[data-i="${active}"]`);
 slot.classList.add('harvested');
 if(simplifyMotion){
  showBook(true);opened=true;busy=false;
  if(STORY.mode==='story'){STORY.phase='reading';updateStoryUI();}
  return;
 }
 const rect=slot.querySelector('.float').getBoundingClientRect();
 const originX=rect.left+rect.width/2,originY=rect.top+rect.height/2;
 const p=prepPickup(active,`${originX}px`,`${originY}px`,rect.width);
 // Bottle directly matches the source image, so the lift does not swap art styles.
 const liftWidth=Math.min(window.innerWidth*.54,490);
 const ratio=liftWidth/rect.width;
 await runAnim(p,[
  {left:`${originX}px`,top:`${originY}px`,transform:'translate(-50%,-50%) scale(1) rotate(-5deg)',offset:0},
  {left:'50vw',top:'43vh',transform:`translate(-50%,-50%) scale(${ratio*1.045}) rotate(5deg)`,offset:.83},
  {left:'50vw',top:'43vh',transform:`translate(-50%,-50%) scale(${ratio}) rotate(0deg)`,offset:1}
 ],{duration:reduceMotion?0:850,easing:'cubic-bezier(.2,.73,.23,1)'});
 p.style.left='50vw';p.style.top='43vh';p.style.transform=`translate(-50%,-50%) scale(${ratio}) rotate(0deg)`;
 // The cork leaves first; the letter rises and the glass fades out BEFORE book is shown.
 p.classList.add('uncork');
 await sleep(reduceMotion?10:260);
 const letter=$('letter');letter.className='letter-sail';void letter.offsetWidth;letter.classList.add('unroll');
 await sleep(reduceMotion?10:180);
 p.classList.add('disappearing');
 // No overlap with the open scrapbook: remove the bottle before showing the book.
 await sleep(reduceMotion?10:340);
 clearPickup();
 showBook(true);opened=true;
 $('bookControlsTop').classList.remove('visible');
 $('bookControlsBottom').classList.remove('visible');
 await sleep(reduceMotion?10:640);
 letter.className='letter-sail';
 busy=false;
 $('bookControlsTop').classList.add('visible');
 $('bookControlsBottom').classList.add('visible');
 if(STORY.mode==='story'){STORY.phase='reading';updateStoryUI();}
}
async function throwBack(next=null){
 if(busy||!opened)return;
 busy=true;
 const old=active;
 showBook(false);
 const slot=shadow.querySelector(`.slot[data-i="${old}"]`);
 if(simplifyMotion){await sleep(reduceMotion?20:340);}
 else {
  $('bookWrap').classList.add('closing');
  await sleep(470);
  $('bookWrap').classList.remove('closing');
  const rect=slot.querySelector('.float').getBoundingClientRect();
  const originX=rect.left+rect.width/2,originY=rect.top+rect.height/2;
  const p=prepPickup(old,'50vw','43vh',rect.width);
  const ratio=Math.min(window.innerWidth*.54,490)/rect.width;
  p.style.transform=`translate(-50%,-50%) scale(${ratio}) rotate(10deg)`;
  await runAnim(p,[
   {left:'50vw',top:'43vh',transform:`translate(-50%,-50%) scale(${ratio}) rotate(10deg)`,opacity:1},
   {left:`${originX}px`,top:`${originY}px`,transform:'translate(-50%,-50%) scale(1) rotate(-7deg)',opacity:.96}
  ],{duration:710,easing:'cubic-bezier(.33,.04,.47,1)'});
  clearPickup();
 }
 slot.classList.remove('harvested');
 opened=false;busy=false;selected=next!==null?next:old;mark();
 if(STORY.mode==='story'){
  if(spread===2) onStoryBottleReturned(old);
  else { STORY.phase='ready'; updateStoryUI(); showToast('还没读到最后一页，这封信可以继续打捞。',2400); }
  return;
 }
 if(next!==null)openBottle(next);
}
async function flip(dir){
 if(busy||!opened)return;
 const target=spread+dir;
 if(target>2){await throwBack(STORY.mode==='story'?null:(active+1)%CONTENT.length);return;}
 if(target<0){if(STORY.mode==='story'){showToast('已经是第一页啦，继续向下翻阅吧～',1600);return;}await throwBack((active+CONTENT.length-1)%CONTENT.length);return;}
 busy=true;
 if(simplifyMotion){spread=target;render(active,spread);busy=false;return;}
 const leaf=$('flipLeaf'),front=$('flipFront'),back=$('flipBack');
 leaf.className=`flip-leaf ${dir>0?'flip-next':'prev flip-prev'}`;
 front.innerHTML=spreadContent(active,spread,dir>0?'right':'left');
 back.innerHTML=spreadContent(active,target,dir>0?'left':'right');
 if(dir>0)$('pageRight').innerHTML=spreadContent(active,target,'right');
 else $('pageLeft').innerHTML=spreadContent(active,target,'left');
 await sleep(1060);spread=target;leaf.className='flip-leaf';render(active,spread);busy=false;
}
// V4 input: dialogue consumes scroll; only current target is available in story mode.
const throttle=650;
function scrollAction(dir){
 if(busy||shadow.getElementById('choiceModal').classList.contains('show')||shadow.getElementById('celebration').classList.contains('show'))return;
 if(dialogueOpen){if(dir>0)nextDialogue();return;}
 if(opened){flip(dir);return;}
 if(STORY.mode==='story'){
  if(STORY.phase==='ready'&&dir>0)requestBottle(STORY.completed);
  else if(STORY.phase!=='ready')showToast('先听完澄夏说的话吧 ✧',1200);
 }else{
  if(dir>0)requestBottle(selected);
  else{selected=(selected+CONTENT.length-1)%CONTENT.length;mark();updateStoryUI();}
 }
}
listenWindow('wheel',e=>{const path=e.composedPath();if(!path.includes(shadow.host)||path.some((node)=>node.classList?.contains('honor-list')))return;e.preventDefault();if(Math.abs(e.deltaY)<11)return;const t=performance.now();if(t-wheelAt<throttle)return;wheelAt=t;scrollAction(Math.sign(e.deltaY));},{passive:false});
let startTouch=null;
listenWindow('touchstart',e=>{const path=e.composedPath();if(!path.includes(shadow.host)||path.some((node)=>node.classList?.contains('honor-list')))return;startTouch={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
listenWindow('touchend',e=>{if(!startTouch)return;const dy=startTouch.y-e.changedTouches[0].clientY;startTouch=null;if(Math.abs(dy)<46)return;const t=performance.now();if(t-wheelAt<550)return;wheelAt=t;scrollAction(Math.sign(dy));},{passive:true});
$('prevBtn').onclick=()=>flip(-1);$('nextBtn').onclick=()=>flip(1);$('clickPrev').onclick=()=>flip(-1);$('clickNext').onclick=()=>flip(1);
$('returnBtn').onclick=()=>throwBack();$('switchBtn').onclick=()=>STORY.mode==='story'?throwBack():throwBack((active+1)%CONTENT.length);$('veil').onclick=()=>{if(opened&&!busy)throwBack()};
listenWindow('keydown',e=>{
 const key=e.key;
 if(key==='Escape'){
  if($('choiceModal').classList.contains('show'))$('choiceModal').classList.remove('show');
  else if(opened&&!busy)throwBack();return;
 }
 if(['ArrowDown','ArrowRight','PageDown',' ','ArrowUp','ArrowLeft','PageUp','Enter'].includes(key)){
  if(['INPUT','TEXTAREA','BUTTON','A'].includes((shadow.activeElement || document.activeElement)?.tagName))return;
  e.preventDefault();const dir=['ArrowUp','ArrowLeft','PageUp'].includes(key)?-1:1;scrollAction(dir);
 }
});

let pointerRAF=0,mouseX=0,mouseY=0;
listenWindow('pointermove',e=>{
 if(reduceMotion||opened||busy||innerWidth<760)return;
 mouseX=(e.clientX/innerWidth-.5)*-7;mouseY=(e.clientY/innerHeight-.5)*-4;
 if(pointerRAF)return;
 pointerRAF=requestAnimationFrame(()=>{
  shadow.querySelector('.sea-photo').style.setProperty('--mx',mouseX.toFixed(1)+'px');
  shadow.querySelector('.sea-photo').style.setProperty('--my',mouseY.toFixed(1)+'px');
  pointerRAF=0;
 });
},{passive:true});


/* ----------------------------- V4 narrative story engine ----------------------------- */
const SAVE_KEY='yyn-about-ocean-story-v1';
function readSave(){try{const v=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(v&&Number.isInteger(v.completed))return {mode:v.mode==='free'?'free':'story',completed:Math.max(0,Math.min(7,v.completed))}}catch(e){}return {mode:'story',completed:0}}
const stored=readSave();
const STORY={mode:stored.mode,completed:stored.completed,phase:stored.mode==='free'?'free':'intro'};
let dialogueOpen=false,dialogueLines=[],dialogueIndex=0,dialogueCallback=null,typedDone=true,typingTimer=null,toastTimer=null;
const SCRIPT=[
 {before:[['灯塔少女 · 澄夏','咦？你看！海浪把第一封来信送到我们面前了。','FIRST LETTER'],['灯塔少女 · 澄夏','这只装着「关于 yyn」。试着点击那只发光的漂流瓶，或者向下滚动吧。','FIRST LETTER']],after:[['灯塔少女 · 澄夏','第一封信收好啦。现在，我们已经认识这个小世界的主人了。','MEMORY FOUND']]},
 {before:[['灯塔少女 · 澄夏','看，第二只瓶子正在一闪一闪地发光。','SECOND LETTER'],['灯塔少女 · 澄夏','这一次，我们去看看那些被写进文字里的故事。','SECOND LETTER']],after:[['灯塔少女 · 澄夏','纸上的文字，像船一样，可以驶向很远的地方。','MEMORY FOUND']]},
 {before:[['灯塔少女 · 澄夏','第三只瓶子里面，好像有淡淡的花香。','THIRD LETTER'],['灯塔少女 · 澄夏','一些特别平凡的小事情，也值得被好好保存。','THIRD LETTER']],after:[['灯塔少女 · 澄夏','原来平凡的日子，也会偷偷发光呀。','MEMORY FOUND']]},
 {before:[['灯塔少女 · 澄夏','听见了吗？下一只漂流瓶传来轻轻的旋律。','FOURTH LETTER'],['灯塔少女 · 澄夏','去打开它，看看 yyn 收藏了哪些声音吧。','FOURTH LETTER']],after:[['灯塔少女 · 澄夏','现在海风也有自己的背景音乐啦。','MEMORY FOUND']]},
 {before:[['灯塔少女 · 澄夏','第五只信封上，还画着两个小小的笑脸。','FIFTH LETTER'],['灯塔少女 · 澄夏','说不定，它藏着海的另一端送来的问候。','FIFTH LETTER']],after:[['灯塔少女 · 澄夏','不同海域的朋友，也会在这里相遇。','MEMORY FOUND']]},
 {before:[['灯塔少女 · 澄夏','第六只瓶子有点轻，它似乎在等一句话。','SIXTH LETTER'],['灯塔少女 · 澄夏','也许，你可以在这里留下一个只属于自己的问候。','SIXTH LETTER']],after:[['灯塔少女 · 澄夏','有些温柔，只需要一句「你好」就够了。','MEMORY FOUND']]},
 {before:[['灯塔少女 · 澄夏','只剩最后一只漂流瓶了……你看，灯塔亮起来了。','LAST LETTER'],['灯塔少女 · 澄夏','一起翻开最后一封信吧。这不是终点，而是新的开始。','LAST LETTER']],after:[['灯塔少女 · 澄夏','第七封信，也平安回到海上啦。','THE FINAL TIDE'],['灯塔少女 · 澄夏','谢谢你陪我收集完这些回忆。从现在起，你可以自由打开任何一只漂流瓶。','THE FINAL TIDE']]}
];
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({mode:STORY.mode,completed:STORY.completed}))}catch(e){}}
function showToast(msg,ms=2200){const t=$('toast');t.textContent=msg;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),ms)}
function updateTargetPointer(){const p=$('targetPointer');if(STORY.mode!=='story'||STORY.phase!=='ready'||opened||dialogueOpen||busy){p.classList.remove('visible');return;}const e=shadow.querySelector(`.slot[data-i="${STORY.completed}"]`);if(!e)return;const r=e.getBoundingClientRect();p.style.left=(r.left+r.width*.5)+'px';p.style.top=(r.top+Math.max(0,r.height*.07))+'px';p.classList.add('visible')}
function updateStoryUI(){
 const story=STORY.mode==='story',n=STORY.completed;
 shadow.querySelector('.scene').classList.toggle('free-mode',!story);
 $('questMode').textContent=story?'STORY MODE · 剧情探索':'FREE MODE · 自由拾忆';
 $('questTitle').textContent=story?(n>=7?'七封来信已拾齐':`目标 ${String(n+1).padStart(2,'0')} · ${CONTENT[n].title}`):'随心打开任何一封来信';
 $('questCount').textContent=story?`${n} / 7`:'7 / 7';
 $('questNote').textContent=story?(n>=7?'新的旅程就要开始':'拾起、翻阅、抛回大海'):'全部收藏 · 自由选择';
 $('skipStory').textContent=story?'跳过引导 ↗':'重玩剧情 ↺';
 $('storyPips').innerHTML=CONTENT.map((c,i)=>`<span class="pip ${!story||i<n?'done':i===n?'current':''}" title="${c.title}"></span>`).join('');
 shadow.querySelectorAll('.slot').forEach(e=>{const i=+e.dataset.i;e.classList.toggle('story-locked',story&&i>n);e.classList.toggle('story-done',story&&i<n);e.classList.toggle('story-target',story&&i===n&&n<7);e.setAttribute('aria-label',story&&i!==n?`${CONTENT[i].title}，当前剧情暂不可打开`:"打开"+CONTENT[i].title);e.setAttribute('aria-disabled',story&&i!==n?'true':'false')});
 shadow.querySelectorAll('.side-guide button').forEach(e=>{const i=+e.dataset.i;e.classList.toggle('story-locked',story&&i>n);e.classList.toggle('story-done',story&&i<n);e.classList.toggle('story-target',story&&i===n&&n<7)});
 $('returnBtn').textContent=story?'↩ 完成记录 · 抛回大海':'↩ 抛回大海';
 $('switchBtn').style.display=story?'none':'';
 $('hint').textContent=story?'⌄ 听澄夏的提示 · 向下滚动打捞当前漂流瓶':'⌄ 自由探索 · 点击任意漂流瓶';
 requestAnimationFrame(updateTargetPointer);
}
function typeLine(){const [speaker,msg,chapter]=dialogueLines[dialogueIndex];setGuideEmotion(pickGuideEmotion(speaker,msg,chapter));$('dialogueSpeaker').textContent=speaker;$('dialogueChapter').textContent=chapter||'SEASIDE MEMORY';$('dialogueCount').textContent=`${dialogueIndex+1} / ${dialogueLines.length}  ·  点击或滚轮继续`;$('dialogueNext').innerHTML=dialogueIndex===dialogueLines.length-1?'开始行动 <span>›</span>':'继续 <span>›</span>';let n=0;typedDone=false;$('dialogueText').textContent='';$('dialogueText').classList.remove('typed');clearInterval(typingTimer);if(reduceMotion){$('dialogueText').textContent=msg;typedDone=true;$('dialogueText').classList.add('typed');return;}typingTimer=setInterval(()=>{n=Math.min(msg.length,n+2);$('dialogueText').textContent=msg.slice(0,n);if(n===msg.length){clearInterval(typingTimer);typedDone=true;$('dialogueText').classList.add('typed')}},27)}
function playDialogue(lines,onEnd){if(!lines||!lines.length){if(onEnd)onEnd();return;}dialogueLines=lines;dialogueIndex=0;dialogueCallback=onEnd||null;dialogueOpen=true;$('dialogue').classList.add('visible');$('guideCharacter').classList.add('visible');$('sceneShade').classList.add('visible');STORY.phase='dialogue';typeLine();updateTargetPointer();}
function nextDialogue(){if(!dialogueOpen)return;const msg=dialogueLines[dialogueIndex][1];if(!typedDone){clearInterval(typingTimer);$('dialogueText').textContent=msg;$('dialogueText').classList.add('typed');typedDone=true;return;}if(dialogueIndex+1<dialogueLines.length){dialogueIndex++;typeLine();return;}dialogueOpen=false;clearInterval(typingTimer);$('dialogue').classList.remove('visible');$('guideCharacter').classList.remove('visible');$('sceneShade').classList.remove('visible');const cb=dialogueCallback;dialogueCallback=null;if(cb)cb();updateTargetPointer();}
function promptNext(){if(STORY.mode!=='story')return;if(STORY.completed>=7){finalScene();return;}STORY.phase='dialogue';selected=STORY.completed;mark();updateStoryUI();playDialogue(SCRIPT[STORY.completed].before,()=>{STORY.phase='ready';updateStoryUI();});}
function introScene(){if(STORY.mode==='free'){STORY.phase='free';updateStoryUI();showToast('欢迎回来！所有漂流瓶都已解锁 ✧',3400);return;}if(STORY.completed>=7){STORY.phase='ending';updateStoryUI();finalScene();return;}STORY.phase='intro';updateStoryUI();const intro=STORY.completed?[
 ['灯塔少女 · 澄夏','欢迎回来！海潮替我们保管好了上次的回忆。','WELCOME BACK'],
 ['灯塔少女 · 澄夏',`我们已经找回 ${STORY.completed} 封信。剩下的故事，就从下一只瓶子开始吧。`,'THE SEA REMEMBERS']
]:[
 ['海边的旁白','黄昏的时候，海潮悄悄把七只漂流瓶送到了岸边。','PROLOGUE'],
 ['灯塔少女 · 澄夏','你好呀，路过海边的旅人。我是澄夏，守护着灯塔，也守护着这片海的小秘密。','A LITTLE ENCOUNTER'],
 ['灯塔少女 · 澄夏','想不想和我一起，把这七封来信依次打捞起来？读完之后，这片海就会向你完全开放。','LET US BEGIN']
];playDialogue(intro,()=>promptNext());}
function requestBottle(i){if(busy||$('choiceModal').classList.contains('show')||$('celebration').classList.contains('show'))return;if(dialogueOpen){showToast('听完澄夏的话，我们再继续吧 ✧',1650);return;}if(STORY.mode==='story'){
 if(STORY.phase!=='ready'){showToast('请先跟着当前剧情完成这一封信～',1600);return;}
 if(i!==STORY.completed){showToast(i<STORY.completed?'这封已经读过了，通关后就能随时重温 ✧':'先打捞正在发光的那只漂流瓶吧 ✧',2300);return;}
 STORY.phase='opening';updateTargetPointer();
 }else{selected=i;mark();updateStoryUI();}
 openBottle(i);
}
function onStoryBottleReturned(i){if(STORY.mode!=='story')return;if(i!==STORY.completed)return;STORY.completed=Math.min(7,STORY.completed+1);persist();STORY.phase='after';selected=Math.min(STORY.completed,6);mark();updateStoryUI();showToast(`✦ 已拾忆 ${STORY.completed} / 7 · ${CONTENT[i].title}`,2400);
 setTimeout(()=>{if(STORY.mode!=='story')return;playDialogue(SCRIPT[i].after,()=>{if(STORY.completed>=7){finalScene()}else{promptNext()}});},reduceMotion?70:600);
}
function burstConfetti(){const c=$('confetti');c.innerHTML='';for(let i=0;i<48;i++){const s=document.createElement('span');s.style.left=(i*67%101)+'%';s.style.setProperty('--delay',(i%11*.11)+'s');s.style.setProperty('--dx',((i%7-3)*32)+'px');s.style.setProperty('--rot',(i*17)+'deg');s.style.setProperty('--color',['#f8cfc7','#b8ddef','#e8d8f5','#f5e6bc','#bce7d5'][i%5]);c.appendChild(s)}setTimeout(()=>{if(!c.querySelector('span'))return;c.innerHTML=''},4500)}
function finalScene(){$('guideCharacter').classList.remove('visible');STORY.phase='ending';updateStoryUI();$('celebration').classList.add('show');burstConfetti();}
function unlockFree(){$('guideCharacter').classList.remove('visible');clearInterval(typingTimer);dialogueOpen=false;$('dialogue').classList.remove('visible');$('sceneShade').classList.remove('visible');$('choiceModal').classList.remove('show');$('celebration').classList.remove('show');STORY.mode='free';STORY.completed=7;STORY.phase='free';persist();selected=0;mark();updateStoryUI();showToast('自由拾忆已解锁！现在可以打开任意漂流瓶 ♡',3800);}
function restartStory(){$('guideCharacter').classList.remove('visible');clearInterval(typingTimer);dialogueOpen=false;$('dialogue').classList.remove('visible');$('sceneShade').classList.remove('visible');$('choiceModal').classList.remove('show');$('celebration').classList.remove('show');$('confetti').innerHTML='';STORY.mode='story';STORY.completed=0;STORY.phase='intro';persist();if(opened){showBook(false);opened=false;shadow.querySelectorAll('.slot.harvested').forEach(e=>e.classList.remove('harvested'));clearPickup();}selected=0;mark();updateStoryUI();introScene();}
$('dialogueNext').addEventListener('click',nextDialogue);
$('dialogue').addEventListener('click',e=>{if(e.target.closest('button'))return;nextDialogue()});
$('skipStory').addEventListener('click',()=>{if(STORY.mode==='story'){$('choiceModal').classList.add('show')}else restartStory()});
$('choiceCancel').onclick=()=>$('choiceModal').classList.remove('show');
$('choiceConfirm').onclick=unlockFree;
$('enterFree').onclick=unlockFree;
$('replayStory').onclick=restartStory;
listenWindow('resize',updateTargetPointer,{passive:true});
listenWindow('pageshow',updateTargetPointer,{passive:true});

/* V5 character animation state: three real full-body expression sprites */
let lastEmotion='calm';
function pickGuideEmotion(speaker,message,chapter){
 if(speaker.includes('旁白'))return 'calm';
 if(/咦|看[！!]|亮起来|最后一只|听见了吗|一闪一闪|没想到/.test(message))return 'surprised';
 if(/谢谢|欢迎回来|收好啦|发光呀|啦[。！!]|好啦|平安回到|自由打开|一起/.test(message) && !/先/.test(message))return 'happy';
 return 'calm';
}
function setGuideEmotion(emotion){
 const character=$('guideCharacter');
 if(lastEmotion===emotion)return;
 lastEmotion=emotion;
 character.dataset.emotion=emotion;
 const body=character.querySelector('.guide-body');
 if(body){body.style.animation='none';void body.offsetWidth;body.style.animation='';}
}

/* --------------------------------- end story engine -------------------------------- */

init();
updateStoryUI();
setTimeout(introScene,400);

return () => { controller.abort(); clearInterval(typingTimer); clearTimeout(toastTimer); cancelAnimationFrame(pointerRAF); };
}
