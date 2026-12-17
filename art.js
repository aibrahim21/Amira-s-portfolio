const canvas=$('canvas'),g=canvas.getContext('2d'),panel=$('#settings'),gear=$('#gear')
const palettes={Prism:['#587ded','#209de0','#28ceca','#16eba9','#efbc3c','#ee6554','#b979fb'],Ocean:['#688dff','#19b8ed','#40ffdc','#0fbeaf'],Orchid:['#6566ee','#d980fa','#ff85b1'],Ember:['#f05a35','#ffb131','#ffe091']}
const specs={
 Vector:{Particles:[['Count',3100,100,6000,100],['Speed',1.05,.05,4,.05],['Size',1,.5,4,.1],['Opacity',.8,.1,1,.05],['Max age',2000,100,4000,100],['Fade rate',.08,.01,.25,.01]],'Flow geometry':[['Scale',.0038,.001,.01,.0001],['Evolution',.0004,0,.006,.0001],['Turbulence',.5,0,2,.1],['Detail',.5,0,1,.05],['Wind',2,0,5,.1],['Wind dir',0,0,360,1]],Mouse:[['Radius',120,10,300,5],['Force',4,0,10,.1]]},
 Voronoi:{Points:[['Count',72,10,140,1],['Speed',.6,.05,2,.05]],Appearance:[['Fill opacity',.4,0,1,.05],['Stroke opacity',.9,0,1,.05],['Stroke width',1.2,0,4,.1],['Color speed',1.4,0,4,.1],['Cell inset',4,0,18,1],['Shadow',0,0,18,1],['Opacity var',0,0,1,.05]]}
}
let mode='Vector',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,w,h,points=[],t=0,mouse=null,visible=true,colors=palettes.Prism
const state={Vector:{},Voronoi:{}}
function controls(){
 $('#mode').textContent=mode+' controls';$('#ranges').replaceChildren()
 for(const [name,items] of Object.entries(specs[mode])){
 const heading=document.createElement('h4');heading.textContent=name;$('#ranges').append(heading)
 for(const [key,start,min,max,step] of items){
 const label=document.createElement('label'),v=state[mode][key]??=start
 label.innerHTML=`<span>${key}</span><input aria-label="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"><output>${v}</output>`
 label.querySelector('input').oninput=e=>{state[mode][key]=+e.target.value;label.lastChild.value=e.target.value;if(key==='Count'||paused)restart()}
 $('#ranges').append(label)
 }}
 $('#clear').hidden=mode!=='Vector'
}
function hidePanel(){panel.hidden=true;gear.setAttribute('aria-expanded',false)}
gear.onclick=()=>{panel.hidden=!panel.hidden;gear.setAttribute('aria-expanded',!panel.hidden)}
$('#hide').onclick=hidePanel
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePanel()})
document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!e.target.closest('header'))hidePanel()})
for(const b of document.querySelectorAll('.modes button'))b.onclick=()=>{
 mode=b.textContent;for(const other of b.parentNode.children)other.setAttribute('aria-pressed',other===b)
 controls();restart();window.scrollTo(0,0)
}
$('#palette').onchange=e=>{colors=palettes[e.target.value];restart()}
$('#reset').onclick=()=>{state[mode]={};colors=palettes.Prism;$('#palette').value='Prism';controls();restart()}
$('#clear').onclick=()=>g.clearRect(0,0,w,h)
function pauseLabel(){$('#pause').textContent=paused?'Play':'Pause'}
$('#pause').onclick=()=>{paused=!paused;pauseLabel()}
canvas.parentNode.onpointermove=e=>{const b=canvas.getBoundingClientRect();mouse=[e.clientX-b.left,e.clientY-b.top]}
canvas.parentNode.onpointerleave=()=>mouse=null
function seed(){let a=Math.random()*6.283;return {x:Math.random()*w,y:Math.random()*h,dx:Math.cos(a),dy:Math.sin(a),age:Math.random()*state[mode]['Max age']||0}}
function restart(){
 g.clearRect(0,0,w,h)
 points=Array.from({length:state[mode].Count},seed)
 if(mode==='Vector')for(let i=0;i<19;i++)flow()
 else cells()
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(1.5,devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);restart()
}
function flow(){
 const s=state.Vector,batches=colors.map(()=>new Path2D()),a=s['Wind dir']*Math.PI/180
 g.globalAlpha=s['Fade rate'];g.fillStyle='#020c18';g.fillRect(0,0,w,h)
 let phase=t*s.Evolution*4
 for(const p of points){
 let x=p.x*s.Scale,y=p.y*s.Scale
 const angle=2.9*Math.sin(2.7*x+Math.cos(y*3+phase)+phase)+2.6*Math.cos(2.9*y-1.3*x-phase)+s.Turbulence*Math.sin(6*x+7*y+phase)+s.Detail*Math.cos(11*y-7*x)
 let dx=Math.cos(angle)*1.8+s.Wind*.49*Math.cos(a),dy=1.8*Math.sin(angle)+s.Wind*.49*Math.sin(a)
 if(mouse){const X=p.x-mouse[0],Y=p.y-mouse[1],d=Math.hypot(X,Y)||1
 if(d<s.Radius){const f=(1-d/s.Radius)*s.Force/d;dx-=Y*f;dy+=X*f}}
 const path=batches[Math.max(0,Math.min(colors.length-1,Math.floor(colors.length*(.86*p.x/w+.14*p.y/h))))]
 path.moveTo(p.x,p.y);p.x+=dx*s.Speed;p.y+=dy*s.Speed;path.lineTo(p.x,p.y)
 if(p.x<0||p.x>w||p.y<0||p.y>h||++p.age>s['Max age']||Math.random()<.004)Object.assign(p,seed(),{age:0})
 }
 g.globalAlpha=s.Opacity;g.lineWidth=s.Size
 batches.forEach((path,i)=>{g.strokeStyle=colors[i];g.stroke(path)})
 g.globalAlpha=1
}
// Clip each cell at the perpendicular bisectors between its seed and all other seeds.
function cells(){
 const s=state.Voronoi
 g.clearRect(0,0,w,h)
 for(const p of points){
 p.x+=p.dx*s.Speed;p.y+=p.dy*s.Speed
 if(p.x<0||p.x>w)p.dx*=-1
 if(p.y<0||p.y>h)p.dy*=-1
 }
 const seeds=mouse?[...points,{x:mouse[0],y:mouse[1]}]:points
 for(const [i,p] of seeds.entries()){
 let poly=[[0,0],[w,0],[w,h],[0,h]]
 for(const q of seeds){
 if(p===q||!poly.length)continue
 const dx=q.x-p.x,dy=q.y-p.y,c=(dx*(q.x+p.x)+dy*(q.y+p.y))/2-s['Cell inset']*Math.hypot(dx,dy)/2
 let out=[],A=poly.at(-1),u=dx*A[0]+dy*A[1]-c
 for(const B of poly){
 const v=dx*B[0]+dy*B[1]-c
 if((u<=0)!==(v<=0)){let f=u/(u-v);out.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f])}
 if(v<=0)out.push(B)
 A=B;u=v
 }
 poly=out
 }
 const color=colors[Math.min(colors.length-1,Math.floor((.5+.499*Math.sin(i*37+t*.004*s['Color speed']))*colors.length))]
 g.beginPath();for(const pt of poly)g.lineTo(...pt);g.closePath()
 g.shadowBlur=s.Shadow;g.shadowColor=color;g.fillStyle=g.strokeStyle=color
 g.globalAlpha=s['Fill opacity']*(1-s['Opacity var']*(.5+.5*Math.sin(i*4)));g.fill()
 if(s['Stroke width']){g.globalAlpha=s['Stroke opacity'];g.lineWidth=s['Stroke width'];g.stroke()}
 }
 g.shadowBlur=0;g.globalAlpha=1
}
let last=0
function tick(time){
 if(visible&&!paused&&!dialog.open&&time-last>23){last=time;t++;mode==='Vector'?flow():cells()}
 requestAnimationFrame(tick)
}
controls();pauseLabel();new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(canvas)
requestAnimationFrame(tick)
