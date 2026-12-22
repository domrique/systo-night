const $=s=>document.querySelector(s),canvas=$('#world'),ctx=canvas.getContext('2d',{alpha:false})
const {sin,cos,PI,abs,floor,round,min,max,hypot}=Math, tau=PI*2
let c=ctx,W,H,Y,seed=1,sky,bank,front,tm=0,cam=0,energy=0
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const pick=a=>a[floor(rand()*a.length)]
const ink='#0b0923',mint='#62ffd9',gold='#ffdf80',rose='#ff60cf'
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,u,v,col,w=1){
 let n=max(1,abs(u-x),abs(v-y))
 for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)
}
function oval(x,y,r,h,col){
 for(let i=-floor(h);i<=h;i++){let a=round(r*Math.sqrt(1-i*i/h/h));box(x-a,y+i,2*a+1,1,col)}
}
function poly(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));c.fill()}
function grad(y,end,...cols){let g=c.createLinearGradient(0,y,0,end);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
function glow(x,y,r,col,a=.45,h=r){
 c.save();c.translate(x,y);c.scale(1,h/r);let g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha*=a;c.globalCompositeOperation='lighter'
 box(-r,-r,2*r,2*r,g);c.restore()
}
function layer(w,h,paint){
 let b=document.createElement('canvas');b.width=w;b.height=h;c=b.getContext('2d');paint();c=ctx;return b
}
function pine(x,y,h,col,lit){
 let w=max(1,h*.022)
 box(x-w/2,y-h,w,h,col)
 for(let j=0;j<18;j++){
  let t=j/18,d=h*(.03+t*.78),r=(.018+.145*t)*h*(.6+rand()*.6)
  for(let s of [-1,1]){
   let xx=x+r*s,yy=y-h+d
   poly(col,x,yy-r*.86,xx,yy+r*.22,x,yy+r*.1)
   for(let k=0;k<r*.9;k++){
    let f=rand(),a=x+f*r*s,b=yy-r*.56+f*r*.8
    line(a,b,a+s*r*.15,b+r*(rand()*.45-.11),col,max(1,h/120))
    if(lit&&rand()<.36)line(a,b-1,a+s*r*.12,b+r*.1,lit)
   }
  }
 }
}
function stars(x,y,col){box(x-2,y,5,1,col);box(x,y-2,1,5,col);box(x,y,1,1,'white')}
function resize(){
 let aspect=innerWidth/innerHeight
 H=round(max(285,min(500,aspect<1?380/aspect**.62:min(380,550/aspect))))
 W=round(H*aspect);Y=round((H-320)*.48)
 canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false
 seed=242
 sky=layer(W,155+Y,()=>{
  c.translate(0,Y)
  box(0,-Y,W,155+Y,grad(-Y,151,'#080b2a','#182057','#453c98','#ae64bd','#ff99a0'))
  for(let i=0;i<W*1.3;i++){
   let x=rand()*W,y=rand()*(129+Y)-Y
   if(rand()<.033)stars(x,y,'#a5caff')
   else box(x,y,1,1,pick(['#99a6f8','#fffdf2','#9893ce','#8870be']))
  }
  for(let i=0;i<W;i++){
   let x=rand()*W,y=121+sin(x*.028)*5+rand()*19
   box(x,y,rand()*32,1+rand()*2,pick(['#ffb1aa60','#ff93b570','#9d4ca340']))
  }
  for(let j=0;j<3;j++)for(let x=0;x<W;x++){
   let y=119+j*12+sin(x*.026+j)*6+sin(x*.056)*3+rand()*2
   let col=['#835597','#553986','#262562'][j]
   box(x,y,1,155-y,col);if(rand()<.52)pine(x,y+3,rand()*(j*4+4)+4,col)
  }
 })
 bank=layer(1440,340+H,()=>{
  box(0,204,1440,H,grad(203,321,'#163553','#272047','#583552','#18162f','#080c20'))
  for(let i=0;i<3800;i++){
   let x=rand()*1440,y=206+rand()*87
   box(x,y,1+rand()*9,rand()*2,pick(['#91548155','#ad6a7333','#0c0a2255','#08133277']))
  }
  for(let i=0;i<4500;i++){
   let x=rand()*1440,y=204+rand()*22
   if(i%2)y+=68+rand()*26
   grass(x,y,pick(['#102542','#16405a','#116062','#32255a','#0d1330']),rand()*7)
  }
  for(let x=0;x<1440;x+=480){
   for(let [a,h] of [[-245,135],[-225,212],[-200,106],[83,83],[102,131],[206,152],[226,192],[261,115]]){
    let pos=(x+a+1440)%1440
    pine(pos,211,h,'#101537','#193360');pine(pos+9,216,h*.85,'#0c102c','#17204b')
   }
   for(let xx of [x+223,x+258]){
    pine(xx,221,245,'#080c24','#152146')
    for(let i=0;i<85;i++)grass(xx+rand()*74-37,222+rand()*9,'#0c2536',rand()*13)
   }
  }
 })
 front=layer(1440,H+320,()=>{
  box(0,302,1440,H,'#06081b')
  for(let i=0;i<2800;i++){
   let x=rand()*1440,y=293+sin(x*.044)*5+rand()*17
   grass(x,y,pick(['#06081b','#0d1931','#14354a','#0c2738']),rand()*14)
  }
  for(let i=0;i<210;i++){
   let x=rand()*1440,y=286+rand()*24
   for(let j=0;j<6;j++){
    let a=x+rand()*18-9,b=y-rand()*14
    line(x,y,a,b,'#115062')
    if(rand()<.37)box(a,b,2,2,pick(['#e866bb','#60dbcd','#935be8']))
   }
  }
  for(let j=0;j<3;j++)for(let x of [217,238,252,270]){
   for(let i=0;i<45;i++)grass(j*480+x+rand()*27,304+rand()*13,pick(['#05081b','#0a1630','#112745']),rand()*28)
  }
 })
}
function grass(x,y,col,h){for(let a=-1;a<=1;a++)line(x,y,x+h*a*.52,y-h*rand(),col)}
function landscape(){
 c.drawImage(sky,0,-Y)
 let m=round(W*.58)
 c.globalCompositeOperation='lighter'
 for(let j=0;j<2;j++){
  let g=grad(-92,0,'#13345900','#19697555',j?'#2757ad78':'#15ebbda8','#18885800')
  for(let x=0;x<W;x++){
   let z=x+cam*.17+tm*3+j*54,b=65+18*sin(z*.021+tm*.2)+14*sin(z*.038)+6*sin(z*.07)+j*15-Y*.22
   c.globalAlpha=(.5+.36*cos(z*.028)+.13*sin(4*z))*(j?.55:.83)
   c.save();c.translate(x,round(b));box(0,-92,1,92,g);c.restore()
  }
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 let my=round(65-Y*.26)
 glow(m,my,63,'#95ccff',.5);glow(m,my,31,'#ffece7',.58)
 oval(m,my,17,17,'#ffeadb');oval(m-2,my-2,15,15,'#fffbe0')
 seed=77
 for(let i=0;i<24;i++){let a=rand()*tau,r=rand()*14;oval(m+r*cos(a),my+r*sin(a),rand()*3,1+rand()*2,'#ffcfc655')}
 for(let i=0;i<32;i++){
  let x=rand()*W,y=rand()*(115+Y)-Y
  if(sin(tm*2+i)>.7)stars(x,y,'#e8dfff')
 }
 box(0,151,W,56,grad(151,206,'#453888','#a258aa','#3b4399','#165485','#16274c'))
 for(let i=0;i<W*1.75;i++){
  let x=rand()*W,y=rand()*55
  box(x+sin(tm+y)*3,y+151,rand()*15+1,1,pick(['#aca3f155','#230f4866','#071d5266']))
 }
 for(let i=0;i<95;i++){
  let y=rand()*53
  box(m+(rand()-.5)*(13+y*.83)+sin(y*15+tm*2)*6-5,151+y,rand()*14,1,pick(['#ffa7c8','#ffeaab','#fffbe7','#ffaacc88']))
 }
 for(let i=0;i<75;i++){
  let x=(rand()*W-cam*.09+W*10)%W
  box(x,148+rand()*3,2,1,gold);glow(x,150,6,'#ffa440',.42)
  box(x,154+rand()*6,1,2,'#ffbd88')
 }
}
function cable(x,y,u,v,sag,flags=false){
 let n=u-x
 for(let i=0;i<=n;i++){
  let a=x+i,b=y+(v-y)*i/n+sag*4*i*(n-i)/n/n
  box(a,b,1,2,ink)
  if(i%13===6){
   let col=pick([mint,gold,'#ff9472',rose,'#b095ff'])
   if(flags){poly(col,a-5,b+1,a+4,b+1,a+sin(tm+i)*2,b+10);continue}
   box(a,b,1,4,ink);box(a-1,b+3,3,4,col);box(a,b+4,1,2,'#fff')
   glow(a,b+4,11,col,.64)
  }
 }
}
function tent(x,y,col,r){
 oval(x,y,r*1.2,4,ink)
 let hi=y-r*.93
 poly(col,x-r,y,x-r*.67,hi+8,x-5,hi,x+8,hi,x+r*.7,hi+9,x+r,y)
 poly('#13102e88',x-r,y,x-r*.67,hi+8,x-5,hi,x+7,hi,x-6,y-15,x-11,y)
 poly('#251434',x-7,y,x+7,hi+4,x+r*.74,y)
 poly('#ffb445',x-5,y,x+7,hi+9,x+13,y)
 line(x-r,y,x-5,hi,'#ffc598');line(x-5,hi,x+8,hi,gold)
 line(x+8,hi,x-10,y,gold);line(x+8,hi,x+r+6,y,'#ffb082')
 box(x-r,y,2*r,2,ink);glow(x+4,y-7,22,'#ff8030',.55)
}
function camp(x,id){
 seed=id+30
 cable(x-53,102,x+63,77,37)
 if(id===1){
  // Birch poles, embroidered awning and a hanging lamp.
  for(let s of [-1,1]){
   line(x+s*44,215,x+s*38,150,'#dab59e',2)
   for(let i=0;i<11;i++)box(x+s*(38+i*.6),153+i*5,2,1,ink)
  }
  poly('#9e3870',x-41,154,x,143,x+43,153,x+51,173,x,165,x-51,173)
  for(let i=-5;i<=5;i++){
   let y=165+abs(i)*1.5
   line(x+i*9-4,y-5,x+i*9,y+3,gold)
   line(x+i*9+4,y-5,x+i*9,y+3,gold)
  }
  line(x,166,x,182,ink);box(x-3,181,7,9,gold);glow(x,185,20,'#ff8050',.75)
 }
 if(id===2){
  for(let s of [-1,1])line(x+s*31,212,x-s*8,146,'#9f664b',2)
  poly('#5cb2a5',x-30,210,x,155,x+30,210)
  poly('#28416a',x-30,210,x,155,x+2,210)
  poly('#ffae55',x-9,210,x,183,x+9,210)
  for(let j=0;j<5;j++)box(x-12+j*5,180,3,3,gold)
 }
 tent(x+(id?42:34),212,['#ff9347','#e5558c','#6dc69e'][id],id?23:32)
 tent(x-(id?43:32),214,['#548fa0','#b86d38','#ae487b'][id],23)
 glow(x,228,80,'#ff5418',.44,35);glow(x,213,42,'#ff8018',.44)
 for(let j=0;j<5;j++)person(x+[-23,-12,9,24,18][j], [227,219,218,227,235][j],j+id*6,'sit',j<2?1:-1)
 oval(x,229,14,4,'#5e2f39')
 for(let i=0;i<11;i++)oval(x+13*cos(i*.59),228+3*sin(i*.59),2,1,'#b86850')
 for(let j=0;j<3;j++){
  for(let k=0;k<5;k++){
   let a=x+(k-2)*(3-j*.6),h=(16-j*4)*(1+.4*sin(tm*9+k*8))
   poly(['#ff5311','#ffaf21','#ffff96'][j],a-4,228,a+sin(tm*5+k)*4,227-h,a+4,228)
  }
 }
 glow(x,221,24,'#ff7e17',.76)
 for(let i=0;i<22;i++)box(x+sin(i*5+tm)*7,223-(i*13+tm*16)%43,1,1,gold)
}
function speaker(x,y,col){
 box(x-11,y-52,23,53,ink);box(x-10,y-51,21,50,'#37295b');box(x-9,y-50,19,48,'#120d2a')
 for(let j=0;j<3;j++){
  let b=y-10-j*16
  oval(x,b,7,7,'#5a437c');oval(x,b,6,6,'#211637');oval(x,b,3,3,col);oval(x,b,2,2,ink)
 }
 box(x-11,y-52,2,52,col);box(x+10,y-52,1,52,col)
}
function stage(x,id){
 seed=113+id
 let [a,b,d]=[[rose,mint,'#9f5cff'],['#50f6ff','#ffdb52','#299aba'],['#ff833d','#ffc6d5','#e44388']][id]
 let y=148
 glow(x,y,117,d,.53)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let u=x+s*(44+j*31+sin(tm*.66+j)*36)
   poly(grad(19,185,'#ffffff00',(j%2?a:b)+'55'),x+s*39,190,u-12,16,u+10,16)
   line(x+s*39,190,u,23,(j%2?a:b)+'49')
  }
  for(let j=0;j<4;j++){
   let u=x+s*(86-j*7),v=120+j*17
   poly(ink,x,199,u,v,u-s*14,196)
   line(x,199,u,v,j%2?a:b,2)
   for(let k=0;k<6;k++)line(u-s*k*2,v+6*k,u-s*20,v+48+k,d)
  }
 }
 // Silks stretched around a rotating stained-glass rosette.
 let n=[12,8,16][id],phase=.09*sin(tm*.64)
 for(let j=0;j<n;j++){
  let t=tau*j/n+phase,r=57+4*cos(2*t)+energy*3
  for(let [l,col] of [[1,a],[.92,ink],[.82,d],[.68,b],[.57,ink],[.4,a]]){
   let f=l*PI/n*1.6
   poly(col,x,y,x+r*l*.61*sin(t-f),y-r*l*.61*cos(t-f),x+r*l*sin(t),y-r*l*cos(t),x+r*l*.61*sin(t+f),y-r*l*.61*cos(t+f))
  }
  stars(x+r*sin(t),y-r*cos(t),'#ffefab')
 }
 for(let [r,col] of [[32,ink],[30,b],[29,ink],[26,d],[23,ink]])oval(x,y,r,r,col)
 for(let i=0;i<32;i++)box(x+27*sin(i*tau/32+tm*.2),y+27*cos(i*tau/32+tm*.2),2,2,a)
 if(!id){
  for(let i=-22;i<=22;i++){
   let h=round(12*cos(i/14))
   box(x+i,y-h,1,h*2+1,'#ffefd3')
  }
  oval(x,y,11,11,b);oval(x,y,7,8,ink);oval(x+3,y-4,2,2,'white')
 }else if(id===1){oval(x,y,17,17,b);oval(x+6,y-4,15,15,ink)}
 else for(let s of [-1,1])for(let k=0;k<3;k++){
  let t=tau*k/3+tm*.3
  line(x+s*20*cos(t),y+s*20*sin(t),x+s*20*cos(t+tau/3),y+s*20*sin(t+tau/3),b,2)
 }
 glow(x,y,53,a,.33+energy*.18)
 box(x-79,202,159,11,ink)
 for(let s of [-1,1]){
  speaker(x+s*55,208,a);speaker(x+s*35,211,b)
  for(let j=0;j<4;j++){box(x+s*66-3,152+j*15,7,6,b);glow(x+s*66,155+j*15,14,b,.6)}
 }
 person(x,201,5,'dance',1)
 box(x-26,188,53,21,ink)
 for(let j=-12;j<=12;j++){
  let h=4+round(9*abs(sin(tm*4+j*.4)*cos(j)))
  box(x+j*2,206-h,1,h,j%2?b:a)
 }
 box(x-76,210,153,2,a);glow(x,224,111,d,.56,36)
 for(let i=0;i<26;i++)person(x-80+(i%13)*13+rand()*7,219+floor(i/13)*14+rand()*4,i+id,'dance',i%3?1:-1)
 glow(x,214,93,a,.22,32)
}
function person(x,y,i,mode,dir){
 c.save();c.translate(round(x),round(y));c.scale(dir,1)
 let sit=mode==='sit',p=sin(tm*(5+i%4)+i*52),b=sit?-10:-20+round(p*2)
 let shirt=pick(['#773b96','#297b91','#352051','#d34b88','#282452','#363582','#db7046']),hair=pick([ink,'#632d65','#231335','#d37b49']),skin=sit?'#ffac66':'#b86a89'
 oval(0,0,7,2,'#0b092399')
 for(let s of [-1,1]){
  line(0,b+7,s*3+(sit?5:0),-2,ink,3)
  let h=sit?b+6:i%4===1?b+9:b-4+round(s*p*5)
  line(0,b+1,s*6,h+3,shirt,2);line(s*6,h+3,s*6,h,skin,2)
 }
 box(-3,b,7,10,ink);box(-3,b,6,8,shirt);box(-3,b,1,7,sit?'#ff9155':rose)
 box(-2,b-6,6,6,skin);box(-3,b-7,7,3,hair);box(-3,b-5,3,i%2?8:4,hair)
 box(-3,b-7,6,1,sit?gold:i%2?mint:rose)
 if(i%4===0)box(-3,b-10,5,4,hair)
 c.restore()
}
const sprite=[
'      aaaaaa    ','    aayyyyyyaa  ','   ayooyyyyyyoa ','   ayooooooooya ','  ayoorrrrrrroa ','  aorbbbbbbbboa ','  aobbhhsssbsba ','  aobhsssssbssa ','  arbhsdsssbssa ','   arbhssssdda  ','  aaarrrrrrraa  ',' athtaoyyyyyya  ',' atttaoooorooa  ',' ahhhaoyyorooya ',' atttaoyyorooya ',' atttaooooroooa ',' ahhhaoooorrrra ','  aaaorrrrasssa ','    abbbbbbaaa  ','    abbbbbba    ']
const colors={a:'#100e25',y:'#ffde58',o:'#ff932b',r:'#cd4129',b:'#221932',h:'#633443',s:'#ffd49c',d:'#f47c62',t:'#42c3b4'}
function hero(x,y,dir,mode){
 let step=mode==='walk'?round(sin(tm*15)*2):0,dance=mode==='dance',sit=mode==='sit'
 oval(x,y,16,3,'#090922ab');glow(x,y-14,34,'#ff9e33',.26)
 c.save();c.translate(round(x),round(y));c.scale(dir,1)
 let b=round(-34+abs(step)+(dance?sin(tm*11)*4:sin(tm*3)*.6)+(sit?8:0))
 for(let s of [-1,1]){
  let u=s*(4+step)+(sit?7:0)
  line(s*3-2,b+25,u-2,-4,ink,5);box(u-2,-4,7,4,ink);box(u-1,-3,5,2,'#9a5e50')
  if(dance)line(s*5,b+16,s*12,b+6,'#ff952f',4)
 }
 sprite.forEach((row,i)=>[...row].forEach((k,j)=>{if(colors[k])box(round(j*1.4)-11,b+round(i*1.4),round((j+1)*1.4)-round(j*1.4),round((i+1)*1.4)-round(i*1.4),colors[k])}))
 let v=b-10+round(sin(tm*4)*2)
 for(let j=0;j<5;j++)box(j-5,v+j,11-2*j,1,mint)
 glow(0,v,10,mint,.34);c.restore()
}
function draw(player,won){
 c.save();c.translate(0,Y)
 if(player.mode==='sit'){
  let z=min(2.25,W/142)
  c.translate(W*(innerHeight<561?.73:.5),round(H*.7)-Y)
  c.scale(z,z);c.translate(-W/2,-220)
 }
 landscape()
 let origin=round(W/2-cam)
 function tile(img,off){for(let x=off%1440-1440;x<W;x+=1440)c.drawImage(img,x,0)}
 tile(bank,origin)
 for(let i=-4;i<=6;i++){
  let x=origin+i*480,id=(i+6)%3
  if(x<-310||x>W+320)continue
  seed=445
  cable(x-239,41,x-112,94,25);cable(x-112,94,x+97,83,26,true)
  cable(x+96,86,x+242,23,35)
  if(x>-30&&x<W+236)stage(x-112,id)
  if(x>-255&&x<W-47)camp(x+153,id)
 }
 hero(origin+player.x,player.y,player.dir,player.mode)
 tile(front,origin)
 seed=313
 for(let i=0;i<W*.13;i++){
  let x=(rand()*W+W*10-cam+7*sin(tm+i))%W,y=172+rand()*130+sin(tm+i*5)*5
  let col=i%2?gold:mint
  if(sin(tm*2+i)<0)continue
  box(x,y,1,1,col);glow(x,y,4,col,.5)
 }
 if(won)for(let i=0;i<70;i++){
  let x=rand()*W,y=210-(rand()*290+tm*7)%290
  box(x,y,3,5,gold);glow(x+1,y+2,11,'#ff7331',.8)
 }
 box(0,272,W,H,grad(272,320,'#03041b00','#03041bb0'));c.restore()
}
