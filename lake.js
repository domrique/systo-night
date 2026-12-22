// World-space destinations are shared by the map, scenery and touch controls.
let stops=[]
function buildSigns(){
 for(let i=0;i<3;i++){
  let j=i*2
  stops.push(
   {x:pos(j),spark:j,name:places[j][0],detail:'Сцена · '+places[j][1],kind:'stage',r:84,y:76},
   {...trail[i],name:trail[i].name.split(' ·')[0],info:()=>questInfo(i),kind:'guest',r:27,y:175},
   {x:pos(j+1),spark:j+1,name:places[j+1][0],detail:places[j+1][1]+' · '+['Чай на огне','Лесное эхо','Звёздная нить'][i],kind:'fire',r:54,y:128},
   {...sites[i],kind:'site',r:34,y:105}
  )
 }
 for(let p of stops){
  let el=document.createElement('button')
  el.textContent=p.name;el.className=p.kind
  el.onclick=()=>walkTo(p)
  $('#waymarks').append(el);p.el=el
 }
}
function walkTo(p){
 if(panel.open)panel.close()
 start();dancing=null;keys.clear()
 target={x:player.x+diff(p.x,player.x),y:259,place:p}
}
function chart(){
 const root=$('#chart')
 // Equal angular spacing gives each destination a large touch target.
 let points=[[20,20],[40,12],[61,12],[81,20],[88,40],[88,62],[80,81],[60,89],[40,89],[20,81],[12,62],[12,40]]
 let offset=(player.x-pos(0)+1440)%1440
 let stopsX=stops.map(p=>p.x-pos(0)).concat(1440)
 let j=stopsX.findIndex(d=>d>offset)-1
 let f=(offset-stopsX[j])/(stopsX[j+1]-stopsX[j])
 let [x,y]=points[j].map((v,i)=>v*(1-f)+points[(j+1)%12][i]*f)
 root.innerHTML=`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
  <path d="M80 98Q84 47 145 48T219 39Q255 31 269 54T313 81Q345 115 302 133T220 152Q174 173 157 152T113 145Q60 138 80 98Z" fill="#214068" stroke="#38618a"/>
  <path d="M132 94q7-4 14 0t14 0m72 27q7-4 14 0t14 0m-69-53q7-4 14 0t14 0" stroke="#5783a7"/>
  <polygon points="${points.map(([x,y])=>`${x*4},${y*2}`).join(' ')}" stroke="#988dba" stroke-dasharray="3 4"/>
 </svg><span>ОЗЕРО</span><i style="left:${x}%;top:${y}%"></i>`
 stops.forEach((p,i)=>{
  let b=document.createElement('button')
  b.className=p.kind;b.style.left=points[i][0]+'%';b.style.top=points[i][1]+'%'
  b.textContent=['Глаз','Искрик','Лисья','Маркет','Луна','Глюк','Мох','Барабаны','Солярис','Лёва','Кедры','Причал'][i]
  b.title=p.name;b.onclick=()=>walkTo(p);root.append(b)
 })
}
function signs(){
 if(!stops.length)buildSigns()
 if(panel.open)return
 let scale=innerWidth/W
 for(let p of stops){
  let d=diff(p.x,cam),x=round(innerWidth/2+d*scale)
  let margin=innerWidth<620?62:80
  let visible=x>margin&&x<innerWidth-margin&&!dancing
  if(p.el.hidden===visible)p.el.hidden=!visible
  if(!visible)continue
  p.el.style.left=x+'px'
  p.el.style.top=max(82,round((p.y+Y)*innerHeight/H))+'px'
  p.el.classList.toggle('active',abs(diff(p.x,player.x))<p.r)
 }
 let route=$('#route'),p=target?.place
 route.hidden=!p
 if(p)route.textContent=`${target.x<player.x?'←':'→'}  ${p.name}  ·  ${Math.ceil(abs(target.x-player.x)/4)} м`
 if(p)action.hidden=true
}
function launch(){
 panel.className='camp lake'
 boat={x:.5,y:.82,dir:1,goal:null,found:0,moving:false,rings:[],last:0,
  lights:[[.06,.58],[.29,.18],[.51,.46],[.76,.85],[.94,.22]].map(([x,y])=>({x,y}))}
 openPanel('Старый причал',`<div id="sail" aria-label="Озеро"></div>
  <div id="lakeHead"><strong>Старый причал</strong><b id="catch">✦ 0 / 5</b></div>
  <div id="oars"><button aria-label="Грести влево">←</button><span id="how">Нажми на огонёк, чтобы подплыть<br><small>Собери все пять · +3 жетона</small></span><button aria-label="Грести вправо">→</button></div>`)
 let surface=$('#sail')
 function steer(e){
  let {left,top,w,h}=lakeBounds()
  let x=(e.clientX/innerWidth*W-left)/w,y=(e.clientY/innerHeight*H-top)/h
  let light=boat.lights.find(l=>!l.t&&hypot((x-l.x)*w,(y-l.y)*h)<19)
  if(light){x=light.x;y=light.y}
  boat.goal={x:clamp(x),y:clamp(y)}
 }
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);steer(e)}
 surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId))steer(e)}
 document.querySelectorAll('#oars button').forEach((b,i)=>{
  let dir=i?1:-1
  let pressedAt=0
  b.onpointerdown=e=>{
   pressedAt=performance.now();b.setPointerCapture(e.pointerId);boat.held=dir;boat.goal=null
  }
  b.onlostpointercapture=()=>{if(boat)boat.held=0}
  b.onclick=e=>{
   if(!boat||e.detail&&performance.now()-pressedAt>240)return
   let next=boat.lights.filter(l=>!l.t&&(l.x-boat.x)*dir>0).sort((l,r)=>dir*(l.x-r.x))[0]
   boat.goal=next?{x:next.x,y:next.y}:{x:dir>0?1:0,y:boat.y}
  }
 })
}
const clamp=v=>min(1,max(0,v))
function lakeBounds(){
 let left=min(29,W*.105),top=round(H*.37)
 return {left,top,w:W-2*left,h:max(65,H-top-max(58,94*H/innerHeight))}
}
function navigateLake(dt){
 let b=boat,{w,h}=lakeBounds()
 let dx=(b.held||0)+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 let dy=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
 let step=dt*max(105,w*.43)
 if(dx||dy){
  b.goal=null
  let speed=step/hypot(dx,dy)
  dx*=speed;dy*=speed
 }else if(b.goal){
  dx=(b.goal.x-b.x)*w;dy=(b.goal.y-b.y)*h
  let distance=hypot(dx,dy)
  if(distance<=step)b.goal=null
  else{dx*=step/distance;dy*=step/distance}
 }
 let x=clamp(b.x+dx/w),y=clamp(b.y+dy/h)
 b.moving=x!==b.x||y!==b.y
 if(abs(dx)>.01)b.dir=Math.sign(dx)
 b.x=x;b.y=y
 if(b.moving&&tm-b.last>.23){
  b.rings.push({x,y,t:tm});b.last=tm
  if(b.rings.length%3===1)drumSound(3,.18)
 }
 b.rings=b.rings.filter(r=>tm-r.t<1.4)
 for(let light of b.lights){
  if(light.t||hypot((x-light.x)*w,(y-light.y)*h)>14)continue
  light.t=tm;soundNote(b.found++);$('#catch').textContent=`✦ ${b.found} / 5`
  if(b.found===5){
   story.coins+=3;saveStory();chime()
   $('#how').innerHTML='Все огоньки собраны · +3 жетона<button id="again">Ещё заплыв</button>'
   $('#again').onclick=launch
  }
 }
}
function paintLake(){
 let b=boat,{left,top,w,h}=lakeBounds(),shore=top-26
 c.save();c.translate(0,shore-151);landscape(true);c.restore()
 box(0,shore,W,H-shore,grad(shore,H,'#9258a4','#364d93','#163667','#071632','#050921'))
 seed=48
 for(let i=0;i<W*2.7;i++){
  let x=rand()*W,y=shore+rand()*(H-shore)
  box(x+sin(y+tm)*3,y,rand()*14,1,pick(['#89caff3b','#5e54c449','#070d302f']))
 }
 for(let i=0;i<230;i++){
  let v=rand()**1.65
  box(W*.58+sin(tm+v*95)*7+(rand()-.5)*(13+v*108),shore+v*H*.44,rand()*10,1,pick(['#ffc5a6ac','#ffd9c355','#ffeda556']))
 }
 for(let i=0;i<64;i++){
  let x=rand()*W
  box(x,shore-2,1,2,gold);glow(x,shore,5,'#ff9330',.58)
  box(x+sin(tm+i),shore+rand()*8,1,3,'#ffbf8577')
 }
 for(let s of [-1,1])for(let i=0;i<21;i++){
  let x=(s===1?W:0)-s*rand()*min(53,W*.14),y=H-rand()*60
  oval(x,y,9,3,'#104253');if(i%4===0)lotus(x,y,7,rose)
 }
 for(let r of b.rings){
  let a=tm-r.t;c.globalAlpha=.48*(1-a/1.4)
  for(let j=0;j<22;j++)box(left+r.x*w+(8+a*15)*cos(j*.29),top+r.y*h+4+(4+a*8)*sin(j*.29),3,1,mint)
 }
 c.globalAlpha=1
 for(let [i,l] of b.lights.entries()){
  let x=left+l.x*w,y=top+l.y*h
  if(l.t){
   let d=tm-l.t
   if(d<1)for(let j=0;j<12;j++)stars(x+cos(j*2.4)*d*31,y+sin(j*2.4)*d*31-d*25,gold)
   continue
  }
  glow(x,y-4,22+sin(tm*3+i)*3,'#ff9b35',.86)
  let f=y-4+sin(tm*3+i)*2
  for(let j=-6;j<=6;j++){let r=round(5*(1-abs(j)/6)**2);box(x-r,f+j,r*2+1,1,'#fff8ad')}
  for(let k=0;k<4;k++)box(x+sin(k+tm)*3-3,y+5+k*3,6,1,'#ffda8a99')
 }
 if(b.goal){
  let x=left+b.goal.x*w,y=top+b.goal.y*h
  for(let i=0;i<18;i++)box(x+12*cos(i*.35),y+6*sin(i*.35),2,1,mint)
 }
 let u=round(left+b.x*w),v=round(top+b.y*h+sin(tm*2)*1.5)
 c.save();c.translate(u,v);c.scale(b.dir*min(1,left/29),min(1,left/29))
 oval(0,6,25,4,'#15153899')
 hero(0,0,1,'sit')
 poly('#673047',-26,-6,29,-8,18,6,-17,6)
 line(-24,-3,25,-5,'#ca663e',3);line(-26,-6,28,-8,'#ffcc79',2)
 box(18,-16,2,9,ink);box(17,-18,4,6,gold);glow(19,-15,17,'#ff8929',.79)
 let o=11+sin(tm*(b.moving?9:2))*9
 line(-5,-11,o,12,'#ffc07e',2);oval(o,12,3,2,'#d58054')
 c.restore()
}
