const places=[
 ['Третий глаз','Psytrance','psytrance'],
 ['Лисья поляна','Мира'],
 ['Лунная вода','Psychill','chillout'],
 ['Мшистый берег','Ян'],
 ['Солярис','Progressive','progressive'],
 ['Кедровый круг','Ася']
]
const pos=i=>floor(i/2)*480+(i%2?153:-112)
const diff=(a,b)=>((a-b+2160)%1440+1440)%1440-720
const player={x:pos(0),y:259,dir:-1,mode:'idle'}
cam=player.x
const panel=$('#panel'),article=$('article'),action=$('#action'),btn=$('#player'),keys=new Set()
let collected=0
try{collected=Number(localStorage.getItem('systo-sparks'))&63}catch{}
let noticeTimer,target=null,drag=null,near=-1,last=0,gameTime=0,dancing=null,station=0
// A previous session's manual choice must never silently override the festival.
story.channel=-1;story.jam=false
let pinned=false,progressAt=0,lastTime=0,retry=0
function count(){return collected.toString(2).split('1').length-1}
function refresh(){$('#count').textContent=count()+' / 6'}
function message(text,duration=2500){
 clearTimeout(noticeTimer);$('#notice').hidden=false;$('#notice').textContent=text
 noticeTimer=setTimeout(()=>$('#notice').hidden=true,duration)
}
function award(i){
 let fresh=!(collected>>i&1)
 story.coins+=2;saveStory()
 collected|=1<<i;refresh()
 try{localStorage.setItem('systo-sparks',collected)}catch{}
 if(fresh&&collected===63)message('Шесть искр! Над озером взлетели фонарики. Фестиваль продолжается ✦',6500)
 else message((fresh?'✦ Искра · ':'Снова в кругу · ')+places[i][0]+' · +2 жетона')
 chime()
}
function openPanel(title,html){
 dancing=null
 keys.clear();release();target=null
 article.innerHTML=`<h2>${title}</h2>${html}`
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function choice(label,fn){
 let b=document.createElement('button');b.innerHTML=label;b.onclick=fn;article.append(b);return b
}
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{
 let r=panel.getBoundingClientRect()
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
}
panel.onclose=()=>{leaveStory();player.mode='idle';keys.clear()}
function showMap(){
 panel.className='atlas'
 openPanel('Карта фестиваля',`<div class="wallet"><b>◉ ${story.coins} жет.</b> · Угощения: ${story.bag.reduce((a,b)=>a+b,0)} · ✦ ${count()}/6</div>
 <div id="chart"></div><p>Нажми на место, чтобы дойти до него. ${collected===63?'Все шесть искр собраны!':'Собери 6 искр за танцы на трёх сценах и игры у трёх костров.'}</p><div class="mapList"></div>`)
 if(!stops.length)buildSigns()
 chart()
 for(let p of stops){
  let d=diff(p.x,player.x),here=abs(d)<p.r
  let desc=p.detail||p.info(),earned=p.spark!==undefined&&(collected>>p.spark&1)
  let icon=p.spark===undefined?'':earned?' ✓':' ✦'
  let b=choice(`<div>${p.name}${icon}<small>${desc}</small></div><span>${here?'Вы здесь':(d<0?'← ':'→ ')+Math.ceil(abs(d)/4)+' м'}</span>`,()=>walkTo(p))
  b.className=`row ${p.kind}${here?' here':''}`
  $('.mapList').append(b)
 }
 journal()
 if(collected===63)choice('Собрать искры заново',()=>{collected=0;refresh();try{localStorage.removeItem('systo-sparks')}catch{}panel.close()})
}
$('#map').onclick=$('#score').onclick=showMap
$('#help').onclick=()=>{
 openPanel('Ночь у озера',`<p>Иди по берегу с помощью <b>WASD</b>, стрелок или джойстика. Можно просто коснуться тропы. На карте <b>M</b> выбери цель для прогулки.</p>
 <p>На сцене выбери «Танцевать». Нажми на кнопку <b>«Жми!»</b> или клавишу E четыре раза, по разу на каждый сигнал. Промахи не сбрасывают счёт.</p>
 <p>В лагерях завари чай у Миры, повтори мелодию Яна и сплети браслет с Асей. За три танца и три игры у костров получишь шесть искр. Тогда над озером взлетят фонарики.</p>
 <p>Нажми на подпись над персонажем, чтобы подойти к нему. Встречи отмечены на карте жёлтым. Подарки из лагерей пригодятся у Лёвы.</p>
 <p>В маркете есть еда и головные уборы. Жетоны дают за танцы, игры у костров и барабанный круг. Вкладка <b>Радиостанции (R)</b> позволяет взять любимый эфир с собой.</p>
 <p>Кнопка ▶ включает эфир Hirschmilch. Если связь пропадёт, заиграет местный синтезатор. Громкость меняется с расстоянием.</p>`)
 choice('Открыть карту',showMap)
}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{message('Полный экран недоступен. Добавь игру на экран «Домой».')}
}
if(!document.fullscreenEnabled)$('#full').hidden=true
// One stream at a time; spatial attenuation and a local sequencer share the same output.
let ac,master,radio,bus,local,analyser,bins,fire,enabled=false,live=false,volume=.74,step=0,next=0,synthetic=false
const tempos=[144,92,130]
function init(){
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)
  bus=ac.createGain();bus.connect(master);local=ac.createGain();local.connect(bus)
  radio=new Audio();radio.crossOrigin='anonymous';radio.playsInline=true
  analyser=ac.createAnalyser();analyser.fftSize=256;bins=new Uint8Array(128)
  ac.createMediaElementSource(radio).connect(analyser);analyser.connect(bus)
  fire=ac.createGain();fire.gain.value=0;fire.connect(master)
  let noise=ac.createBuffer(1,ac.sampleRate*7,ac.sampleRate),data=noise.getChannelData(0),pop=0,low=0
  for(let i=0;i<data.length;i++){
   if(Math.random()<.00019)pop=Math.random()*.65
   let white=Math.random()*2-1
   low=.98*low+white*.045;data[i]=low+pop*white;pop*=.995
  }
  let crackle=ac.createBufferSource();crackle.buffer=noise;crackle.loop=true;crackle.connect(fire);crackle.start()
  radio.onplaying=()=>{if(!enabled||radio.paused)return;live=true;retry=0;progressAt=performance.now();display()}
  radio.onwaiting=radio.onerror=radio.onpause=radio.onended=()=>{live=false;display()}
  setInterval(checkStream,1000)
  setInterval(sequence,35)
 }
 ac.resume();master.gain.value=volume
}
function tone(t,f,end,dur,g,type='sine',dest=local){
 let o=ac.createOscillator(),v=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur*.55)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.007);v.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(v);v.connect(dest);o.start(t);o.stop(t+dur)
}
function sequence(){
 if(!enabled||live||ac.state!=='running')return
 next=max(ac.currentTime+.012,next)
 while(next<ac.currentTime+.15){
  let s=station/2,i=step++%64,f=[55,65.41,49,55][floor(i/16)]
  if(i%4===0)tone(next,163,40,.32,.55)
  else if(s===0||i%4===2)tone(next,f*1.25,f,.146,.24,'triangle')
  if(i%2)tone(next,6854,2311,.041,.036,'square')
  if(i%3===0||i%8===2){
   let hz=f*[4,6,8,12,9.51,6,7.13,4][floor(i/3)%8]
   tone(next,hz,hz*.999,s===1?2:.53,.095,'triangle')
   tone(next+45/tempos[s],hz,hz,1,.035)
  }
  if(i%8===0)for(let n of [2,3,4.76])tone(next,f*n,f*n,3,.09)
  next+=15/tempos[s]
 }
}
function chime(){if(enabled)for(let i=0;i<4;i++)tone(ac.currentTime+.02+i*.1,440*1.5**i,440*1.5**i,.6,.09,'sine',master)}
function display(){
 let channel=channels[story.channel]
 let manual=story.jam||channel||synthetic
 $('#follow').hidden=!manual
 $('#follow').textContent=(pinned?'Закреплено':'Свой звук')+' · Вернуть сцены'
 $('#track').textContent=story.jam?'Полевой микс':channel?channel[0]:places[station][0]
 let state=!enabled?'Включить звук':synthetic?'Синтезатор':live?(channel?.[3]?'Radio Paradise':'В эфире'):retry?'Синтезатор · повтор':'Подключение…'
 $('#genre').textContent=story.jam?`Лёва · ${story.bpm||114} BPM`:(channel?channel[1]:places[station][1])+' · '+state
 btn.classList.toggle('playing',enabled)
 btn.title=enabled?'Пауза':'Включить музыку'
 $('#waves').setAttribute('d',enabled&&volume?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 9l6 6m0-6l-6 6')
}
function tune(reconnect=false){
 if(!reconnect)retry=0
 lastTime=0;progressAt=performance.now();live=false;display()
 if(!enabled)return
 radio.pause()
 if(synthetic||story.jam){radio.removeAttribute('src');radio.load()}
 else{
  radio.src=radioURL()
  radio.play().catch(()=>{if(radio.error){live=false;display()}})
 }
}
function checkStream(){
 if(!enabled||synthetic||story.jam||document.hidden||ac.state!=='running')return
 let now=performance.now()
 if(radio.currentTime>lastTime+.01){
  lastTime=radio.currentTime;progressAt=now
  if(!live&&radio.readyState>=3){live=true;display()}
 }else if(now-progressAt>min(30000,8000*(1+retry))){
  retry++;tune(true)
 }else if(live&&now-progressAt>2600){live=false;display()}
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&enabled){
  ac.resume()
  if(!synthetic&&!story.jam&&(radio.paused||radio.error))tune()
 }
})
function followStages(){
 story.channel=-1;story.jam=false;synthetic=false;pinned=false;saveStory()
 if(enabled)tune();else display()
}
$('#follow').onclick=followStages
let paused=false
function start(){if(!enabled&&!paused){init();enabled=true;tune()}else if(enabled)ac.resume()}
function toggle(){
 if(enabled){enabled=false;paused=true;radio.pause();ac.suspend();display()}
 else {paused=false;start()}
}
btn.onclick=toggle
$('#eq').innerHTML=[7,13,22,11,28,17,8,19,12,6].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*.33}s"></i>`).join('')
$('#sound').onclick=()=>{
 openPanel('Звук',`<label>Громкость <input aria-label="Громкость" type="range" min="0" max="100" value="${volume*100}"></label>`)
 $('input').oninput=e=>{volume=e.target.value/100;start();if(ac)master.gain.value=volume;display()}
 choice(enabled?'Выключить звук':'Включить звук',()=>{toggle();panel.close()})
 if(story.jam)choice('Вернуться к сценам',()=>{story.jam=false;saveStory();tune();panel.close()})
 choice('Радиостанции',()=>radioMenu(false))
 choice(synthetic?'Подключить радио':'Только синтезатор',()=>{synthetic=!synthetic;if(enabled)tune();else{paused=false;start()}panel.close()})
}
function mix(){
 let i=[0,2,4].sort((a,b)=>abs(diff(player.x,pos(a)))-abs(diff(player.x,pos(b))))[0]
 if(i!==station&&abs(diff(player.x,pos(i)))+12<abs(diff(player.x,pos(station)))){
  station=i
  if(story.channel>=0&&!pinned)story.channel=-1
  if(story.channel<0&&!story.jam)tune()
 }
 if(!enabled)return
 let dist=abs(diff(player.x,pos(i)))
 let sitting=player.mode==='sit'
 let campDist=min(...[1,3,5].map(i=>abs(diff(player.x,pos(i)))))
 fire.gain.setTargetAtTime(sitting?.35+heat*.005:.45*max(0,1-campDist/78),ac.currentTime,.17)
 let direct=studio||dream||drums||(story.jam&&!panel.open)
 bus.gain.setTargetAtTime(direct ? 0 : story.channel>=0 ? sitting?.43:.77 : sitting ? .08 : .075+.88*max(0,1-dist/226)**1.45,ac.currentTime,.16)
 local.gain.setTargetAtTime(live?0:1,ac.currentTime,.08)
 if(live){analyser.getByteFrequencyData(bins);energy=bins[2]/255}
 else energy=.5+.5*cos(tm*tempos[i/2]*tau/60)
}
function sit(i){
 cam=player.x+diff(pos(i),player.x);player.x=cam-13;player.dir=1;player.y=246
 player.mode='sit'
 enterFire(i)
}
const danceCard=$('#dance'),pulse=$('#pulse'),danceTip=$('#danceTip')
function updateDance(){
 let d=dancing
 danceCard.hidden=!d
 if(!d)return
 let phase=(performance.now()-d.next)/d.period
 // Keep the first cue lit until the player learns the control.
 let ready=phase>=0&&(!d.hits||phase%1<.47)
 if(ready!==d.ready){
  d.ready=ready
  pulse.classList.toggle('ready',ready)
  $('#pulse span').textContent=ready?'Жми!':'Жди…'
  if(ready){
   danceTip.textContent=d.hits?'Один раз на каждый сигнал':'Нажми на светящуюся кнопку'
   if(enabled)tone(ac.currentTime+.01,490,660,.16,.075,'sine',master)
  }
 }
}
function danceStep(){
 let d=dancing
 if(!d||panel.open)return
 if(!d.ready){
  danceTip.textContent='Рано. Дождись «Жми!»'
  return
 }
 d.hits++
 $('#hits').textContent=d.hits+' из 4'
 if(d.hits===4){
  let fresh=!(collected>>near&1)
  dancing=null;danceCard.hidden=true;award(near)
  if(collected!==63)message('Танец удался! '+(fresh?'✦ +1 искра · ':'')+'+2 жетона'+(fresh&&count()===1?' · Открой карту и выбери костёр.':''),4200)
  return
 }
 soundNote(d.hits)
 d.next=performance.now()+d.period*.6
 updateDance()
 danceTip.textContent=d.hits===3?'Получилось! Ещё один раз':'В такт! Жди следующий сигнал'
}
$('#leaveDance').onclick=()=>{dancing=null;updateDance()}
pulse.onpointerdown=e=>{if(e.button===0)danceStep()}
pulse.onclick=e=>{if(!e.detail)danceStep()}
function act(){
 if(panel.open||target?.place)return
 if(venue>=0){start();openVenue(venue);return}
 if(visitor>=0){start();meet(visitor);return}
 if(near<0)return
 target=null;start()
 if(near%2){sit(near);return}
 if(dancing){danceStep();return}
 dancing={next:performance.now()+850,hits:0,period:180000/tempos[near/2]}
 $('#hits').textContent='0 из 4'
 danceTip.textContent='Нажми, когда появится «Жми!»'
 action.hidden=true;updateDance()
}
action.onclick=act
$('#camera').onclick=snapshot
function promptAction(){
 near=places.findIndex((_,i)=>abs(diff(player.x,pos(i)))<(i%2?54:84))
 visitor=trail.findIndex(p=>abs(diff(player.x,p.x))<27)
 venue=sites.findIndex(p=>abs(diff(player.x,p.x))<34)
 $('#camera').hidden=!story.camera||near<0||near%2!==0||!!dancing
 updateDance()
 if(dancing){action.hidden=true;return}
 if(venue>=0){
  action.hidden=false
  if(action.textContent!==sites[venue].label)action.textContent=sites[venue].label
  return
 }
 if(visitor>=0&&!dancing){
  action.hidden=false
  let text=trail[visitor].title
  if(action.textContent!==text)action.textContent=text
  return
 }
 action.hidden=near<0
 if(near<0)return
 let label=near%2?'Сесть у костра':'Танцевать'
 if(action.textContent!==label)action.textContent=label
}
onkeydown=e=>{
 if(boat&&/^(Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(e.code)){
  e.preventDefault();keys.add(e.code);boat.goal=null;return
 }
 if(drums&&!e.repeat&&['KeyA','KeyS','KeyD','KeyF'].includes(e.code)){
  e.preventDefault();hitDrum(['KeyA','KeyS','KeyD','KeyF'].indexOf(e.code));return
 }
 if(panel.open)return
 if(['Space','Enter'].includes(e.code))e.preventDefault()
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyM')showMap()
 if(e.code==='KeyR')radioMenu(false)
 if(e.code==='KeyP'&&!$('#camera').hidden)snapshot()
 if(['KeyE','Space','Enter'].includes(e.code))act()
 if(e.code==='Escape'){dancing=null;target=null}
 if(/Arrow|Key[WASD]/.test(e.code))start()
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();release();if(boat)boat.held=0}
canvas.onpointerdown=e=>{
 if(dancing)return
 start();canvas.setPointerCapture(e.pointerId)
 let rect=$('#stick').getBoundingClientRect(),stick=rect.width&&e.clientX<rect.right+25&&e.clientY>rect.top-30
 drag={x:stick?rect.x+rect.width/2:e.clientX,y:stick?rect.y+rect.height/2:e.clientY,u:0,v:0,stick}
 target=null
 if(stick)canvas.onpointermove(e)
}
canvas.onpointermove=e=>{
 if(!drag)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y,d=max(33,hypot(x,y))
 drag.u=x/d;drag.v=y/d
 if(hypot(x,y)>7||drag.stick)drag.moved=true
 $('#stick i').style.transform=`translate(${33*drag.u}px,${33*drag.v}px)`
}
function release(){drag=null;$('#stick i').style.transform=''}
canvas.onpointerup=e=>{
 if(drag&&!drag.moved){
  let x=cam+e.clientX*W/innerWidth-W/2,y=e.clientY*H/innerHeight-Y
  let who=stops.find(p=>abs(diff(x,p.x))<p.r&&y>=p.y&&y<240)
  if(who)walkTo(who)
  else target={x,y:max(230,min(275,y))}
 }
 release()
}
canvas.onpointercancel=release
function move(dt){
 let down=(a,b)=>Number(keys.has('Key'+a)||keys.has('Arrow'+b))
 let u=down('D','Right')-down('A','Left'),v=down('S','Down')-down('W','Up')
 if(drag?.moved){u=drag.u;v=drag.v}
 if(u||v){target=null;dancing=null}
 if(target){
  dancing=null
  let dx=target.x-player.x,dy=target.y-player.y
  if(hypot(dx,dy)<4){player.x=target.x;player.y=target.y;target=null}
  else {u=dx;v=dy}
 }
 let scale=dt*78/max(1,hypot(u,v))
 if(u)player.dir=Math.sign(u)
 player.mode=u||v?'walk':dancing?'dance':'idle'
 player.x+=scale*u;player.y=max(230,min(275,player.y+scale*v))
 if(abs(player.x)>720){
  let d=Math.sign(player.x)*1440
  player.x-=d;cam-=d;if(target)target.x-=d
 }
 cam+=(player.x-cam)*(1-Math.exp(-dt*7))
}
let clockLabel=''
function frame(t){
 if(t-last<1000/65){requestAnimationFrame(frame);return}
 let dt=min(.05,(t-last)/1000);last=t;tm=t/1000;gameTime+=dt
 let minutes=(1422+floor(gameTime/6))%1440
 if(clockLabel!==minutes){
  clockLabel=minutes
  $('#time').textContent=[floor(minutes/60),minutes%60].map(x=>String(x).padStart(2,'0')).join(':')
 }
 if(!panel.open)move(dt)
 updateStory(dt);updateVenue(dt);mix();draw(player,collected===63);promptAction();signs();requestAnimationFrame(frame)
}
onresize=resize;resize();display();refresh();requestAnimationFrame(frame)
