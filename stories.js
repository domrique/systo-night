// The journal is separate from the original six sparks, so returning players keep their progress.
const trail=[
 {x:46,title:'Позвать лиса',name:'Лис Искрик'},
 {x:526,title:'Поговорить с Глюком',name:'Глюк · фотограф'},
 {x:1006,title:'Зайти к Лёве',name:'Лёва · битмейкер'}
]
const story={fox:false,bells:0,friend:false,camera:false,photos:{},album:false,gifts:0,pattern:[17,68,170,0,0,0],jam:false,coins:8,bag:[1,0,0],shared:0,hats:0,hat:0,channel:-1}
try{Object.assign(story,JSON.parse(localStorage.getItem('systo-journal')))}catch{}
function saveStory(){
 try{localStorage.setItem('systo-journal',JSON.stringify(story))}
 catch{message('Не хватило места для сохранения альбома')}
}
const giftNames=['Чайник','Калимба','Колокольцы']
const totalBits=n=>n.toString(2).split('1').length-1
let visitor=-1,fireId=-1,heat=50,brew=null,echo=null,weave=null,studio=null,flare=0,fireText='',fireUntil=0
let dream=null
function leaveStory(){
 leaveVenue()
 if(studio){saveStory();tune()}
 fireId=-1;brew=echo=weave=studio=dream=null
 panel.className='';fireText='';flare=0
}
function soundNote(n,delay=0){
 if(!enabled)return
 let t=ac.currentTime+.015+delay,hz=[294,370,440,554,659,880][n]
 tone(t,hz,hz,1.15,.28,'sine',master)
 tone(t,hz*2.01,hz*2,.29,.08,'triangle',master)
 tone(t+.22,hz/2,hz/2,1,.07,'sine',master)
}
function questInfo(i){
 return [
  story.friend?(story.stay?'Ждёт на тропе':'Идёт за тобой'):story.fox?story.bells===7?'Верни бубенцы лису':`Бубенцы · ${totalBits(story.bells)}/3`:'Найти бубенцы',
  story.album?'Посмотреть альбом':story.camera?`Снимки сцен · ${Object.keys(story.photos).length}/3`:'Фотограф · взять камеру',
  `Собрать трек · ${totalBits(story.gifts)}/3`
 ][i]
}
function journal(){
 if(story.gifts===7)choice('✦ Четвёртая сцена · Под водой',underwater)
 if(story.fox&&story.bells!==7)choice('Искать бубенцы на тропе',()=>{
  let d=[0,1,2].filter(j=>!(story.bells>>j&1)).map(j=>diff(248+480*j,player.x)).sort((a,b)=>abs(a)-abs(b))[0]
  panel.close();target={x:player.x+d,y:255};dancing=null;start()
 })
}
function meet(i){
 target=null;dancing=null
 let name=trail[i].name
 if(i===0){
  if(story.friend){
   openPanel(name,'<p>Искрик устраивается на твоих ботинках. Гулять дальше или оставить его греться у гирлянды?</p>')
   choice(story.stay?'Пойдём со мной':'Подожди здесь',()=>{story.stay=!story.stay;saveStory();panel.close()})
  }else if(story.bells===7){
   openPanel(name,'<p>На ошейнике снова три бубенца. Лис крутится на месте, чихает и пристраивается рядом.</p>')
   choice('Пойдём искать приключения',()=>{story.friend=true;saveStory();panel.close();chime()})
  }else{
   openPanel(name,`<p>${story.fox?'Искрик навострил уши. На тропе ещё слышен звон.':'Из-под палатки выползает рыжий нос. Лис кладёт тебе на колени ошейник. На нём три пустых петельки.'}</p>
   <b>Найди три бубенца · ${totalBits(story.bells)}/3</b><p>Ищи золотые огоньки у маркета, барабанного круга и причала.</p>`)
   choice('Пойти на звон',()=>{story.fox=true;saveStory();panel.close();soundNote(3)})
  }
 }else if(i===1){
  let n=Object.keys(story.photos).length
  openPanel(name,`<p>${n===3?'Вон на этой даже бас видно! Забирай отпечатки. Теперь над сценами будет метеорный дождь.':story.camera?'Подойди к каждой сцене и нажми на фотоаппарат. Поймай момент, когда лучи расходятся веером.':'Я Глюк. Отснял целую плёнку с крышкой на объективе. А к утру нужны три кадра для афиши. Одолжить тебе мой фотик?'}</p>`)
  if(n===3&&!story.album){story.album=true;saveStory();chime()}
  if(story.camera){
   article.insertAdjacentHTML('beforeend',`<div class="film">${[0,2,4].map(j=>`<div>${story.photos[j]?`<a href="${story.photos[j]}" download="systo-${j}.jpg"><img src="${story.photos[j]}" alt="Скачать фото"></a>`:'◇'}<small>${places[j][0]}</small></div>`).join('')}</div>`)
   if(n)article.insertAdjacentHTML('beforeend','<small>Нажми на кадр, чтобы сохранить его.</small>')
  }
  choice(story.camera?'Вернуться на тропу':'Взять камеру',()=>{story.camera=true;saveStory();panel.close();if(n<3)message('У сцены нажми на фотоаппарат или P')})
 }else{
  openPanel(name,`<p>Все тащат сюда синтезаторы. А я записываю, как стучат кружки и звенят браслеты. Сыграем вместе?</p><b>Звуки из лагерей · ${totalBits(story.gifts)}/3</b><p>${giftNames.map((g,j)=>(story.gifts>>j&1?'✦ ':'◇ ')+g).join('　')}</p>`)
  choice('Собрать трек',openStudio)
  choice('Где взять звуки?',showMap)
 }
}
function snapshot(){
 if(near<0||near%2||!story.camera||dancing)return
 let img=document.createElement('canvas');img.width=canvas.width;img.height=canvas.height
 img.getContext('2d').drawImage(canvas,0,0)
 story.photos[near]=img.toDataURL('image/jpeg',.87);saveStory()
 canvas.animate([{filter:'brightness(4)'},{filter:'none'}],{duration:360})
 let n=Object.keys(story.photos).length
 message(n===3?'Три кадра! Покажи их Глюку':`Снимок · ${places[near][0]} · ${n}/3`);soundNote(4)
}
function openStudio(){
 studio={column:0,next:0,bpm:story.bpm||114}
 openPanel('Полевой микс','<p>Нажми на клетку, чтобы добавить звук. Нажми ещё раз, чтобы убрать. Жёлтая рамка показывает, что играет сейчас.</p><div class="grid"></div><small>◇ Эти звуки дают за игры у костров.</small><label id="tempo">114 BPM</label><input aria-label="Темп" type="range" min="80" max="160" value="114">')
 let grid=$('.grid')
 ;['Бочка','Хлопок','Хэт',...giftNames].forEach((name,row)=>{
  let locked=row>2&&!(story.gifts>>(row-3)&1)
  grid.insertAdjacentHTML('beforeend',`<small>${locked?'◇ ':''}${name}</small>`)
  for(let k=0;k<8;k++){
   let b=document.createElement('button');b.disabled=locked;b.dataset.k=k
   b.setAttribute('aria-label',name+' '+(k+1))
   function paint(){b.setAttribute('aria-pressed',!!(story.pattern[row]>>k&1))}
   b.onclick=()=>{story.pattern[row]^=1<<k;paint()};paint();grid.append(b)
  }
 })
 $('input').oninput=e=>{$('#tempo').textContent=e.target.value+' BPM';studio.bpm=+e.target.value}
 $('input').value=studio.bpm;$('#tempo').textContent=studio.bpm+' BPM'
 choice('Сыграть на поляне',()=>{
  if(!story.jam&&story.pattern.every(v=>!v)){ $('#tempo').textContent='Добавь хотя бы один удар';return }
  story.jam=!story.jam;saveStory();panel.close()
  message(story.jam?'Микс звучит на тропе · выключить у Лёвы':'Снова слышно радио')
 }).textContent=story.jam?'Выключить микс на тропе':'Сыграть на тропе'
 choice('Очистить сетку',()=>{story.jam=false;story.pattern.fill(0);openStudio()})
}
let jamNext=0,jamCol=0
function playBeat(k){
 if(!enabled)return
 let t=ac.currentTime+.01
 story.pattern.forEach((bits,r)=>{
  if(!(bits>>k&1))return
  if(r===0)tone(t,155,41,.34,.5,'sine',master)
  if(r===1)for(let f of [168,225,347])tone(t,f,f/2,.12,.08,'triangle',master)
  if(r===2)tone(t,8520,3470,.056,.023,'square',master)
  if(r===3)tone(t,990,750,.15,.09,'triangle',master)
  if(r===4)soundNote([0,1,2,4,2,1,0,3][k])
  if(r===5)for(let f of [1568,2093,2710])tone(t,f,f,.32,.044,'sine',master)
 })
}
function updateStory(dt){
 if(dream){
  dream.pulse=max(0,dream.pulse-dt*3)
  if(tm>=dream.next){
   let k=dream.index++%16
   dream.next=tm+15/124
   if(k%4===0)dream.pulse=1
   if(enabled){
    let t=ac.currentTime+.01
    if(k%4===0)tone(t,186,42,.32,.52,'sine',master)
    else tone(t,79,55,.16,.21,'triangle',master)
    if(k%2)tone(t,7930,3812,.04,.026,'square',master)
    if(k%4===2)soundNote([0,1,2,1,3,2,4,5][(k>>2)+dream.theme])
    if(!k)for(let hz of [147,220,370])tone(t,hz,hz,4,.12,'sine',master)
   }
  }
  return
 }
 if(!panel.open&&story.fox){
  for(let i=0;i<3;i++)if(!(story.bells>>i&1)&&abs(diff(player.x,248+i*480))<14){
   story.bells|=1<<i;saveStory();soundNote(i+2);soundNote(i+3,.13)
   message(story.bells===7?'Все три! Вернись к Искрику':'Бубенец найден · '+totalBits(story.bells)+'/3')
  }
 }
 if(studio&&tm>=studio.next){
  let k=studio.column
  for(let el of document.querySelectorAll('.grid button'))el.classList.toggle('now',+el.dataset.k===k)
  playBeat(k);studio.next=tm+30/studio.bpm;studio.column=(k+1)%8
  story.bpm=studio.bpm
 }else if(!panel.open&&story.jam&&tm>=jamNext){
  playBeat(jamCol);jamNext=tm+30/(story.bpm||114);jamCol=(jamCol+1)%8
 }
 if(fireId<0)return
 if(!brew)heat=max(18,heat-dt*1.7)
 flare=max(0,flare-dt*1.5)
 if(brew){
  heat=max(18,heat-dt*6)
  if(heat>=43&&heat<=73)brew.good+=dt
  $('#heat i').style.left=heat+'%'
  $('#brew i').style.width=min(100,brew.good*20)+'%'
  let state=heat<43?'cold':heat>73?'hot':'ok'
  if(state!==brew.state){
   brew.state=state
   $('#temp').textContent=state==='cold'?'Холодно. Нажми «Добавить дров»':state==='hot'?'Кипит! Нажми «Остудить»':'Жар в норме. Пока просто жди'
   $('#warm').classList.toggle('suggest',state==='cold')
   $('#cool').classList.toggle('suggest',state==='hot')
  }
  $('#seconds').textContent=`Чай заваривается · ${floor(brew.good)} из 5 с`
  if(brew.good>=5){brew=null;flavour()}
 }
 if(echo&&echo.listening&&tm>=echo.next){
  if(echo.index===echo.notes.length){
    echo.listening=false;echo.index=0;$('#listen').textContent='Твой ход. Повтори по порядку'
    for(let b of $('.pads').children)b.disabled=false
    showNotes()
  }else{
   ring(echo.notes[echo.index++]);showNotes();echo.next=tm+.74
  }
 }
}
function say(text){fireText=text;fireUntil=tm+2.6;flare=1}
function enterFire(i){
 if(fireId!==i)heat=43
 fireId=i;panel.className='camp'
 let j=(i-1)/2
 let line=[
  'Из-за баса не слышно, когда свистит чайник. Я уже спалила один. Подежуришь у огня?',
  'Я играю, а озеро подыгрывает. Побудешь моим эхом? Начнём с трёх нот.',
  'Смотри, у меня на пяльцах кусочек неба. Помоги соединить звёзды одной нитью, и я сделаю тебе браслет.'
 ][j]
 openPanel(places[i][1]+' · '+places[i][0],`<p>${story.gifts>>j&1?['С твоего чая теперь начинается каждая смена. Ещё по кружке?','Вернулся! В этот раз сыграю что-нибудь другое.','Твой узор уже носят на танцполе. Попробуем ещё один?'][j]:line}</p>`)
 choice(['Заварить чай','Сыграть вдвоём','Сплести созвездие'][j],[tea,echoGame,loom][j])
 choice('Подкинуть дров',addWood)
 choice('Угостить',shareFood)
 choice('Поговорить',()=>talk(j))
 choice('Радио',()=>radioMenu(true))
 if(story.gifts===7)choice('✦ Под воду',underwater)
}
function talk(j){
 let lines=[
  ['Вчера кто-то оставил у нас резиновый сапог с веткой мяты. Утром вырос второй. Как думаешь, чьи?','Лиса','Диджея','Четыре лапы, два сапога. Вот почему он так смешно ходил!','Точно. На подошве написано «левый канал».'],
  ['Я ехал сюда играть техно. В электричке сел на свой ноутбук. Угадай, из чего теперь делаю музыку?','Из спиц','Из воды','Почти! Зубцы старой расчёски и пустая консервная банка.','Точно. Записал, как с вёсел падают капли. Замедлил в восемь раз. Получился бас.'],
  ['Я каждую осень оставляю здесь красную нитку. А весной нахожу на этом месте…','Гнездо?','Браслет?','Да! Зарянка вплетает её в крышу. С тех пор беру только лён.','Однажды так и было. Теперь мы с той девушкой вместе ставим этот лагерь.']
 ][j]
 openPanel(places[fireId][1],`<p>${lines[0]}</p>`)
 for(let k=0;k<2;k++)choice(lines[1+k],()=>{
  say('Ха-ха!');openPanel(places[fireId][1],`<p>${lines[3+k]}</p>`)
  choice('К костру',()=>enterFire(fireId))
 })
}
function finishFire(text){
 let j=(fireId-1)/2
 story.gifts|=1<<j;saveStory();award(fireId);say('Спасибо!')
 let secret=story.gifts===7
 openPanel('✦ '+giftNames[j],`<p>${text}</p><b>Звуки у Лёвы · ${totalBits(story.gifts)}/3</b><p>${secret?'В озере отражаются четыре сцены. Все встают и идут по лунной дорожке. Ты с нами?':'«Говорят, у озера есть четвёртая сцена. Собери звуки всех трёх костров и посмотри в воду».'}</p>`)
 if(secret)choice('✦ Шагнуть в отражение',underwater)
 choice('Остаться',()=>enterFire(fireId))
 choice('Вернуться на тропу',()=>panel.close())
}
function tea(){
 openPanel('Чай на костре','<p>Белая черта показывает жар. Держи её в зелёной зоне 5 секунд. Время складывается.</p><div id="heat"><i></i></div><b id="temp"></b><small id="seconds"></small><div id="brew"><i></i></div>')
 heat=24;brew={good:0}
 choice('Добавить дров',()=>{heat=min(100,heat+28);flare=1;soundNote(0)}).id='warm'
 choice('Остудить',()=>{heat=max(18,heat-25);soundNote(2)}).id='cool'
}
function flavour(){
 openPanel('Чай готов','<p>Мира протягивает три мешочка. Чем будет пахнуть эта ночь?</p>')
 ;['Мята','Облепиха','Черника'].forEach((name,j)=>choice(name,()=>{
  story.tea=j
  finishFire(['От первого глотка прямо из кружек вылетают зелёные светлячки. Забирай их на прогулку.','Тёплый свет разливается по поляне. Золотые искры увяжутся за тобой до утра.','Язык теперь фиолетовый. И искры вокруг тебя тоже!'][j])
 }))
}
function echoGame(){
 echo={notes:[],index:0,help:false}
 openPanel('Эхо озера','<p>Запомни, какие клавиши загорятся. Затем нажми их в том же порядке.</p><b id="listen"></b><div id="notes"></div><div class="pads"></div>')
 for(let i=0;i<4;i++){
  let b=choice(`${i+1}<small>${['Ре','Фа♯','Ля','До♯'][i]}</small>`,()=>answerNote(i));b.style.setProperty('--note',[mint,gold,rose,'#a89aff'][i]);$('.pads').append(b)
 }
 choice('Повторить',()=>replayEcho())
 choice('Подсказка',()=>{echo.help=true;showNotes()})
 for(let i=0;i<3;i++)newNote()
 replayEcho('Смотри на клавиши')
}
function showNotes(){
 $('#notes').innerHTML=echo.notes.map((n,i)=>{
  let shown=i<echo.index||echo.help||(!echo.listening&&echo.notes.length===3)
  let color=[mint,gold,rose,'#a89aff'][n]
  return `<span style="color:${shown?color:'#8887a4'}">${!echo.listening&&i<echo.index?'✓':shown?n+1:'·'}</span>`
 }).join('')
}
function underwater(){
 start();dancing=null;fireId=-1;panel.className='camp underwater'
 dream={index:0,next:0,pulse:1,theme:0,notes:[]}
 openPanel('Под водой · 124 BPM','<small>Нажми на имя, чтобы изменить мелодию и свет.</small><div class="pads"></div>')
 for(let j=0;j<4;j++){
  let b=choice(['Мира','Ян','Ася','Ты'][j],()=>{
   dream.theme=j;dream.pulse=1;dream.notes.push({j,t:tm})
   soundNote(j);soundNote(j+1,.12);soundNote(j+2,.24)
  })
  b.style.setProperty('--note',[mint,gold,rose,'#af95ff'][j]);$('.pads').append(b)
 }
}
function newNote(){
 let n=floor(Math.random()*4)
 if(echo.notes.at(-1)===n)n=(n+1)%4
 echo.notes.push(n)
}
function replayEcho(title='Играет Ян'){
 echo.index=0;echo.next=tm+.7;echo.listening=true
 for(let b of $('.pads').children)b.disabled=true
 $('#listen').textContent=title+' · '+(echo.notes.length-2)+' / 3'
 showNotes()
}
function ring(i){
 soundNote(i);flare=.7
 let b=$('.pads').children[i]
 b.animate([{background:b.style.getPropertyValue('--note'),color:ink,transform:'translateY(-5px)'},{background:'#14172f',color:'white'}],{duration:520})
}
function answerNote(i){
 if(echo.listening)return
 ring(i)
 if(i!==echo.notes[echo.index]){say('Ещё разок');replayEcho('Не та нота. Ещё раз');return}
 echo.index++;showNotes()
 if(echo.index===echo.notes.length){
  if(echo.index===5){echo=null;finishFire('Ян отдаёт тебе карманную калимбу. С другого берега доносится ещё одно, совсем тихое «динь».')}
  else {newNote();say('Звучит!');replayEcho('Верно! Играет Ян')}
 }
}
const knots=[[16,78],[50,8],[84,78],[16,30],[84,30],[50,92]]
const patterns=['0112233440','01122334400552','0112233440055220']
function loom(){
 let edges=patterns[story.weaves||0].match(/../g)
 weave={edges,path:[]}
 openPanel('Звёздная нить','<p>Соедини звёзды по серым линиям. Каждую линию можно пройти только один раз.</p><div id="loom"></div><small id="hint"></small>')
 choice('Шаг назад',()=>{weave.path.pop();thread()})
 choice('Подсказка',()=>thread(true))
 thread()
}
function thread(help=false){
 let {edges,path}=weave,last=path.at(-1),used=path.slice(1).map((k,i)=>''+path[i]+k)
 let done=e=>used.includes(e)||used.includes(e[1]+e[0])
 let remaining=edges.filter(e=>!done(e))
 function canFinish(from,lines){
  if(!lines.length)return true
  return lines.some(e=>e.includes(from)&&canFinish(+e.replace(from,''),lines.filter(v=>v!==e)))
 }
 let options=last===undefined?[0]:remaining.filter(e=>e.includes(last)).map(e=>+e.replace(last,''))
 let tip=options.find(k=>canFinish(k,last===undefined?remaining:remaining.filter(e=>!(e.includes(last)&&e.includes(k)))))
 let svg=edges.map(e=>{
  let [x,y]=knots[e[0]],[u,v]=knots[e[1]]
  return `<line x1="${x}%" y1="${y}%" x2="${u}%" y2="${v}%" stroke="${done(e)?gold:'#777599'}" stroke-width="${done(e)?3:2}"/>`
 }).join('')
 $('#loom').innerHTML=`<svg>${svg}</svg>`
 knots.forEach(([x,y],i)=>{
  if(!edges.some(e=>e.includes(i)))return
  let b=choice('✦',()=>{
   if(last!==undefined&&!edges.some(e=>!done(e)&&e.includes(last)&&e.includes(i)&&i!==last)){
    $('#hint').textContent='Нужна свободная линия. Попробуй шаг назад.';return
   }
   path.push(i);soundNote(i);flare=.6
   if(path.length===edges.length+1){
    story.weaves=((story.weaves||0)+1)%3;weave=null
    finishFire('Ася завязывает на твоём запястье звёздный узел. Крошечные колокольцы звенят при каждом движении.')
   }else thread()
  })
  b.style.cssText=`left:${x}%;top:${y}%;color:${i===last?ink:gold};background:${i===last?gold:ink}`
  b.setAttribute('aria-label','Звезда '+(i+1))
  if((help||!path.length)&&i===tip)b.classList.add('nextStar')
  else if(options.includes(i)&&path.length)b.classList.add('possible')
  $('#loom').append(b)
 })
 $('#hint').textContent=`${used.length}/${edges.length} · `+(tip===undefined?'Тупик. Нажми «Шаг назад»':!path.length?'Начни с зелёной звезды':help?'Нажми на зелёную звезду':'Выбери звезду в белой рамке')
}
