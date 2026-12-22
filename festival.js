const channels=[
 ['Psytrance','Psytrance','psytrance'],
 ['Chillout','Psychill','chillout'],
 ['Progressive','Prog trance','progressive'],
 ['Techno','Techno','techno'],
 ['Prog House','House','prog-house'],
 ['Electronic','Electronic','electronic'],
 ['Global Mix','World','global-192',true],
 ['Mellow Mix','Downtempo','mellow-192',true],
 ['Main Mix','Eclectic','mp3-192',true]
]
function radioURL(){
 const ch=channels[story.channel]||channels[station/2]
 return ch[3]?`https://stream.radioparadise.com/${ch[2]}`:`https://hirschmilch.de:7501/${ch[2]}.mp3`
}
function radioMenu(camp){
 openPanel('Радиостанции','<small>Выбери эфир для всей прогулки или слушай ближайшую сцену.</small>')
 function option(i,text,genre){
  const selected=!story.jam&&!synthetic&&story.channel===i
  choice(`<div>${text}<small>${genre}</small></div><span>${selected?'●':'▷'}</span>`,()=>{
   story.channel=i;story.jam=false;synthetic=false;paused=false;saveStory()
   if(enabled)tune();else start()
   if(camp)enterFire(fireId)
   else panel.close()
  }).className='row'+(selected?' selected':'')
 }
 if(camp)choice('К костру',()=>enterFire(fireId))
 option(-1,'По месту','Музыка меняется у сцен')
 channels.forEach(([name,style,,rp],i)=>option(i,name,`${rp?'Radio Paradise':'Hirschmilch'} · ${style}`))
}
$('#stations').onclick=()=>radioMenu(false)
const sites=[
 {x:248,name:'Ночной маркет',label:'Зайти в маркет',detail:'Еда и мастерская'},
 {x:728,name:'Барабанный круг',label:'Войти в круг',detail:'Джем · A S D F'},
 {x:1208,name:'Старый причал',label:'Сесть в лодку',detail:'Прогулка по озеру'}
]
let venue=-1,inside=-1,drums=null,boat=null,logs=[],treat=null
const snacks=['Морошка','Пирожки','Мёд'],caps=['Без украшений','Венок','Уши лиса','Корона']
function venueLinks(){
 sites.forEach(({name,x,detail},i)=>{
  let d=diff(x,player.x)
  choice(`<div>${name}<small>${detail}</small></div><span>${abs(d)<12?'Здесь':(d<0?'← ':'→ ')+round(abs(d)/4)+' м'}</span>`,()=>{
   panel.close();target={x:player.x+d,y:260};dancing=null;start()
  }).className='row special'
 })
}
function openVenue(i){
 target=null;dancing=null;inside=i
 panel.className='camp venue'
 ;[market,drumCircle,launch][i]()
}
function leaveVenue(){
 inside=-1;drums=boat=treat=null;logs=[]
}
function market(note=''){
 openPanel('Ночной маркет',`<b>◉ ${story.coins} · жетоны</b><small>${note||'Танцуй или играй в круге, чтобы заработать ещё.'}</small><div class="shop"></div>`)
 function buy(i){
  let food=i<3,n=i-2,owned=!food&&story.hats>>n&1,cost=[1,2,2,3,4,6][i]
  let name=food?snacks[i]:caps[n]
  let b=choice(`<strong>${name}</strong><small>${food?'В сумке: '+story.bag[i]:'На голову'}</small><span>${owned?story.hat===n?'Снять':'Надеть':'◉ '+cost}</span>`,()=>{
   if(!owned&&story.coins<cost){market('Не хватает жетонов. Загляни в барабанный круг.');return}
   if(!owned)story.coins-=cost
   if(food)story.bag[i]++
   else{story.hats|=1<<n;story.hat=story.hat===n?0:n}
   saveStory();soundNote(i);market(food?name+' в сумке. Угости кого-нибудь у костра!':caps[story.hat])
  })
  $('.shop').append(b)
 }
 for(let i=0;i<6;i++)buy(i)
}
function addWood(){
 heat=min(100,heat+28);flare=1
 logs.push(tm);if(logs.length>4)logs.shift()
 say(heat>88?'До самых звёзд!':'Вот теперь тепло!')
 if(enabled)tone(ac.currentTime+.01,260,39,.25,.31,'triangle',master)
}
function shareFood(){
 openPanel('Угостить компанию','<p>Выкладывай на общий стол. Пополнить сумку можно в ночном маркете.</p>')
 snacks.forEach((snack,k)=>{
  let b=choice(`${snack} · ${story.bag[k]}`,()=>{
   if(!story.bag[k])return
   story.bag[k]--;story.shared|=1<<((fireId-1)/2);saveStory()
   treat={k,time:tm};say(['О, лето!','Ещё тёплые!','К чаю!'][k]);chime()
   let thanks=[
    ['Мы с бабушкой такую по болотам собирали. Спасибо!','Отломлю половину и оставлю тому, кто сейчас дежурит на входе.','Ложку в чай, ложку себе. Остальное прячем от Искрика.'],
    ['Ягода за каждую верную ноту. Договорились?','Только тихо шурши пакетом, я тут сверчков записываю!','А вот и новая банка для моего оркестра.'],
    ['Смотри, какого цвета сок. Завтра так и покрасим нитки!','Бери половину, до рассвета ещё далеко.','Пахнет липой. Даже дым от костра перебивает.']
   ]
   openPanel(places[fireId][1],`<p>${thanks[(fireId-1)/2][k]}</p><b>Угостили лагерей: ${totalBits(story.shared)} / 3</b>`)
   if(story.shared===7)article.insertAdjacentHTML('beforeend','<small>Весь круг в сборе! Над каждым костром теперь светятся сердца.</small>')
   choice('К костру',()=>enterFire(fireId))
  })
  b.disabled=!story.bag[k]
 })
 choice('Назад',()=>enterFire(fireId))
}
// A short noise sample provides the slap, shell rattle and shaker attacks.
let rattle
function drumSound(i,g=1){
 if(!enabled||ac.state!=='running')return
 let t=ac.currentTime+.005
 if(i!==3)tone(t,[128,274,486][i],[54,128,252][i],[.46,.28,.16][i],g*[.6,.41,.24][i],'sine',master)
 if(!rattle){
  rattle=ac.createBuffer(1,round(ac.sampleRate*.25),ac.sampleRate)
  let data=rattle.getChannelData(0)
  for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1
 }
 let noise=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 noise.buffer=rattle;filter.type='bandpass';filter.frequency.value=[480,1500,2840,7650][i]
 gain.gain.setValueAtTime(g*[.24,.41,.6,.26][i],t)
 gain.gain.exponentialRampToValueAtTime(.0001,t+[.055,.1,.13,.23][i])
 noise.connect(filter);filter.connect(gain);gain.connect(master);noise.start(t)
}
function drumCircle(){
 drums={bpm:108,step:0,next:tm,loop:Array(16).fill(0),flash:[0,0,0,0],record:false,types:0,hits:0,last:-1}
 openPanel('Барабанный круг',`<small id="drumHint">Сыграй 8 ударов в пульс на разных инструментах · +3 жетона</small>
 <div id="beats">${'<i></i>'.repeat(16)}</div><div class="pads"></div>`)
 ;['Бас','Джембе','Слэп','Шейкер'].forEach((name,i)=>{
  let b=choice(`${name}<small>${'ASDF'[i]}</small>`,e=>{if(!e.detail)hitDrum(i)})
  b.onpointerdown=()=>hitDrum(i)
  b.style.setProperty('--note',[gold,mint,rose,'#bf9bff'][i]);$('.pads').append(b)
 })
 let record=choice('Записать петлю',()=>{drums.record=!drums.record;record.textContent=drums.record?'■ Завершить запись':'Записать петлю'})
 choice('Стереть',()=>{drums.loop.fill(0)})
 let tempo=choice('108 BPM',()=>{drums.bpm=drums.bpm===132?84:drums.bpm+24;tempo.textContent=drums.bpm+' BPM';drums.next=tm})
}
function hitDrum(i){
 if(!drums)return
 let d=drums,interval=30/d.bpm,k=d.step-round((d.next-tm)/interval),slot=(k%16+16)%16
 drumSound(i);d.flash[i]=1
 if(d.record)d.loop[slot]|=1<<i
 if(d.last===k)return
 d.last=k;d.hits++;d.types|=1<<i
 if(d.hits>=8&&totalBits(d.types)>=2){
  d.hits=0;d.types=0;story.coins+=3;saveStory()
  $('#drumHint').textContent=`+3 жетона! В кошельке ◉ ${story.coins} · ещё круг?`
 }else $('#drumHint').textContent=`Удары: ${min(8,d.hits)} / 8 · Инструменты: ${min(2,totalBits(d.types))} / 2`
}
function launch(){
 boat={x:0,v:0,found:0,t:0,points:[-48,41,-10,53,-35]}
 openPanel('Старый причал','<small id="rowing">Греби к огонькам. Собери пять отражений · +3 жетона</small>')
 choice('← Левее',()=>row(-1));choice('Правее →',()=>row(1))
}
function row(dir){boat.v=dir*55;drumSound(3,.48)}
function updateVenue(dt){
 if(boat){
  let b=boat;b.t+=dt;b.x=min(74,max(-74,b.x+b.v*dt));b.v*=Math.exp(-dt*2.1)
  if(b.found<5&&abs(b.x-b.points[b.found])<10){
   soundNote(b.found++);$('#rowing').textContent=`Огоньки · ${b.found} / 5`
   if(b.found===5){
    story.coins+=3;saveStory();chime()
    $('#rowing').textContent='Озеро проснулось! +3 жетона'
    choice('Ещё заплыв',launch)
   }
  }
 }
 if(!drums)return
 let d=drums
 d.flash=d.flash.map(v=>max(0,v-4*dt))
 if(tm<d.next)return
 let k=d.step++%16
 d.next=max(d.next+30/d.bpm,tm+.03)
 if(k%4===0)drumSound(0,.62)
 if(k%4===2)drumSound(1,.5)
 if(k%2)drumSound(3,.38)
 if(k===7||k===14)drumSound(2,.44)
 for(let i=0;i<4;i++)if(d.loop[k]>>i&1){drumSound(i,.85);d.flash[i]=1}
 $('#beats').childNodes.forEach((el,i)=>el.className=i===k?'current':d.loop[i]?'recorded':'')
}

// Shore landmarks and their close-up views share the same pixel props.
function region(){
 let moon=max(0,1-abs(diff(cam,462))/308),sun=max(0,1-abs(diff(cam,945))/318)
 c.save()
 if(moon){
  c.globalAlpha=moon
  box(0,-Y,W,205+Y,grad(-Y,204,'#00223483','#15eac033','#05576fa8'))
  for(let j=0;j<7;j++){
   let u=((j*109-cam*.24+W*5)%W),v=46+32*sin(j+tm*.46)
   for(let k=-2;k<=2;k++)line(u+k*3,v,u+k*4+sin(tm+j+k)*4,v+20+5*sin(k),'#7bfddd88')
   oval(u,v,10,5,'#67fbed88');box(u-10,v,21,1,mint);glow(u,v,27,mint,.42)
  }
 }
 if(sun){
  c.globalAlpha=sun
  box(0,-Y,W,205+Y,grad(-Y,204,'#61103f44','#ef473679','#ff941f70'))
  for(let k=0;k<26;k++){
   let x=(k*153-cam*.15+W*4)%W,y=148-(tm*4+k*41)%(148+Y)
   box(x,y,6,8,'#ff8348');box(x+1,y+2,4,5,gold);glow(x+2,y+4,15,'#ffa943',.6)
  }
 }
 c.restore()
}
function lotus(x,y,r,col){
 for(let i=-3;i<=3;i++){
  let u=x+r*sin(i*.45),v=y-r*(1.22-abs(i)*.23)
  poly(col,x,y,u-r*.24,v+r*.3,u,v,u+r*.24,v+r*.3)
  poly('#3d2774',x,y,u-r*.19,v+r*.32,u,v+3,u+r*.16,v+r*.32)
  line(x,y,u,v+6,col)
 }
 glow(x,y-r*.33,r,col,.5)
}
function lodge(x,y,r){
 for(let a of [-1,1])line(x-a*r,y,x+a*r*.19,y-r*1.93,'#b47851',2)
 poly('#bf5738',x-r,y,x,y-r*1.62,x+r,y)
 poly('#e29a5a',x-r,y,x,y-r*1.62,x,y)
 for(let j=-2;j<=2;j++){
  let u=x+r*j*.21
  poly('#6e2740',u-5,y-r*.71,u+5,y-r*.71,u,y-r*.5)
 }
 poly(ink,x-r*.29,y,x,y-r*.64,x+r*.29,y)
 glow(x,y-4,r*.6,'#ff7520',.68)
}
function altStage(x,id){
 let cool=id===1,a=cool?mint:gold,b=cool?'#27acf7':'#ff4356'
 glow(x,158,101,b,.42)
 if(cool){
  for(let s of [-1,1]){
   for(let k=0;k<6;k++){
    let u=x+s*(39+k*6),v=131+sin(k*2+tm)*13
    poly('#177197',u-5,204,u-6,v+10,u,v,u+6,v+10,u+4,204)
    line(u,v,u+5,v+10,a,2);line(u,v,u-4,198,'#57cfea')
   }
   lotus(x+s*48,186,24,rose)
  }
  lotus(x,196,60,a)
  let h=112+sin(tm*1.5)*4
  glow(x,h,52,mint,.78);oval(x,h,23,23,'#dcfff4');oval(x+7,h-6,21,21,'#224580')
  for(let k=0;k<16;k++)stars(x+cos(k*.393+tm*.2)*34,h+sin(k*.393+tm*.2)*34,mint)
 }else{
  for(let k=0;k<30;k++){
   let t=k*tau/30+tm*.12,r=51+energy*5+9*(k%2)
   poly(k%2?gold:b,x+sin(t-.09)*32,144+cos(t-.09)*32,x+sin(t)*r,144+cos(t)*r,x+sin(t+.09)*32,144+cos(t+.09)*32)
  }
  oval(x,144,36,36,gold);oval(x,144,33,33,'#cf2449')
  for(let j=-24;j<=25;j+=5){let w=Math.sqrt(800-j*j);box(x-w,144+j,w*2,3,j<4?'#ffbb35':'#4b1651')}
  glow(x,138,46,'#ff982e',.6)
  for(let s of [-1,1])for(let k=0;k<3;k++){
   let u=x+s*(44+k*13),v=116+k*17
   box(u-6,v,12,200-v,'#582039')
   for(let h=v;h<194;h+=11){line(u-5,h,u,h+5,gold);line(u,h+5,u+5,h,gold)}
   let f=sin(tm*7+k)*5
   poly('#ff6836',u-6,v,u+f,v-22+f,u+6,v);glow(u,v,19,'#ff7127',.8)
  }
 }
 for(let s of [-1,1])speaker(x+s*38,209,a)
 person(x,201,2,'dance',1)
 box(x-29,188,59,23,ink)
 for(let k=-8;k<=8;k++)box(x+k*3,208,2,-4-12*abs(sin(tm*4+k*.3)),k%2?a:b)
 for(let j=0;j<21;j++)person(x-72+(j%11)*14+rand()*5,220+floor(j/11)*14+rand()*3,j,'dance',j%2?1:-1)
 glow(x,216,105,b,.47,35)
}
function heart(x,y){
 for(let s of [-1,1])oval(x+s*2,y,2,2,rose)
 poly(rose,x-5,y,x+5,y,x,y+6);glow(x,y,9,rose,.5)
}
function platter(x,y,k){
 oval(x,y,12,3,'#9a5435');oval(x,y-1,12,2,gold)
 if(k===2){box(x-4,y-10,9,10,'#ff9c0a');box(x-3,y-12,7,2,'#e5693b');box(x-3,y-9,2,6,gold)}
 else for(let i=0;i<7;i++)oval(x+sin(i*7)*7,y-3-i%3*2,k?4:2,2,i%2?'#ffaf44':'#e56721')
}
function canopy(x,y,col,trim){
 for(let s of [-1,1])box(x+s*49,y-71,3,72,'#7c4138')
 box(x-47,y-60,96,54,'#34182d')
 for(let j=-5;j<=5;j++){
  let u=x+j*10,a=j%2?col:trim
  poly(a,x,y-101,u-6,y-61,u+6,y-61)
  box(u-5,y-63,11,8,a);oval(u,y-55,5,4,a)
  box(u,y-51,1,5,ink);box(u-1,y-48,3,4,gold);glow(u,y-47,10,'#ffb245',.76)
 }
 line(x,y-101,x,y-119,gold)
 poly(col,x,y-119,x+19,y-114+sin(tm*3)*2,x,y-109)
}
function stall(x,y,wear){
 canopy(x,y,wear?'#2fa5a6':'#d53b68',wear?'#82ead6':'#ffbe6a')
 guest(x,y-5,wear?2:5,.72,1,false)
 box(x-53,y-18,107,20,'#703647')
 for(let k=-5;k<=5;k++){
  let u=x+k*10
  box(u-4,y-16,8,14,k%2?'#a14b42':'#ce7452')
  poly(gold,u-4,y-15,u+4,y-15,u,y-6)
 }
 box(x-55,y-20,111,4,'#ffc079')
 if(wear){
  for(let a of [-1,1]){
   let u=x+a*29
   for(let k=0;k<3;k++){
    let v=y-46+k*3
    for(let i=-8;i<=8;i++)box(u+i,v+6*cos(i*.19),2,2,[mint,gold,rose][k])
   }
   oval(u,y-22,9,2,ink);oval(u,y-25,6,5,'#6a407e');box(u-6,y-24,13,2,rose)
  }
 }else for(let k=0;k<3;k++)platter(x+(k-1)*32,y-20,k)
 glow(x,y-26,71,'#ff7b22',.25)
}
function drum(x,y,r,col,hit){
 let a=y-r*1.3+hit*2
 poly('#763932',x-r,a,x+r,a,x+r*.55,y,x-r*.55,y)
 for(let k=-2;k<=2;k++)line(x+r*k*.46,a,x+r*k*.26,y,col)
 oval(x,a,r,r*.36,'#743147');oval(x,a-2,r,r*.36,'#ffce8a')
 box(x-r*.59,y,1.2*r,2,col)
 if(hit)glow(x,a,r*2,col,hit*.8)
}
function dock(x){
 for(let k=0;k<14;k++){
  let w=12+k*1.44
  box(x-w,166+k*4,w*2,4,'#3c2950');box(x-w,166+k*4,w*2,2,k%2?'#995468':'#b6746c')
 }
 for(let s of [-1,1])for(let i=0;i<3;i++){
  let u=x+s*(14+i*8),v=168+23*i
  box(u-2,v-14,5,24,'#3b1833');box(u-2,v-19,5,6,gold);glow(u,v-16,16,'#ff9e44',.8)
 }
 let y=190+sin(tm*2)*2
 poly('#b95c3a',x+23,y,x+66,y-4,x+57,y+6,x+33,y+7)
 line(x+24,y,x+65,y-4,gold)
}
function landmark(x,j){
 c.save();c.translate(round(x),220)
 if(!j){
  c.scale(.69,.69);stall(0,0,false)
 }else if(j===1){
  for(let k=-2;k<=2;k++){
   let u=k*14,v=abs(k)*6-11
   guest(u,v,k+2,.47,k<0?1:-1,true)
   drum(u,v+4,6,gold,abs(sin(tm*4+k)))
  }
  glow(0,-8,42,'#ff7822',.72)
  for(let s of [-1,1]){
   box(s*34,-73,2,74,'#632f3e');poly('#de433a',s*34,-72,s*13,-61,s*34,-49)
  }
 }else {c.translate(0,-220);dock(0)}
 c.restore()
}
function venueScene(){
 let wide=W/H>=1.2,x=round(W*(wide?.29:.5)),y=round(H*(wide?.63:.366))
 let z=min(W/(wide?460:230),H/(wide?236:404))
 c.save();c.translate(0,boat?min(Y,y-57*z-151):Y);landscape();c.restore()
 c.save();c.translate(x,y);c.scale(z,z)
 seed=231
 if(boat){
  box(-1200,-57,2400,850,grad(-57,132,'#753d96','#1b4888','#102856','#090c2d'))
  for(let k=0;k<65;k++){
   let u=k*8-260,v=-56+sin(u*.12)*1.5
   box(u,v,2,1,gold);glow(u,v,5,'#ff8444',.54)
   for(let j=0;j<4;j++)box(u+sin(tm+j+k)*2,v+2+j*2,1,1,'#ffbe8f88')
  }
  for(let i=0;i<520;i++){
   let u=rand()*540-270,v=rand()*216-57
   box(u+sin(v+tm)*4,v,rand()*14,1,pick(['#468cc599','#7075c388','#803fa588']))
   if(i%4===0)box((rand()-.5)*(35+v*.33)+sin(tm+v)*6,v,rand()*12,1,'#ffd4ba88')
  }
  for(let i=0;i<34;i++){
   let u=(rand()-.5)*218,v=rand()*108+12
   if(abs(u)<79)continue
   oval(u,v,10,3,'#24756e');lotus(u,v,8,rose)
  }
  for(let k=0;k<7;k++){
   let h=k*3+(tm*6)%3
   for(let s of [-1,1])box(boat.x+s*(h+4)-6,14+h,9+h*.15,1,'#89ccff70')
  }
  if(boat.found<5){
   let u=boat.points[boat.found]
   stars(u,-10,gold);glow(u,-10,25,'#ffb03d',.95)
  }else for(let i=0;i<80;i++)stars(rand()*240-120,95-(tm*24+rand()*180)%180,gold)
  let u=boat.x,v=round(7+2*sin(tm*2))
  hero(u,v,boat.v<0?-1:1,'sit')
  poly('#a7523a',u-30,v-7,u+30,v-7,u+18,v+7,u-18,v+7)
  line(u-30,v-7,u+30,v-7,gold,2)
  let side=boat.v<0?-1:1
  line(u-6*side,v-10,u+side*(19+sin(tm*3)*7),v+13,'#ecad74',2)
  oval(u+side*(19+sin(tm*3)*7),v+14,3,2,'#ce8244')
 }else{
  box(-1200,-38,2400,850,grad(-38,110,'#351831','#643139','#0c0b24'))
  for(let i=0;i<600;i++)box(rand()*530-265,rand()*140-37,rand()*9,1,pick(['#ffc08936','#0a0b2559']))
  if(inside===0){
   stall(-53,-4,false);stall(53,-4,true)
   for(let i=0;i<4;i++)guest([-94,-73,68,91][i],28+5*sin(i),i,.68,i<2?1:-1,false)
   hero(0,45,1,'idle')
   glow(0,23,104,'#ff741c',.24,36)
  }else{
   for(let a of [-1,1]){
    cable(a<0?-112:0,-109,a<0?0:112,-109,28,true)
    for(let j=0;j<3;j++){
     let u=a*(69+15*j),v=-73+13*j
     box(u,v,3,86,'#a4533b');poly('#ff721b',u-5,v,u+sin(tm*7+j)*4,v-16,u+6,v);glow(u,v,20,'#ff8b21',.8)
    }
   }
   oval(0,8,92,38,'#a4414c');oval(0,8,87,35,gold);oval(0,8,84,33,'#752649')
   for(let k=0;k<4;k++){
    let u=(k-1.5)*39,v=abs(k-1.5)*14-24,hit=drums.flash[k],col=[gold,mint,rose,'#bf9bff'][k]
    guest(u,v-hit*5,k,.89,k<2?1:-1,true);drum(u,v+9,12,col,hit)
   }
   c.save();c.translate(0,15);c.scale(.6,.6);blaze(.79+max(...drums.flash)*.5);c.restore()
   hero(0,49,1,'sit')
   for(let a of [-1,1]){
    guest(a*52,33,a<0?4:5,.8,-a,true)
    drum(a*43,38,11,gold,abs(sin(tm*drums.bpm/60*PI)))
   }
  }
 }
 c.restore()
}
