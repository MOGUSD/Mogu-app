/* МОГУ Arcade Pack — eight replayable arcade games */
(()=>{
const G=[
{id:"2048",icon:"🔢",title:"2048",desc:"Складывай одинаковые числа. Игра без конца — до первого тупика.",tone:"yellow"},
{id:"frog",icon:"🐸",title:"Лягушка через дорогу",desc:"Помоги лягушке добраться домой. 30 уровней.",tone:"mint"},
{id:"snake",icon:"🐍",title:"Змейка",desc:"Собирай фрукты, расти и проходи 30 уровней.",tone:"pink"},
{id:"breakout",icon:"🧱",title:"Кирпичики",desc:"Отбивай мяч и разбивай всё больше блоков. 30 уровней.",tone:"blue"},
{id:"space",icon:"🚀",title:"Космический защитник",desc:"Защищай планету и сбивай волны пришельцев. 30 уровней.",tone:"pink"},
{id:"jumper",icon:"🦘",title:"Прыгун",desc:"Прыгай по платформам, собирай звёзды и не падай. 30 уровней.",tone:"yellow"},
{id:"fruit",icon:"🍎",title:"Ловец фруктов",desc:"Лови фрукты и уворачивайся от бомб. 30 уровней.",tone:"mint"},
{id:"racing",icon:"🏎️",title:"Весёлые гонки",desc:"Объезжай машины и препятствия на всё более быстрых трассах. 30 уровней.",tone:"blue"}
];
const $q=s=>document.querySelector(s);
let current=null,raf=0,last=0,game=null,keys={},touchStart=null;
const save=(id,level)=>{const p=JSON.parse(localStorage.getItem("mogu-arcade-progress")||"{}");p[id]=Math.max(p[id]||1,level);localStorage.setItem("mogu-arcade-progress",JSON.stringify(p))};
const progress=()=>{try{return JSON.parse(localStorage.getItem("mogu-arcade-progress")||"{}")}catch(e){return {}}};
const best=id=>{try{return Number(localStorage.getItem("mogu-arcade-best-"+id)||0)}catch(e){return 0}};
const t=(s)=>s;
function hub(){
 document.body.classList.remove("arcade-playing");
 cancelAnimationFrame(raf);current=null;
 const p=progress();
 document.getElementById("app-main").innerHTML='<section class="arcade-hub"><div class="arcade-welcome"><div class="arcade-mascot">🎮</div><div><h2>Большая игровая площадка!</h2><p>Выбирай аркаду, набирай очки и открывай новые уровни. Играй в своём темпе!</p></div></div><div class="arcade-grid"><button class="arcade-card arcade-purple" data-bjstart><span class="arcade-icon">🧩</span><strong>Color Block Jam</strong><small>Передвигай цветные блоки к выходам своего цвета. Освободи игровое поле!</small><span class="arcade-progress">⭐ Новая головоломка</span><span class="arcade-play">Играть →</span></button>'+G.map(g=>'<button class="arcade-card arcade-'+g.tone+'" data-arcade-start="'+g.id+'"><span class="arcade-icon">'+g.icon+'</span><strong>'+g.title+'</strong><small>'+g.desc+'</small><span class="arcade-progress">'+(g.id==="2048"?"♾️ Без уровней":"⭐ Открыт уровень "+(p[g.id]||1)+" из 30")+'</span><span class="arcade-play">Играть →</span></button>').join("")+'</div></section>';
 if(typeof nav==="function")nav("home");
}
function shell(g,inner){
 document.body.classList.add("arcade-playing");
 document.getElementById("app-main").innerHTML='<section class="arcade-shell"><div class="arcade-top"><button class="soft-button" data-arcade-back>← Все игры</button><strong>'+g.icon+' '+g.title+'</strong><button class="arcade-restart" data-arcade-restart aria-label="Заново">↻</button></div>'+inner+'</section>';
 if(typeof nav==="function")nav("home");
}
window.renderMadoniArcadeHub=hub;
 function start(id,forcedLevel){
 const g=G.find(x=>x.id===id);if(!g)return;
 cancelAnimationFrame(raf);last=0;current=id;
 if(id==="2048"){init2048();return}
 const p=progress(),level=Math.min(30,Math.max(1,Number(forcedLevel)||p[id]||1));
 game={id,level,score:0,lives:3,done:false,over:false,entities:[],tick:0,elapsed:0,player:{x:0,y:0},target:Math.min(6+level,24),world:0};
 setupGame();drawFrame(0);
}
function init2048(){
 game={id:"2048",board:Array(16).fill(0),score:0,over:false};
 addTile();addTile();render2048();
}
function addTile(){const empty=game.board.map((v,i)=>v?null:i).filter(v=>v!==null);if(!empty.length)return;game.board[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4}
function slideLine(line){
 let a=line.filter(Boolean),gain=0;
 for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;gain+=a[i];a.splice(i+1,1)}
 while(a.length<4)a.push(0);return {a,gain}
}
function move2048(dir){
 if(current!=="2048"||game.over)return;
 const old=game.board.slice(),b=game.board.slice(),vertical=dir==="up"||dir==="down",reverse=dir==="right"||dir==="down";let gain=0;
 for(let n=0;n<4;n++){let line=[];for(let k=0;k<4;k++)line.push(vertical?b[k*4+n]:b[n*4+k]);if(reverse)line.reverse();const r=slideLine(line);gain+=r.gain;if(reverse)r.a.reverse();for(let k=0;k<4;k++){if(vertical)b[k*4+n]=r.a[k];else b[n*4+k]=r.a[k]}}
 if(b.every((v,i)=>v===old[i]))return;
 game.board=b;game.score+=gain;addTile();
 if(!game.board.some(v=>!v)&&!["left","right","up","down"].some(d=>canMove(d)))game.over=true;
 render2048();
}
function canMove(d){const old=game.board.slice();const vertical=d==="up"||d==="down",reverse=d==="right"||d==="down";for(let n=0;n<4;n++){let line=[];for(let k=0;k<4;k++)line.push(vertical?old[k*4+n]:old[n*4+k]);if(reverse)line.reverse();const r=slideLine(line).a;if(reverse)r.reverse();for(let k=0;k<4;k++)if((vertical?old[k*4+n]:old[n*4+k])!==r[k])return true}return false}
function render2048(){
 const vals=game.board.map(v=>'<div class="tile tile-'+(v||0)+'">'+(v||"")+'</div>').join("");
 shell(G[0],'<div class="arcade-stats"><span>Очки: <b>'+game.score+'</b></span><span>Рекорд: <b>'+Math.max(best("2048"),game.score)+'</b></span></div><div class="board-2048">'+vals+'</div><p class="arcade-hint">'+(game.over?"Игра окончена — ходов больше нет. Твой результат: "+game.score:"Соединяй одинаковые числа. Управляй игрой свайпами по полю.")+'</p>'+(game.over?'<button class="arcade-main-btn" data-arcade-restart>Играть снова</button>':''));
 if(game.over){localStorage.setItem("mogu-arcade-best-2048",String(Math.max(best("2048"),game.score)))}
}
function setupGame(){
 const id=current,l=game.level;
 if(id==="frog"){game.player={x:4,y:9};game.entities=[];for(let y=1;y<=7;y+=2)for(let i=0;i<2+Math.floor(l/8);i++)game.entities.push({x:Math.random()*9,y,speed:(Math.random()<.5?-1:1)*(0.7+l*.055+Math.random()*.4),type:"car",w:1.1+Math.random()*.5})}
 if(id==="snake"){game.player={x:7,y:7,dir:"right"};game.snake=[{x:7,y:7},{x:6,y:7},{x:5,y:7}];game.started=false;game.moveClock=0;placeFood()}
 if(id==="breakout"){game.paddle=4;game.ball={x:4.5,y:7,dx:.08+l*.003,dy:-.12-l*.004};game.bricks=[];for(let y=0;y<Math.min(3+Math.ceil(l/5),6);y++)for(let x=0;x<8;x++)game.bricks.push({x:x+.08,y:y+.5,alive:true})}
 if(id==="space"){game.player={x:4,y:8};game.entities=[];game.bullets=[];game.wave=1;game.wavesTotal=game.level===1?1:game.level===2?2:Math.min(5,2+Math.floor((game.level-3)/2));game.hasBoss=game.level>=3&&game.level%3===0;game.spawnedInWave=0;game.spawn=0;game.stagePause=0;game.boss=null;game.bossSpawned=false;game.bossShots=[];game.fireHeld=false;game.fireCooldown=0;game.kills=0}
 if(id==="jumper"){game.player={x:3.7,y:670,vy:-11,face:1};game.platforms=[];for(let i=0;i<9;i++){const r=Math.random();const type=i===0?"start":r<.13?"falling":r<.25?"spikes":r<.36?"timed":r<.48?"moving":"normal";game.platforms.push({x:i===0?3.1:Math.random()*7.0,y:760-i*112,w:1.25+Math.random()*.45,type,phase:Math.random()*6,triggered:false,fallSpeed:0})}game.stars=[];game.camera=0;game.maxHeight=0;game.bonusClock=0;game.targetMeters=game.level*250}
 if(id==="fruit"){game.player={x:4,y:8};game.entities=[];game.spawn=0;game.fruitsCaught=0;game.missed=0;game.fruitTarget=100+(l-1)*50}
 if(id==="racing"){game.player={x:1,y:8};game.entities=[];game.spawn=0;game.passedCars=0;game.raceTarget=30+game.level*10;game.raceCountdown=180;game.raceStarted=false;game.raceGoTimer=0;game.startLineY=570;game.finishLineY=null;game.raceFinished=false;game.speedFactor=1;game.accelHeld=false;game.brakeHeld=false}
 const spaceHud=id==="space"?'<span>Волна: <b id="arcade-wave">1/'+game.wavesTotal+'</b></span>':"";
 const spaceFire=id==="space"?'<button class="space-fire-btn" type="button">🔥 ОГОНЬ</button>':"";
 const fruitHud=id==="fruit"?'<span>Фрукты: <b id="arcade-fruit-count">0/'+game.fruitTarget+'</b></span><span>Пропущено: <b id="arcade-fruit-missed">0/5</b></span>':"";const raceHud=id==="racing"?'<span>Машины: <b id="arcade-race-count">0/'+game.raceTarget+'</b></span>':"";const raceControls=id==="racing"?'<div class="race-controls"><button class="race-control race-accelerate" type="button" data-race-control="accel">⚡ РАЗГОН</button><button class="race-control race-brake" type="button" data-race-control="brake">▼ ТОРМОЗ</button></div>':"";const canvas='<div class="arcade-stats"><span>Уровень: <b id="arcade-level">'+l+'/30</b></span>'+spaceHud+fruitHud+raceHud+'<span>Очки: <b id="arcade-score">0</b></span><span>❤️ <b id="arcade-lives">3</b></span></div><canvas id="arcade-canvas" width="800" height="900" aria-label="Игровое поле"></canvas>'+spaceFire+raceControls+'<p class="arcade-hint" id="arcade-hint">'+hint(id)+'</p><div id="arcade-message"></div>';
 shell(G.find(x=>x.id===id),canvas);
}
function hint(id){return ({frog:"Проведи лягушку через дорогу к домику. Касайся поля или проводи пальцем в нужную сторону.",snake:"Собирай фрукты. Не касайся стен и собственного хвоста.",breakout:"Веди пальцем по полю — платформа будет двигаться за ним.",space:"Веди пальцем, чтобы двигать корабль, и нажимай кнопку ОГОНЬ. В каждой волне 10 врагов.",jumper:"Прыгай по платформам всё выше! Веди пальцем влево и вправо, касайся экрана для дополнительного прыжка. Собирай звёзды.",fruit:"Перемещай корзинку пальцем по полю.",racing:"Свайпай влево и вправо для перестроения. Удерживай РАЗГОН или ТОРМОЗ, чтобы менять скорость."})[id]}
function placeFood(){
 let p;do{p={x:Math.floor(Math.random()*14)+1,y:Math.floor(Math.random()*12)+1}}while(game.snake&&game.snake.some(s=>s.x===p.x&&s.y===p.y));
 const roll=Math.random();game.food={...p,value:roll<.07?10:roll<.27?5:1};
}
function ctx(){const c=$q("#arcade-canvas");return c?c.getContext("2d"):null}
function rect(c,x,y,w,h,color,r=12){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function drawFrame(ts){
 if(!current||current==="2048"||!$q("#arcade-canvas"))return;
 const c=ctx(),W=800,H=900,dt=Math.min(32,ts-last||16)/16;last=ts;game.elapsed+=dt;game.tick+=dt;
 c.clearRect(0,0,W,H);rect(c,0,0,W,H,"#dff3ff",30);
 c.strokeStyle="#ffffffaa";c.lineWidth=5;for(let y=100;y<900;y+=100){c.beginPath();c.moveTo(0,y);c.lineTo(800,y);c.stroke()}
 const id=current,l=game.level;
 if(id==="frog")drawFrog(c,dt);
 if(id==="snake")drawSnake(c,dt);
 if(id==="breakout")drawBreakout(c,dt);
 if(id==="space")drawSpace(c,dt);
 if(id==="jumper")drawJumper(c,dt);
 if(id==="fruit")drawFruit(c,dt);
 if(id==="racing")drawRacing(c,dt);
 const sc=$q("#arcade-score"),lv=$q("#arcade-lives");if(sc)sc.textContent=game.score;if(lv)lv.textContent=game.lives;const rc=$q("#arcade-race-count");if(rc&&game.id==="racing")rc.textContent=game.passedCars+"/"+game.raceTarget;const wh=$q("#arcade-wave");if(wh&&game.id==="space")wh.textContent=game.wave+"/"+game.wavesTotal;
 if(!game.done&&!game.over)raf=requestAnimationFrame(drawFrame);
}
function drawTrafficCar(c,e){
 const x=e.x*80,y=e.y*100+12,w=Math.max(88,e.w*80),h=66;
 const colors=["#ff5268","#ffb52e","#4778f5","#8c58df","#27b98b"];
 const color=colors[Math.floor(e.y)%colors.length],right=e.speed>0;
 c.save();c.translate(x+w/2,y+h/2);if(!right)c.scale(-1,1);c.translate(-w/2,-h/2);
 // Wheels and tires
 rect(c,10,5,w*.2,15,"#263244",6);rect(c,w*.72,5,w*.2,15,"#263244",6);
 rect(c,10,h-20,w*.2,15,"#263244",6);rect(c,w*.72,h-20,w*.2,15,"#263244",6);
 // Main body, hood and roof
 rect(c,2,13,w-4,h-26,color,17);
 rect(c,w*.18,3,w*.58,h-8,color,18);
 // Windows
 rect(c,w*.25,8,w*.48,22,"#bcecff",8);
 rect(c,w*.48,9,5,20,"#ffffffa8",2);
 // Windshield and rear window highlights
 rect(c,w*.12,19,w*.13,17,"#e8f8ff",5);
 // Bumpers and lights
 rect(c,0,27,8,18,"#fff0a6",4);rect(c,w-8,27,8,18,"#ffeb9a",4);
 rect(c,8,h-24,w-16,5,"#ffffff70",3);
 // Decorative side stripe
 rect(c,w*.24,h-17,w*.48,4,"#ffffff9c",2);
 c.restore();
}
function drawFrog(c,dt){
 const bg=c.createLinearGradient(0,0,800,900);bg.addColorStop(0,"#b8f58b");bg.addColorStop(.5,"#72e0a0");bg.addColorStop(1,"#37c8b4");rect(c,0,0,800,900,bg,0);
 // Four clear road lanes with shoulders, lane markings and grass verges
 for(let y=100;y<=700;y+=200){
  rect(c,0,y-7,800,114,"#319c69",0);
  rect(c,0,y,800,100,"#465365",0);
  rect(c,0,y+3,800,5,"#f7d879",0);rect(c,0,y+92,800,5,"#f7d879",0);
  for(let x=18;x<800;x+=112)rect(c,x,y+47,58,6,"#ffffffb8",3);
 }
 // Small flowers and bushes on safe banks
 c.font="24px sans-serif";for(let x=35;x<800;x+=150){c.fillText("🌼",x,91);c.fillText("🌿",x+55,891)}
 for(const e of game.entities){
  e.x+=e.speed*dt*.018;if(e.x<-2)e.x=10;if(e.x>10)e.x=-2;
  drawTrafficCar(c,e);
 }
 c.font="65px sans-serif";c.fillText("🏡",340,92);c.fillText("🐸",game.player.x*80+8,game.player.y*100+68);
 if(game.player.y===0){completeLevel("Лягушка добралась домой!");return}
 if(game.entities.some(e=>Math.abs(e.y-game.player.y)<.35&&game.player.x>=e.x-.2&&game.player.x<=e.x+e.w-.3)){loseLife();game.player={x:4,y:9}}
}
function drawSnake(c,dt){
 const cell=50,cols=16,rows=18;
 const fieldPalettes=[
  ["#f8ffb7","#caffb4","#83ead1"],
  ["#c9f1ff","#a8d8ff","#8ca9f5"],
  ["#ffe0ef","#ffc1d8","#f49ac2"],
  ["#fff0b3","#ffd18a","#ffab82"],
  ["#e5d5ff","#c8b8ff","#a99aef"],
  ["#c9fff0","#91eadb","#65c9c9"],
  ["#fff4c2","#e8f49b","#a9df87"],
  ["#d8eaff","#b9d4ff","#a9b4f5"],
  ["#ffd9c7","#ffbca8","#f58fa2"],
  ["#d5fff8","#a7f0e7","#75d5d0"]
 ];
 const palette=fieldPalettes[(game.level-1)%fieldPalettes.length];
 const bg=c.createLinearGradient(0,0,800,900);bg.addColorStop(0,palette[0]);bg.addColorStop(.48,palette[1]);bg.addColorStop(1,palette[2]);c.fillStyle=bg;c.fillRect(0,0,800,900);
 // Soft checkerboard makes every movement cell easy to read
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  if((x+y)%2===0){c.fillStyle="#ffffff2b";c.fillRect(x*cell,y*cell,cell,cell)}
 }
 // Rounded garden border
 c.strokeStyle="#ffffffd9";c.lineWidth=9;c.strokeRect(5,5,790,890);
 // Fruits: regular +1, golden +5, rainbow +10
 const fx=game.food.x*cell+25,fy=game.food.y*cell+25,bonus=game.food.value||1;
 c.save();c.shadowColor=bonus===10?"#9d48ff88":bonus===5?"#ffb52e88":"#d93d4b55";c.shadowBlur=bonus>1?18:10;
 const fruitColor=bonus===10?"#a45cff":bonus===5?"#ffad32":"#ff536c";
 c.fillStyle=fruitColor;c.beginPath();c.arc(fx,fy+3,16,0,Math.PI*2);c.fill();
 c.fillStyle=bonus===10?"#ffe66d":"#42b86b";c.beginPath();c.ellipse(fx+8,fy-15,9,5,-.55,0,Math.PI*2);c.fill();
 c.strokeStyle="#80533b";c.lineWidth=3;c.beginPath();c.moveTo(fx,fy-12);c.lineTo(fx+2,fy-19);c.stroke();
 c.fillStyle="#ffffffa8";c.beginPath();c.arc(fx-6,fy-3,4,0,Math.PI*2);c.fill();c.restore();
 if(bonus>1){c.save();c.font="bold 19px sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#ffffff";c.strokeText("+"+bonus,fx,fy-25);c.fillStyle=bonus===10?"#7c36c9":"#bd6a00";c.fillText("+"+bonus,fx,fy-25);c.restore()}
 // Wait for the first tap or swipe before the snake starts moving
 if(game.started)game.moveClock=(game.moveClock||0)+dt;
 if(game.started&&game.moveClock>=Math.max(4.5,10.5-game.level*.2)){
  game.moveClock=0;
  game.snake.unshift({...game.snake[0]});const h=game.snake[0];
  if(game.player.dir==="left")h.x--;if(game.player.dir==="right")h.x++;if(game.player.dir==="up")h.y--;if(game.player.dir==="down")h.y++;
  // The field wraps around: leaving one edge brings the snake back on the opposite edge.
  h.x=(h.x+cols)%cols;h.y=(h.y+rows)%rows;
  if(game.snake.slice(1).some(s=>s.x===h.x&&s.y===h.y)){
   game.snake=[{x:7,y:7},{x:6,y:7},{x:5,y:7}];game.player.dir="right";game.moveClock=0;loseLife();return;
  }
  if(h.x===game.food.x&&h.y===game.food.y){game.score+=game.food.value||1;placeFood()}else game.snake.pop();
 }
 // Draw tail first so the head sits cleanly on top
 game.snake.slice().reverse().forEach((s,ri)=>{
  const i=game.snake.length-1-ri,x=s.x*cell+4,y=s.y*cell+4,size=42;
  const grad=c.createLinearGradient(x,y,x+size,y+size);grad.addColorStop(0,i===0?"#36c96c":"#7de36d");grad.addColorStop(1,i===0?"#119b58":"#38b978");
  c.save();c.shadowColor="#237c4b35";c.shadowBlur=5;c.shadowOffsetY=3;
  rect(c,x,y,size,size,grad, i===0?15:13);c.restore();
  if(i>0){c.fillStyle="#ffffff55";c.beginPath();c.arc(x+12,y+10,4,0,Math.PI*2);c.fill()}
 });
 // Directional eyes and a tiny smile on the head
 const head=game.snake[0],hx=head.x*cell+25,hy=head.y*cell+25,dir=game.player.dir;
 let eyes;
 if(dir==="right")eyes=[[hx+8,hy-8],[hx+8,hy+8]];
 else if(dir==="left")eyes=[[hx-8,hy-8],[hx-8,hy+8]];
 else if(dir==="up")eyes=[[hx-8,hy-8],[hx+8,hy-8]];
 else eyes=[[hx-8,hy+8],[hx+8,hy+8]];
 eyes.forEach(([x,y])=>{c.fillStyle="#fff";c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();c.fillStyle="#174d38";c.beginPath();c.arc(x+(dir==="left"?-1:dir==="right"?1:0),y+(dir==="up"?-1:dir==="down"?1:0),2.5,0,Math.PI*2);c.fill()});
 if(!game.started){c.save();c.fillStyle="#174d38cc";c.font="bold 38px sans-serif";c.textAlign="center";c.fillText("Коснись экрана, чтобы начать",400,470);c.font="25px sans-serif";c.fillText("Проведи пальцем в нужную сторону",400,515);c.restore()}
 if(game.score>=(game.level*10+10))completeLevel("Змейка выросла! Уровень пройден.");
}
function drawBreakout(c,dt){
 // Ночная аркадная сцена с неоновыми кирпичиками и мягким свечением
 const bg=c.createLinearGradient(0,0,800,900);
 bg.addColorStop(0,"#171c55");bg.addColorStop(.48,"#30246f");bg.addColorStop(1,"#111d4b");
 c.fillStyle=bg;c.fillRect(0,0,800,900);
 // Мягкие световые пятна и звёздная пыль
 for(let i=0;i<18;i++){
  const x=(i*173+61)%800,y=(i*239+37)%900;
  c.fillStyle=i%3===0?"#b9a7ff55":"#ffffff35";
  c.beginPath();c.arc(x,y,2+(i%3),0,Math.PI*2);c.fill();
 }
 const colors=[
  ["#ff91c8","#e83f91","#a92371"],
  ["#ffe17a","#ff9e32","#ce6426"],
  ["#82f1e2","#20c6b7","#148a9e"],
  ["#a9a0ff","#7466f5","#4439b4"],
  ["#9ceaff","#42a9f5","#2769c9"],
  ["#c4f58a","#73d65c","#359b50"]
 ];
 game.bricks.forEach((brick,i)=>{
  if(!brick.alive)return;
  const x=brick.x*100+4,y=brick.y*75+5,w=80,h=48,pal=colors[(Math.floor(brick.y)+i%2+game.level-1)%colors.length];
  c.save();
  c.shadowColor=pal[0];c.shadowBlur=13;
  const grad=c.createLinearGradient(x,y,x,y+h);
  grad.addColorStop(0,pal[0]);grad.addColorStop(.52,pal[1]);grad.addColorStop(1,pal[2]);
  rect(c,x,y+3,w,h,grad,12);
  c.shadowBlur=0;
  // Тонкая светлая окантовка и объёмная нижняя грань
  c.strokeStyle="#ffffffa8";c.lineWidth=2;c.beginPath();c.roundRect(x+1,y+3,w-2,h,11);c.stroke();
  c.fillStyle="#ffffff66";c.beginPath();c.roundRect(x+8,y+8,w-16,5,3);c.fill();
  c.fillStyle="#ffffff24";c.beginPath();c.ellipse(x+20,y+17,9,5,-.35,0,Math.PI*2);c.fill();
  c.fillStyle="#20194c35";c.beginPath();c.roundRect(x+5,y+h-7,w-10,5,3);c.fill();
  c.restore();
 });
 // Лёгкая подсветка нижней зоны
 const floor=c.createLinearGradient(0,770,0,900);floor.addColorStop(0,"#5c4fd000");floor.addColorStop(1,"#8b78ff30");
 c.fillStyle=floor;c.fillRect(0,770,800,130);
 // Платформа — яркая стеклянная капсула
 const p=game.paddle*100,px=p-2,py=820,pw=154,ph=25;
 c.save();c.shadowColor="#48e7ffb8";c.shadowBlur=24;
 const paddleGrad=c.createLinearGradient(px,py,px,py+ph);
 paddleGrad.addColorStop(0,"#e4ffff");paddleGrad.addColorStop(.28,"#63e8ff");paddleGrad.addColorStop(1,"#5368ec");
 rect(c,px,py,pw,ph,paddleGrad,14);c.shadowBlur=0;
 rect(c,px+13,py+4,pw-26,4,"#ffffffb8",3);
 c.restore();
 // Движение и отскоки мяча
 const ball=game.ball;
 ball.x+=ball.dx*dt*.55;ball.y+=ball.dy*dt*.55;
 if(ball.x<.1||ball.x>7.8)ball.dx*=-1;
 if(ball.y<.1)ball.dy=Math.abs(ball.dy);
 if(ball.y>7.9&&ball.x*100>p-20&&ball.x*100<p+170)ball.dy=-Math.abs(ball.dy);
 if(ball.y>9){game.lives--;ball.x=4;ball.y=7;ball.dy=-.13;if(game.lives<=0)loseLife(true)}
 const hit=game.bricks.find(x=>x.alive&&ball.x>x.x-.08&&ball.x<x.x+.98&&ball.y>x.y-.08&&ball.y<x.y+.8);
 if(hit){hit.alive=false;ball.dy*=-1;game.score+=5}
 // Золотой шар с ореолом и бликом
 const bx=ball.x*100+12,by=ball.y*100+12;
 c.save();c.shadowColor="#fff17b";c.shadowBlur=25;
 const ballGrad=c.createRadialGradient(bx-5,by-6,2,bx,by,17);
 ballGrad.addColorStop(0,"#ffffff");ballGrad.addColorStop(.35,"#fff7a6");ballGrad.addColorStop(1,"#ff9d38");
 c.fillStyle=ballGrad;c.beginPath();c.arc(bx,by,15,0,Math.PI*2);c.fill();
 c.shadowBlur=0;c.fillStyle="#ffffffd9";c.beginPath();c.arc(bx-5,by-6,4,0,Math.PI*2);c.fill();c.restore();
 if(game.bricks.every(x=>!x.alive))completeLevel("Все кирпичики разбиты!");
}
function drawSpace(c,dt){
 game.fireCooldown=(game.fireCooldown||0)-dt;
 if(game.fireHeld&&game.fireCooldown<=0){game.bullets.push({x:game.player.x*80+35,y:820});game.fireCooldown=8}
 const bg=c.createLinearGradient(0,0,800,900);bg.addColorStop(0,"#100b45");bg.addColorStop(.5,"#292078");bg.addColorStop(1,"#075b9c");c.fillStyle=bg;c.fillRect(0,0,800,900);
 for(let i=0;i<58;i++){const x=(i*137)%790+5,y=(i*193+game.tick*(1+i%3)*.35)%880+8;c.fillStyle=i%4===0?"#ffe99a":"#ffffffbb";c.beginPath();c.arc(x,y,i%5===0?3:1.8,0,Math.PI*2);c.fill()}
 // Every wave contains exactly ten regular enemy ships.
 if(!game.boss&&!game.bossSpawned){
  if(game.spawnedInWave<10){
   game.spawn-=dt;
   if(game.spawn<=0){game.entities.push({x:Math.random()*650+75,y:72,speed:.48+game.level*.012,hp:1,phase:Math.random()*Math.PI*2,kind:Math.floor(Math.random()*3)});game.spawnedInWave++;game.spawn=Math.max(35,54-game.level*.45)}
  }else if(game.entities.length===0){
   if(game.stagePause<=0){game.stagePause=65;const h=$q("#arcade-hint");if(h)h.textContent="Волна "+game.wave+" пройдена! Приготовься к следующей."}
   else {game.stagePause-=dt;if(game.stagePause<=0){
    if(game.wave<game.wavesTotal){game.wave++;game.spawnedInWave=0;game.spawn=0;const w=$q("#arcade-wave");if(w)w.textContent=game.wave+"/"+game.wavesTotal;const h=$q("#arcade-hint");if(h)h.textContent="Волна "+game.wave+"! Уничтожь 10 кораблей."}
    else if(game.hasBoss){game.bossSpawned=true;game.boss={x:400,y:175,hp:10,maxHp:10,phase:0,shotClock:0};const h=$q("#arcade-hint");if(h)h.textContent="БОСС! Уклоняйся и стреляй по большому кораблю!"}
    else completeLevel("Все волны отражены! Ты защитил галактику.");
   }}
  }
 }
 game.entities.forEach(e=>{
  e.y+=e.speed*dt*1.25;e.x+=Math.sin(game.tick*.025+e.phase)*.28*dt;
  const x=e.x,y=e.y,colors=["#ff668e","#ffb83f","#62e6d0"],col=colors[e.kind];
  c.save();c.translate(x,y);c.shadowColor=col;c.shadowBlur=20;c.fillStyle=col;c.beginPath();c.moveTo(-35,4);c.lineTo(-57,20);c.lineTo(-43,-7);c.lineTo(-28,-17);c.lineTo(0,-28);c.lineTo(28,-17);c.lineTo(43,-7);c.lineTo(57,20);c.lineTo(35,4);c.quadraticCurveTo(0,36,-35,4);c.fill();
  c.shadowBlur=0;c.fillStyle="#eafaff";c.beginPath();c.ellipse(0,-9,20,13,0,Math.PI,Math.PI*2);c.fill();c.fillStyle="#4d3d9e";c.beginPath();c.ellipse(0,-8,12,7,0,Math.PI,Math.PI*2);c.fill();c.fillStyle="#fff2a6";for(let k=-1;k<=1;k++){c.beginPath();c.arc(k*23,9,4,0,Math.PI*2);c.fill()}c.restore();
  if(e.y>825&&!e.passed){e.passed=true;game.lives--;if(game.lives<=0)loseLife(true)}
 });
 game.bullets=game.bullets||[];
 game.bullets.forEach(b=>{b.y-=17*dt;c.save();c.shadowColor="#7df8ff";c.shadowBlur=16;rect(c,b.x-5,b.y-20,10,34,"#9effff",5);c.restore()});
 game.bullets=game.bullets.filter(b=>b.y>0);
 game.entities=game.entities.filter(e=>{
  const hit=game.bullets.find(b=>Math.abs(b.x-e.x)<58&&Math.abs(b.y-e.y)<42);
  if(hit){game.bullets.splice(game.bullets.indexOf(hit),1);game.score+=10;game.kills++;return false}
  return e.y<940;
 });
 if(game.boss){
  const b=game.boss;b.phase+=dt*.035;b.x=400+Math.sin(b.phase)*245;
  c.save();c.translate(b.x,b.y);c.shadowColor="#ff4e9c";c.shadowBlur=42;c.fillStyle="#a63be8";c.beginPath();c.moveTo(-155,12);c.lineTo(-205,62);c.lineTo(-130,46);c.lineTo(-88,88);c.lineTo(0,68);c.lineTo(88,88);c.lineTo(130,46);c.lineTo(205,62);c.lineTo(155,12);c.quadraticCurveTo(0,-108,-155,12);c.fill();
  c.shadowBlur=0;c.fillStyle="#ff8fca";c.beginPath();c.ellipse(0,-22,78,43,0,Math.PI,Math.PI*2);c.fill();c.fillStyle="#442c91";c.beginPath();c.ellipse(0,-20,52,27,0,Math.PI,Math.PI*2);c.fill();c.fillStyle="#fff18b";for(let x=-105;x<=105;x+=70){c.beginPath();c.arc(x,38,11,0,Math.PI*2);c.fill()}c.restore();
  const hit=game.bullets.findIndex(q=>Math.abs(q.x-b.x)<170&&Math.abs(q.y-b.y)<100);
  if(hit>=0){game.bullets.splice(hit,1);b.hp--;game.score+=15}
  rect(c,190,62,420,16,"#ffffff55",8);rect(c,190,62,420*Math.max(0,b.hp/b.maxHp),16,"#ff5c9e",8);
  c.fillStyle="#fff";c.font="bold 22px sans-serif";c.textAlign="center";c.fillText("БОСС",400,48);c.textAlign="start";
  if(b.hp<=0){game.boss=null;completeLevel("Босс повержен! Галактика спасена!")}
 }
 const px=game.player.x*80+40,py=820;c.save();c.translate(px,py);c.shadowColor="#64efff";c.shadowBlur=24;
 c.fillStyle="#d8f7ff";c.beginPath();c.moveTo(0,-58);c.lineTo(34,25);c.lineTo(15,18);c.lineTo(0,30);c.lineTo(-15,18);c.lineTo(-34,25);c.closePath();c.fill();c.shadowBlur=0;
 c.fillStyle="#397be8";c.beginPath();c.moveTo(0,-43);c.lineTo(15,12);c.lineTo(0,5);c.lineTo(-15,12);c.closePath();c.fill();c.fillStyle="#8df7ff";c.beginPath();c.ellipse(0,-17,9,17,0,0,Math.PI*2);c.fill();c.fillStyle="#ffcf65";c.beginPath();c.moveTo(-12,22);c.lineTo(0,48+Math.sin(game.tick*.6)*7);c.lineTo(12,22);c.closePath();c.fill();c.fillStyle="#ff6c8b";c.beginPath();c.moveTo(-23,18);c.lineTo(-29,39);c.lineTo(-12,25);c.closePath();c.fill();c.beginPath();c.moveTo(23,18);c.lineTo(29,39);c.lineTo(12,25);c.closePath();c.fill();c.restore();
}
function drawJumper(c,dt){
 const level=game.level,target=game.targetMeters||level*250;
 const bg=c.createLinearGradient(0,0,0,900);
 bg.addColorStop(0,"#70dcff");bg.addColorStop(.52,"#a7e9ff");bg.addColorStop(1,"#e4d8ff");
 c.fillStyle=bg;c.fillRect(0,0,800,900);
 // Clouds and distant scenery
 c.fillStyle="#ffffff55";
 for(let i=0;i<5;i++){const x=((i*193-game.elapsed*.22)%1000+1000)%1000-100;c.beginPath();c.ellipse(x,145+(i%3)*95,62,19,0,0,Math.PI*2);c.ellipse(x+35,137+(i%3)*95,38,25,0,0,Math.PI*2);c.fill()}
 c.fillStyle="#ffffff24";for(let x=35;x<800;x+=100){c.beginPath();c.arc(x,((x*7+game.elapsed*1.4)%980),3+(x%4),0,Math.PI*2);c.fill()}
 const p=game.player;
 // Timed traps pulse on/off. Falling platforms keep accelerating once triggered.
 game.platforms.forEach(pl=>{
  if(pl.type==="moving"&&!pl.triggered){pl.x+=Math.sin(game.elapsed*.035+pl.phase)*.012*dt;pl.x=Math.max(.05,Math.min(7.45,pl.x))}
  if(pl.type==="falling"&&pl.triggered){pl.fallSpeed=Math.min(9,(pl.fallSpeed||0)+.32*dt);pl.y+=pl.fallSpeed*dt}
 });
 const gravity=.27;
 const oldBottom=p.y+58;
 p.vy+=gravity*dt;p.y+=p.vy*dt;
 let landed=null;
 if(p.vy>0){
  game.platforms.forEach(pl=>{
   if(pl.triggered&&pl.type==="falling")return;
   const px=pl.x*100,pw=pl.w*100;
   const crossed=oldBottom<=pl.y+5&&p.y+58>=pl.y;
   const overlaps=p.x*100+57>px&&p.x*100+13<px+pw;
   if(crossed&&overlaps&&(!landed||pl.y<landed.y))landed=pl;
  });
 }
 if(landed){
  if(landed.type==="spikes"){loseLife(true);return}
  const timedActive=landed.type==="timed"&&((game.elapsed+landed.phase*20)%150)<92;
  if(timedActive){loseLife(true);return}
  p.y=landed.y-58;p.vy=landed.type==="spring"?-15.2:-10.8-level*.055;
  game.score+=landed.type==="spring"?15:5;
  if(landed.type==="falling"){landed.triggered=true;landed.fallSpeed=1.5}
 }
 // Camera tracks the highest point reached; world scrolls down as the hero climbs.
 if(p.y<350){
  const shift=350-p.y;p.y=350;game.camera+=shift;game.score+=Math.floor(shift*.035);
  game.platforms.forEach(pl=>pl.y+=shift);
  game.stars.forEach(st=>st.y+=shift);
 }
 // Recycle platforms above the screen and create varied, readable hazards.
 game.platforms.forEach(pl=>{
  if(pl.y>940){
   const top=Math.min(...game.platforms.map(q=>q.y));
   pl.y=top-(105+Math.random()*34);pl.x=Math.random()*7.05;pl.w=1.15+Math.random()*.5;
   const r=Math.random();
   pl.type=r<.14?"falling":r<.28?"spikes":r<.42?"timed":r<.55?"moving":"normal";
   pl.phase=Math.random()*6;pl.triggered=false;pl.fallSpeed=0;
  }
 });
 // Collectible stars
 if(game.stars.length<3&&Math.random()<.018*dt){const pl=game.platforms[Math.floor(Math.random()*game.platforms.length)];game.stars.push({x:Math.max(25,Math.min(755,pl.x*100+pl.w*50)),y:pl.y-52,r:13})}
 game.stars=game.stars.filter(st=>{
  if(Math.hypot(p.x*100+35-st.x,p.y+30-st.y)<48){game.score+=25;return false}return st.y<960
 });
 // Trap contact check: active spike strips are dangerous even when the hero brushes past.
 for(const pl of game.platforms){
  if(pl.type!=="spikes"&&pl.type!=="timed")continue;
  const active=pl.type==="spikes"||((game.elapsed+pl.phase*20)%150)<92;
  if(active&&p.x*100+52>pl.x*100+5&&p.x*100+18<(pl.x+pl.w)*100-5&&p.y+53>pl.y-28&&p.y+8<pl.y+8){loseLife(true);return}
 }
 // Platforms with distinct visual language.
 game.platforms.forEach(pl=>{
  const x=pl.x*100,y=pl.y,w=pl.w*100;
  if(pl.type==="falling"&&pl.triggered){c.save();c.translate(0,Math.sin(game.elapsed*.8)*2);c.restore()}
  const color=pl.type==="spring"?"#ffb83e":pl.type==="moving"?"#35b9e8":pl.type==="falling"?"#d99a62":pl.type==="spikes"?"#8792a8":pl.type==="timed"?"#9b7be8":"#42c982";
  rect(c,x,y+8,w,18,"#287f9a55",9);rect(c,x,y,w,19,color,10);
  rect(c,x+8,y+2,w-16,5,"#ffffff9a",3);
  if(pl.type==="falling"){
   c.strokeStyle="#8b573b";c.lineWidth=4;c.beginPath();c.moveTo(x+w*.28,y+7);c.lineTo(x+w*.42,y+16);c.lineTo(x+w*.52,y+6);c.lineTo(x+w*.7,y+16);c.stroke();
   if(pl.triggered){c.fillStyle="#fff";c.font="bold 17px system-ui";c.fillText("↓",x+w/2-5,y-9)}
  }
  if(pl.type==="spikes"||pl.type==="timed"){
   const active=pl.type==="spikes"||((game.elapsed+pl.phase*20)%150)<92;
   if(active){
    c.fillStyle=pl.type==="spikes"?"#f04d63":"#7a4de0";
    for(let sx=x+8;sx<x+w-7;sx+=22){c.beginPath();c.moveTo(sx,y+2);c.lineTo(sx+10,y-25);c.lineTo(sx+20,y+2);c.closePath();c.fill()}
   }else if(pl.type==="timed"){
    c.fillStyle="#ffffffcc";c.font="bold 15px system-ui";c.fillText("…",x+w/2-5,y-6)
   }
  }
  if(pl.type==="moving"){for(let k=0;k<3;k++){c.fillStyle="#ffffffb8";c.beginPath();c.arc(x+w*.35+k*17,y+10,3,0,Math.PI*2);c.fill()}}
  if(pl.type==="spring"){rect(c,x+w*.38,y-9,w*.24,10,"#fff0a0",5);for(let k=0;k<3;k++)rect(c,x+w*.43+k*8,y-18,4,10,"#ff8d36",2)}
 });
 // Stars
 game.stars.forEach(st=>{
  c.save();c.translate(st.x,st.y);c.rotate(game.elapsed*.025);c.fillStyle="#fff16a";c.strokeStyle="#ffb52e";c.lineWidth=4;c.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:17;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
  c.closePath();c.fill();c.stroke();c.restore();
 });
 // Little jumper character
 const x=p.x*100+35,y=p.y+29;
 c.save();c.translate(x,y);c.rotate(Math.max(-.18,Math.min(.18,p.vy*.012)));
 c.fillStyle="#315b9d55";c.beginPath();c.ellipse(0,32,29,8,0,0,Math.PI*2);c.fill();
 const body=c.createLinearGradient(-25,-25,25,28);body.addColorStop(0,"#fff27d");body.addColorStop(.55,"#ffbd52");body.addColorStop(1,"#ff8a65");
 c.fillStyle=body;c.beginPath();c.ellipse(0,0,25,29,0,0,Math.PI*2);c.fill();
 c.fillStyle="#fff";c.beginPath();c.arc(-9,-7,7,0,Math.PI*2);c.arc(9,-7,7,0,Math.PI*2);c.fill();
 c.fillStyle="#34466d";c.beginPath();c.arc(-7,-6,3.2,0,Math.PI*2);c.arc(11,-6,3.2,0,Math.PI*2);c.fill();
 c.strokeStyle="#a94d49";c.lineWidth=3;c.beginPath();c.arc(0,5,8,.15,Math.PI-.15);c.stroke();
 c.strokeStyle="#ff8a65";c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(-14,21);c.lineTo(-23,29);c.moveTo(14,21);c.lineTo(23,29);c.stroke();c.restore();
 // Height bar and round target
 const meters=Math.floor(game.camera/10),progress=Math.min(1,meters/target);
 rect(c,18,18,225,48,"#ffffffdd",16);
 c.fillStyle="#49658c";c.font="bold 20px system-ui";c.fillText("↑ "+meters+" / "+target+" м",32,49);
 rect(c,260,31,500,17,"#ffffff99",9);rect(c,260,31,500*progress,17,"#ffb84d",9);
 if(p.y>890){loseLife(true);return}
 if(meters>=target){completeLevel("Цель достигнута — "+target+" метров!")}
}
function drawFruit(c,dt){
 const l=game.level;
 // Bright orchard sky with soft sunbeams and a grassy catch zone
 const bg=c.createLinearGradient(0,0,800,900);
 bg.addColorStop(0,"#fff6a6");bg.addColorStop(.48,"#ffd0b0");bg.addColorStop(1,"#ffacd0");
 c.fillStyle=bg;c.fillRect(0,0,800,900);
 c.save();c.globalAlpha=.18;c.fillStyle="#fff";
 for(let i=0;i<7;i++){c.beginPath();c.moveTo(400,0);c.lineTo(i*145-40,900);c.lineTo(i*145+65,900);c.closePath();c.fill()}
 c.restore();
 // Decorative grass strip
 const ground=c.createLinearGradient(0,770,0,900);ground.addColorStop(0,"#8ee77c");ground.addColorStop(1,"#3dbb83");
 c.fillStyle=ground;c.fillRect(0,770,800,130);
 c.fillStyle="#ffffff55";for(let x=15;x<800;x+=42){c.beginPath();c.arc(x,785+(x%4)*3,3,0,Math.PI*2);c.fill()}
 // The round starts gently; falling speed and spawn rate rise as fruit is caught.
 const pace=Math.min(1,game.fruitsCaught/Math.max(1,game.fruitTarget));
 const fallSpeed=.92+Math.min(1.75,game.elapsed*.006)+pace*.45;
 const spawnDelay=Math.max(27,68-game.elapsed*.055-pace*12);
 game.spawn=(game.spawn??0)-dt;
 if(game.spawn<=0&&game.fruitsCaught<game.fruitTarget){
  const roll=Math.random();
  game.entities.push({x:48+Math.random()*704,y:-45,bomb:roll<.17,speed:fallSpeed,spin:Math.random()*6.28,size:1});
  game.spawn=spawnDelay;
 }
 // Fruit and bombs: custom vector artwork, not emoji glyphs
 game.entities.forEach(e=>{
  e.y+=e.speed*dt*2.1;e.spin+=.035*dt;
  c.save();c.translate(e.x,e.y);c.rotate(Math.sin(e.spin)*.12);
  if(e.bomb){
   c.shadowColor="#51334e";c.shadowBlur=13;
   const g=c.createRadialGradient(-9,-12,3,0,0,28);g.addColorStop(0,"#596276");g.addColorStop(.55,"#252d43");g.addColorStop(1,"#101827");
   c.fillStyle=g;c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fill();
   c.shadowBlur=0;c.strokeStyle="#ffd16b";c.lineWidth=6;c.beginPath();c.moveTo(7,-21);c.quadraticCurveTo(12,-39,25,-34);c.stroke();
   c.fillStyle="#fff0a6";c.beginPath();c.arc(26,-35,5,0,Math.PI*2);c.fill();
   c.fillStyle="#fff";c.beginPath();c.arc(-8,-9,5,0,Math.PI*2);c.fill();
  }else{
   const colors=["#ff526b","#ff9b35","#a65be8","#ffcf38"];
   const color=colors[Math.floor((e.x+e.y)%colors.length)];
   c.shadowColor=color;c.shadowBlur=17;
   const g=c.createRadialGradient(-10,-13,3,0,0,29);g.addColorStop(0,"#fff4c5");g.addColorStop(.35,color);g.addColorStop(1,"#c92e63");
   c.fillStyle=g;c.beginPath();c.ellipse(0,2,23,27,0,0,Math.PI*2);c.fill();
   c.shadowBlur=0;c.strokeStyle="#81502b";c.lineWidth=5;c.beginPath();c.moveTo(0,-22);c.lineTo(3,-34);c.stroke();
   c.fillStyle="#43bd69";c.beginPath();c.ellipse(14,-29,12,6,-.5,0,Math.PI*2);c.fill();
   c.fillStyle="#ffffffaa";c.beginPath();c.ellipse(-9,-9,6,10,-.45,0,Math.PI*2);c.fill();
  }
  c.restore();
 });
 // Catching logic: basket has a generous, visible opening
 const center=50+game.player.x*100;
 game.entities=game.entities.filter(e=>{
  if(e.y>745&&e.y<850&&Math.abs(e.x-center)<82){
   if(e.bomb)loseLife();else {game.score+=10;game.fruitsCaught++}
   return false;
  }
  if(e.y>=900){
   if(!e.bomb){game.missed++;if(game.missed>5){loseLife(true);return false}}
   return false;
  }
  return true;
 });
 const caughtLabel=$q("#arcade-fruit-count"),missedLabel=$q("#arcade-fruit-missed");
 if(caughtLabel)caughtLabel.textContent=game.fruitsCaught+"/"+game.fruitTarget;
 if(missedLabel)missedLabel.textContent=game.missed+"/5";
 // Polished woven basket with curved handle, rim, body and colorful weave
 c.save();c.translate(center,0);
 c.lineCap="round";c.lineJoin="round";
 c.strokeStyle="#9a552e";c.lineWidth=17;c.beginPath();c.moveTo(-55,823);c.quadraticCurveTo(-52,765,0,765);c.quadraticCurveTo(52,765,55,823);c.stroke();
 c.strokeStyle="#f8c77b";c.lineWidth=8;c.beginPath();c.moveTo(-50,821);c.quadraticCurveTo(-47,775,0,775);c.quadraticCurveTo(47,775,50,821);c.stroke();
 const basket=c.createLinearGradient(0,790,0,875);basket.addColorStop(0,"#f7c477");basket.addColorStop(.5,"#c77b3e");basket.addColorStop(1,"#8e4c2d");
 c.fillStyle=basket;c.beginPath();c.moveTo(-76,805);c.quadraticCurveTo(-69,868,-52,879);c.quadraticCurveTo(0,895,52,879);c.quadraticCurveTo(69,868,76,805);c.closePath();c.fill();
 c.save();c.beginPath();c.moveTo(-76,805);c.quadraticCurveTo(-69,868,-52,879);c.quadraticCurveTo(0,895,52,879);c.quadraticCurveTo(69,868,76,805);c.closePath();c.clip();
 for(let y=815;y<890;y+=17){c.strokeStyle=y%2?"#ffe0a0":"#9c592f";c.lineWidth=7;c.beginPath();c.moveTo(-85,y);c.lineTo(85,y+5);c.stroke()}
 for(let x=-62;x<=62;x+=19){c.strokeStyle="#f9d18b";c.lineWidth=6;c.beginPath();c.moveTo(x,800);c.lineTo(x+9,900);c.stroke()}
 c.restore();
 c.strokeStyle="#ffe0a0";c.lineWidth=12;c.beginPath();c.ellipse(0,808,75,17,0,0,Math.PI*2);c.stroke();
 c.strokeStyle="#9a552e";c.lineWidth=5;c.beginPath();c.ellipse(0,808,75,17,0,0,Math.PI*2);c.stroke();
 c.restore();
 if(game.lives<=0)loseLife(true);
 if(game.fruitsCaught>=game.fruitTarget)completeLevel("Собрано "+game.fruitTarget+" фруктов!");
}
function drawRaceCar(c,x,y,color,player=false,phase=0){
 const w=112,h=174;
 c.save();c.translate(x,y);
 // Soft shadow and four chunky tires
 c.fillStyle="#18253b55";c.beginPath();c.ellipse(w/2+5,h/2+8,62,91,0,0,Math.PI*2);c.fill();
 rect(c,-5,28,22,43,"#202a3b",8);rect(c,w-17,28,22,43,"#202a3b",8);
 rect(c,-5,111,22,43,"#202a3b",8);rect(c,w-17,111,22,43,"#202a3b",8);
 // Main sculpted chassis
 const body=c.createLinearGradient(0,0,w,0);body.addColorStop(0,"#26364e");body.addColorStop(.18,color);body.addColorStop(.52,player?"#ffffff55":"#ffffff35");body.addColorStop(.82,color);body.addColorStop(1,"#26364e");
 c.fillStyle=body;c.beginPath();c.moveTo(w*.28,5);c.quadraticCurveTo(w*.5,-5,w*.72,5);c.lineTo(w*.94,38);c.quadraticCurveTo(w,58,w*.94,139);c.quadraticCurveTo(w*.88,165,w*.68,170);c.lineTo(w*.32,170);c.quadraticCurveTo(w*.12,165,w*.06,139);c.quadraticCurveTo(0,58,w*.06,38);c.closePath();c.fill();
 // Front hood and rear bumper details
 rect(c,w*.2,13,w*.6,35,player?"#ffffff40":"#ffffff30",14);
 rect(c,w*.13,139,w*.74,10,"#26364e",5);
 // Panoramic front and rear windows
 const glass=c.createLinearGradient(0,43,0,125);glass.addColorStop(0,"#dffaff");glass.addColorStop(.55,"#7eb8d5");glass.addColorStop(1,"#315b83");
 c.fillStyle=glass;c.beginPath();c.moveTo(w*.2,48);c.quadraticCurveTo(w*.5,38,w*.8,48);c.lineTo(w*.77,91);c.quadraticCurveTo(w*.5,103,w*.23,91);c.closePath();c.fill();
 c.fillStyle="#c9f5ff";c.beginPath();c.moveTo(w*.24,111);c.lineTo(w*.76,111);c.lineTo(w*.7,135);c.lineTo(w*.3,135);c.closePath();c.fill();
 // Roof center stripe and reflections
 rect(c,w*.47,49,w*.06,84,"#ffffff65",3);
 rect(c,w*.16,57,5,31,"#ffffff70",3);
 // Bright headlights, tail lights and racing trim
 rect(c,w*.08,7,w*.23,10,"#fff7bd",5);rect(c,w*.69,7,w*.23,10,"#fff7bd",5);
 rect(c,w*.08,153,w*.22,9,"#ff405f",4);rect(c,w*.7,153,w*.22,9,"#ff405f",4);
 if(player){rect(c,w*.43,4,w*.14,14,"#ffffff",5);rect(c,w*.43,158,w*.14,8,"#ffe66d",4)}
 c.restore();
}
function drawRaceStripe(c,y,label){
 // Black-and-white chequered strip spanning all three lanes
 c.save();c.shadowColor="#10182799";c.shadowBlur=14;
 for(let row=0;row<2;row++)for(let col=0;col<12;col++){
  c.fillStyle=(row+col)%2===0?"#ffffff":"#182235";
  c.fillRect(110+col*(580/12),y+row*20,580/12+1,20);
 }
 c.shadowBlur=0;c.fillStyle="#ffffff";c.font="900 30px system-ui, sans-serif";c.textAlign="center";c.shadowColor="#172238";c.shadowBlur=5;c.fillText(label,400,y-12);c.restore();
}
function drawRacing(c,dt){
 const l=game.level,speedFactor=game.accelHeld?1.48:game.brakeHeld?.62:1;
 const bg=c.createLinearGradient(0,0,800,900);bg.addColorStop(0,"#a8f477");bg.addColorStop(.55,"#51d99d");bg.addColorStop(1,"#22b9b9");c.fillStyle=bg;c.fillRect(0,0,800,900);
 rect(c,92,0,616,900,"#dce8a0",0);rect(c,110,0,580,900,"#35435a",0);rect(c,110,0,12,900,"#f8d66d",0);rect(c,678,0,12,900,"#f8d66d",0);
 game.roadOffset=(game.roadOffset||0)+dt*(5+l*.25)*speedFactor;
 c.setLineDash([48,38]);c.lineDashOffset=-game.roadOffset%86;c.strokeStyle="#ffffffd9";c.lineWidth=7;c.beginPath();c.moveTo(303,0);c.lineTo(303,900);c.moveTo(496,0);c.lineTo(496,900);c.stroke();c.setLineDash([]);
 for(let i=0;i<9;i++){const yy=((i*125+game.roadOffset*1.7)%1020)-80;rect(c,45,yy,28,48,"#ffffffa8",8);rect(c,727,yy,28,48,"#ffffffa8",8);rect(c,52,yy+8,14,32,"#ff9c4a",5);rect(c,734,yy+8,14,32,"#ff9c4a",5)}
 const playerX=150+game.player.x*193;
 if(!game.raceStarted){
  drawRaceStripe(c,game.startLineY,"СТАРТ");game.raceCountdown-=dt;const number=Math.ceil(Math.max(0,game.raceCountdown)/60);
  if(game.raceCountdown<=0){game.raceStarted=true;game.raceGoTimer=42}
  c.save();c.fillStyle="#111b32bb";c.beginPath();c.roundRect(245,270,310,190,32);c.fill();c.textAlign="center";c.fillStyle="#fff";c.font="900 112px system-ui, sans-serif";c.fillText(number>0?String(number):"ПОЕХАЛИ!",400,number>0?400:385);c.font="700 25px system-ui, sans-serif";c.fillStyle="#ffe68b";c.fillText("ПРИГОТОВЬСЯ К ГОНКЕ",400,430);c.restore();
 }else if(!game.raceFinished){
  if(game.raceGoTimer>0)game.raceGoTimer-=dt;
  if(game.startLineY<900){game.startLineY+=dt*12*speedFactor;if(game.startLineY<900)drawRaceStripe(c,game.startLineY,"СТАРТ")}
  game.spawn-=dt;
  // A generous distance between rivals; never spawn directly in the player's lane.
  const approachBusy=game.entities.some(e=>e.y<180&&e.y>-360);
  if(game.spawn<=0&&!approachBusy){
   const safeLanes=[0,1,2].filter(lane=>lane!==game.player.x),lane=safeLanes[Math.floor(Math.random()*safeLanes.length)];
   game.entities.push({lane,y:-190,speed:1.35+l*.045,color:["#ff5268","#ffb52e","#6d7cff","#ac63e8","#24c99a"][Math.floor(Math.random()*5)]});
   game.spawn=125/speedFactor;
  }
  game.entities.forEach(e=>{e.y+=e.speed*dt*2.15*speedFactor;drawRaceCar(c,150+e.lane*193,e.y,e.color,false,e.y)});
  // Only register a hit when the two car bodies physically overlap.
  const hit=game.entities.find(e=>e.lane===game.player.x&&e.y<790&&e.y+174>630);
  if(hit){game.entities=game.entities.filter(e=>e!==hit);loseLife();if(game.over)return}
  game.entities=game.entities.filter(e=>{if(e.y>930){game.score+=5;game.passedCars++;return false}return true});
  if(game.passedCars>=game.raceTarget){game.raceFinished=true;game.finishLineY=-180;game.entities=[];game.spawn=99999;game.accelHeld=false;game.brakeHeld=false}
 }else{
  game.finishLineY+=dt*12*speedFactor;drawRaceStripe(c,game.finishLineY,"ФИНИШ!");
  if(game.finishLineY>=650){completeLevel("Финиш! Ты обогнал "+game.passedCars+" машин и пересёк финишную линию!");return}
 }
 drawRaceCar(c,playerX,700,"#2878ff",true,game.elapsed||0);
 if(game.raceGoTimer>0&&game.raceStarted){c.save();c.textAlign="center";c.font="900 58px system-ui, sans-serif";c.fillStyle="#fff27b";c.shadowColor="#172238";c.shadowBlur=12;c.fillText("ПОЕХАЛИ!",400,220);c.restore()}
 c.save();c.textAlign="center";c.font="bold 22px system-ui";c.fillStyle="#ffffff";c.shadowColor="#18243a";c.shadowBlur=5;c.fillText(game.accelHeld?"РАЗГОН":game.brakeHeld?"ТОРМОЗ":"СКОРОСТЬ",400,875);c.restore();
}

function completeLevel(msg){
 if(game.done||game.over)return;game.done=true;cancelAnimationFrame(raf);const next=Math.min(30,game.level+1);if(game.level<30)save(current,next);localStorage.setItem("mogu-arcade-best-"+current,String(Math.max(best(current),game.score)));
 const finished=game.level>=30;
 const el=$q("#arcade-message");if(el)el.innerHTML='<div class="arcade-overlay"><div class="arcade-dialog"><div class="arcade-trophy">🏆</div><h2>'+(finished?"Все 30 уровней пройдены!": "Уровень "+game.level+" пройден!")+'</h2><p>'+msg+'</p><button class="arcade-main-btn" data-arcade-next="'+(finished?"hub":next)+'">'+(finished?"К играм":"Следующий уровень →")+'</button></div></div>';
}
function loseLife(final=false){
 if(game.done||game.over)return;
 if(!final&&game.lives>1){game.lives--;const el=$q("#arcade-hint");if(el)el.textContent="Осторожно! Осталось жизней: "+game.lives;return}
 game.over=true;cancelAnimationFrame(raf);const el=$q("#arcade-message");if(el)el.innerHTML='<div class="arcade-overlay"><div class="arcade-dialog"><div class="arcade-trophy">💛</div><h2>Попробуем ещё?</h2><p>Ты набрал '+game.score+' очков. Каждая попытка помогает стать лучше!</p><button class="arcade-main-btn" data-arcade-restart>Повторить уровень</button><button class="soft-button" data-arcade-back>К играм</button></div></div>';
}
function act(dir){
 if(!game||current==="2048"||game.done||game.over)return;
 if(current==="frog"){if(dir==="left")game.player.x=Math.max(0,game.player.x-1);if(dir==="right")game.player.x=Math.min(9,game.player.x+1);if(dir==="up")game.player.y=Math.max(0,game.player.y-1);if(dir==="down")game.player.y=Math.min(9,game.player.y+1)}
 if(current==="snake"){if(["left","right","up","down"].includes(dir)){const opposite={left:"right",right:"left",up:"down",down:"up"};if(!game.started){game.started=true;game.player.dir=dir;game.moveClock=0}else if(opposite[dir]!==game.player.dir)game.player.dir=dir}}
 if(current==="breakout"){if(dir==="left")game.paddle=Math.max(0,game.paddle-.65);if(dir==="right")game.paddle=Math.min(6.5,game.paddle+.65)}
 if(current==="space"){if(dir==="left")game.player.x=Math.max(0,game.player.x-.6);if(dir==="right")game.player.x=Math.min(9,game.player.x+.6)}
 if(current==="jumper"){if(dir==="up"&&game.player.vy>0)game.player.vy=-10;if(dir==="left")game.player.x=Math.max(0,game.player.x-.35);if(dir==="right")game.player.x=Math.min(7.2,game.player.x+.35)}
 if(current==="fruit"||current==="racing"){if(dir==="left")game.player.x=Math.max(0,game.player.x-1);if(dir==="right")game.player.x=Math.min(current==="racing"?2:7,game.player.x+1)}
}
function action(a){if(!game||game.done||game.over)return;if(a==="fire"&&current==="space")game.bullets.push({x:game.player.x*80+35,y:820});if(a==="jump"&&current==="jumper"&&game.player.vy>0)game.player.vy=-11.5}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-arcade-start],[data-arcade-back],[data-arcade-restart],[data-arcade-next],[data-game-dir],[data-game-action],[data-2048-dir]");
 if(!b)return;
 if(b.dataset.arcadeStart){e.preventDefault();e.stopImmediatePropagation();start(b.dataset.arcadeStart);return}
 if(b.hasAttribute("data-arcade-back")){e.preventDefault();e.stopImmediatePropagation();hub();return}
 if(b.hasAttribute("data-arcade-restart")){e.preventDefault();e.stopImmediatePropagation();start(current);return}
 if(b.dataset.arcadeNext){e.preventDefault();e.stopImmediatePropagation();if(b.dataset.arcadeNext==="hub")hub();else start(current,Number(b.dataset.arcadeNext));return}
 if(b.dataset.gameDir){e.preventDefault();e.stopImmediatePropagation();act(b.dataset.gameDir);return}
 if(b.dataset.gameAction){e.preventDefault();e.stopImmediatePropagation();action(b.dataset.gameAction);return}
 if(b.dataset["2048Dir"]){e.preventDefault();e.stopImmediatePropagation();move2048(b.dataset["2048Dir"]);return}
},true);
document.addEventListener("keydown",e=>{
 const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"," ":"fire"};
 if(map[e.key]){if(current){e.preventDefault();if(current==="2048")move2048(map[e.key]);else if(map[e.key]==="fire")action("fire");else act(map[e.key])}}
});
let swipeOrigin=null,canvasPointerId=null;
const activePointers=new Map();
function canvasPoint(e,canvas){const r=canvas.getBoundingClientRect();return {x:Math.max(0,Math.min(800,(e.clientX-r.left)/r.width*800)),y:Math.max(0,Math.min(900,(e.clientY-r.top)/r.height*900))}}
document.addEventListener("pointerdown",e=>{
 const raceControl=e.target.closest("[data-race-control]");
 if(raceControl&&current==="racing"&&game&&!game.done&&!game.over){
  const type=raceControl.dataset.raceControl;activePointers.set(e.pointerId,type);
  if(type==="accel")game.accelHeld=true;else game.brakeHeld=true;
  try{raceControl.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();return;
 }
 const fire=e.target.closest(".space-fire-btn");
 if(fire&&current==="space"&&game&&!game.done&&!game.over){
  activePointers.set(e.pointerId,"fire");game.fireHeld=true;
  try{fire.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();return;
 }
 const board=e.target.closest(".board-2048"),canvas=e.target.closest("#arcade-canvas");
 if(board||canvas){
  activePointers.set(e.pointerId,canvas?"canvas":"board");
  if(canvas){
   canvasPointerId=e.pointerId;
   swipeOrigin={x:e.clientX,y:e.clientY,target:canvas,point:canvasPoint(e,canvas),pointerId:e.pointerId};
   try{canvas.setPointerCapture(e.pointerId)}catch(_){}
   // iOS Safari may start text selection / callout during rapid taps.
   // The jumper uses taps as jump input, so consume the native gesture.
   if(current==="jumper")e.preventDefault();
  }else swipeOrigin={x:e.clientX,y:e.clientY,target:board,point:null,pointerId:e.pointerId};
 }
},{passive:false});
document.addEventListener("pointermove",e=>{
 const kind=activePointers.get(e.pointerId);
 if(kind!=="canvas"||!game||game.done||game.over)return;
 const canvas=$q("#arcade-canvas");if(!canvas)return;
 const p=canvasPoint(e,canvas);
 if(current==="breakout")game.paddle=Math.max(0,Math.min(6.5,p.x/100-.75));
 if(current==="fruit")game.player.x=Math.max(0,Math.min(7,p.x/100-.5));
 if(current==="space")game.player.x=Math.max(0,Math.min(9,p.x/80-.5));
 if(current==="jumper"){game.player.x=Math.max(0,Math.min(7.2,p.x/100-.35));game.player.face=game.player.x>=3.6?1:-1;}
},{passive:true});
function finishPointer(e){
 const kind=activePointers.get(e.pointerId);
 if(!kind)return;
 activePointers.delete(e.pointerId);
 if(kind==="accel"||kind==="brake"){
  if(kind==="accel")game.accelHeld=[...activePointers.values()].includes("accel");
  if(kind==="brake")game.brakeHeld=[...activePointers.values()].includes("brake");
  return;
 }
 if(kind==="fire"){game.fireHeld=[...activePointers.values()].includes("fire");return}
 if(!swipeOrigin||swipeOrigin.pointerId!==e.pointerId)return;
 const origin=swipeOrigin;swipeOrigin=null;if(canvasPointerId===e.pointerId)canvasPointerId=null;
 const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
 if(kind==="board"){
  if(Math.max(Math.abs(dx),Math.abs(dy))>=20){const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down");move2048(dir)}
  return;
 }
 if(!game||game.done||game.over)return;
 if(Math.max(Math.abs(dx),Math.abs(dy))>=22){
  const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down");
  if(current==="frog"||current==="snake")act(dir);
  else if(current==="jumper"&&dir==="up")action("jump");
  else if(current==="racing"&&(dir==="left"||dir==="right"))act(dir);
 }else{
  const p=origin.point;
  if(current==="space")action("fire");
  else if(current==="jumper")action("jump");
  else if(current==="frog"&&p){const px=game.player.x*80+40,py=game.player.y*100+50,ddx=p.x-px,ddy=p.y-py;act(Math.abs(ddx)>Math.abs(ddy)?(ddx<0?"left":"right"):(ddy<0?"up":"down"))}
  else if(current==="snake"&&p){const h=game.snake[0],ddx=p.x-(h.x*50+25),ddy=p.y-(h.y*50+25);act(Math.abs(ddx)>Math.abs(ddy)?(ddx<0?"left":"right"):(ddy<0?"up":"down"))}
  else if(current==="racing"&&p)game.player.x=Math.max(0,Math.min(2,Math.floor(p.x/800*3)));
 }
}
// Prevent iOS text selection, magnifier and context menu while tapping in Jumper.
document.addEventListener("selectstart",e=>{if(current==="jumper"&&e.target.closest(".arcade-shell"))e.preventDefault()});
document.addEventListener("contextmenu",e=>{if(current==="jumper"&&e.target.closest(".arcade-shell"))e.preventDefault()});
document.addEventListener("dblclick",e=>{if(current==="jumper"&&e.target.closest(".arcade-shell"))e.preventDefault()});
document.addEventListener("pointerup",finishPointer,{passive:true});
document.addEventListener("pointercancel",finishPointer,{passive:true});
window.addEventListener("resize",()=>{});
window.renderGames=hub;
})();
