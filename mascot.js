(()=>{"use strict";
const canvas=document.getElementById("mascot"),fallback=document.getElementById("mascot-fallback"),stage=document.getElementById("entrance"),enter=document.getElementById("enter"),skip=document.getElementById("skip"),replay=document.getElementById("replay"),greeting=document.getElementById("greeting"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const flight=document.getElementById("flight"),guide=document.getElementById("guide"),guideTip=document.getElementById("guide-tip"),toggle=document.getElementById("guide-toggle");
let active=false,closing=false,started=0,frame=0,autoTimer=0,greetTimer=0,yaw=0,targetYaw=0,pitch=0,targetPitch=0,mode="intro",guideVisible=true,lastClick=-10000,tipTimer=0;
function place(parent){parent.prepend(fallback,canvas)}
function run(){active=true;started=performance.now();if(gl){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}}
function showGuide(){mode="guide";place(guide);guide.hidden=!guideVisible;toggle.setAttribute("aria-pressed",String(guideVisible));toggle.textContent=guideVisible?"隐藏小符宝 / Hide guide":"显示小符宝 / Show guide";if(guideVisible)run();else{active=false;cancelAnimationFrame(frame)}}
toggle.addEventListener("click",()=>{guideVisible=!guideVisible;showGuide()});
function follow(e){if(mode!=="guide"||!guideVisible||e.pointerType==="touch"||reduced.matches)return;const w=guide.offsetWidth,h=guide.offsetHeight;const pad=10,desiredX=Math.max(pad,Math.min(innerWidth-w-pad,e.clientX+30)),desiredY=Math.max(pad,Math.min(innerHeight-h-pad,e.clientY+19)),baseX=innerWidth-w-parseFloat(getComputedStyle(guide).right||16),baseY=innerHeight-h-parseFloat(getComputedStyle(guide).bottom||25);guide.style.transform="translate("+(desiredX-baseX)+"px,"+(desiredY-baseY)+"px)";targetYaw=(e.clientX/innerWidth-.5)*.36;targetPitch=(e.clientY/innerHeight-.5)*.15;}
document.addEventListener("pointermove",follow,{passive:true});document.addEventListener("pointerdown",e=>{if(mode!=="guide"||!guideVisible||e.target.closest("#guide-toggle,#replay"))return;follow(e);lastClick=performance.now();guide.classList.remove("jump");void guide.offsetWidth;guide.classList.add("jump");guideTip.textContent=e.target.closest("a,button")?"跟我来 / Follow me":"嘿嘿 / Hi there!";guideTip.classList.add("on");clearTimeout(tipTimer);tipTimer=setTimeout(()=>guideTip.classList.remove("on"),1000);if(reduced.matches&&gl){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}},{passive:true});
window.addEventListener("resize",()=>{guide.style.transform="";if(active&&reduced.matches&&gl)frame=requestAnimationFrame(render)});
const seen=()=>{try{return localStorage.getItem("hu-entered")==="yes"}catch{return false}};
const mark=()=>{try{localStorage.setItem("hu-entered","yes")}catch{}};
function intro(){clearTimeout(autoTimer);clearTimeout(greetTimer);closing=false;mode="intro";guide.hidden=true;guide.style.transform="";place(flight);active=true;started=performance.now();stage.hidden=false;stage.classList.remove("opening");stage.classList.add("active");document.body.classList.add("intro-active");greeting.classList.remove("speak");greetTimer=setTimeout(()=>greeting.classList.add("speak"),reduced.matches?0:850);enter.focus({preventScroll:true});if(gl) {cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}}
function finish(instant){if(mode!=="intro"||!active||closing)return;closing=true;clearTimeout(autoTimer);clearTimeout(greetTimer);mark();greeting.classList.remove("speak");stage.classList.add("opening");const done=()=>{active=false;closing=false;stage.hidden=true;stage.classList.remove("active","opening");document.body.classList.remove("intro-active");cancelAnimationFrame(frame);document.getElementById("main").focus({preventScroll:true});showGuide()};if(instant||reduced.matches)done();else setTimeout(done,1550)}
enter.addEventListener("click",()=>finish(false));skip.addEventListener("click",()=>finish(true));replay.addEventListener("click",intro);document.addEventListener("keydown",e=>{if(active&&mode==="intro"&&e.key==="Escape")finish(true)});
stage.addEventListener("pointermove",e=>{if(reduced.matches||e.pointerType==="touch")return;const r=stage.getBoundingClientRect();targetYaw=(e.clientX/r.width-.5)*.34;targetPitch=(e.clientY/r.height-.5)*.12});stage.addEventListener("pointerleave",()=>{targetYaw=targetPitch=0});
let gl=null,program=null,uni={},count=0;const rgb=h=>h.match(/../g).map(x=>parseInt(x,16)/255);
function setup(){try{gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:"low-power"});if(!gl)return false;
const vert=`attribute vec3 aPos;attribute vec3 aNormal;uniform vec3 uCenter,uScale,uColor;uniform vec2 uAspect;uniform float uYaw,uPitch,uSpin,uBob,uSize;varying vec3 vNormal,vWorld;void main(){float cs=cos(uSpin),ss=sin(uSpin);mat3 rz=mat3(cs,ss,0.,-ss,cs,0.,0.,0.,1.);vec3 p=rz*(aPos*uScale)+uCenter;vec3 n=normalize(rz*(aNormal/uScale));float c=cos(uYaw),s=sin(uYaw);mat3 ry=mat3(c,0.,-s,0.,1.,0.,s,0.,c);float cp=cos(uPitch),sp=sin(uPitch);mat3 rx=mat3(1.,0.,0.,0.,cp,sp,0.,-sp,cp);p=rx*ry*p;n=rx*ry*n;vWorld=p;vNormal=n;p*=uSize;p.y+=uBob;gl_Position=vec4(p.x/uAspect.x,p.y/uAspect.y,-p.z/12.,1.);}`;
const frag=`precision mediump float;uniform vec3 uColor;uniform float uGloss,uFur,uOpacity;varying vec3 vNormal,vWorld;float noise(vec3 p){return fract(sin(dot(floor(p*170.),vec3(12.9898,78.233,39.425)))*43758.5453);}void main(){vec3 n=normalize(vNormal);vec3 l=normalize(vec3(-.55,.9,1.));float d=max(dot(n,l),0.);float rim=pow(1.-max(n.z,0.),2.);float spec=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),25.);float fuzz=(noise(vWorld)-.5)*uFur;vec3 col=uColor*(.55+.50*d+fuzz)+vec3(1.,.87,.64)*(spec*uGloss+.065*rim);gl_FragColor=vec4(col,uOpacity);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("link");gl.useProgram(program);
const vertices=[],normals=[],indices=[],lat=22,lon=30;
for(let i=0;i<=lat;i++){const th=Math.PI*i/lat;for(let j=0;j<=lon;j++){const ph=2*Math.PI*j/lon;const x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);vertices.push(x,y,z);normals.push(x,y,z)}}
for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){const a=i*(lon+1)+j,b=a+lon+1;indices.push(a,b,a+1,b,b+1,a+1)} count=indices.length;
function buffer(name,data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const location=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,3,gl.FLOAT,false,0,0)}buffer("aPos",vertices);buffer("aNormal",normals);
const ix=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ix);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
for(const k of ["Center","Scale","Color","Aspect","Yaw","Pitch","Spin","Bob","Size","Gloss","Fur","Opacity"])uni[k]=gl.getUniformLocation(program,"u"+k);
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);canvas.style.display="block";fallback.hidden=true;return true;
}catch(e){gl=null;canvas.style.display="none";fallback.hidden=false;return false}}
const red=rgb("ce251c"),redHi=rgb("ed5240"),gold=rgb("efab38"),goldHi=rgb("ffd776"),darkGold=rgb("b66a16"),cream=rgb("ffe0b4"),pink=rgb("f58e91"),deep=rgb("381711"),iris=rgb("a95911"),black=rgb("160e13"),white=rgb("fff5de"),seal=rgb("d52b1d"),cloud=rgb("fff0d7");
function sphere(x,y,z,sx,sy,sz,color,spin=0,gloss=.1,fur=.0){gl.uniform3f(uni.Center,x,y,z);gl.uniform3f(uni.Scale,sx,sy,sz);gl.uniform3fv(uni.Color,color);gl.uniform1f(uni.Spin,spin);gl.uniform1f(uni.Gloss,gloss);gl.uniform1f(uni.Fur,fur);gl.uniform1f(uni.Opacity,1);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)}
function tube(points,col,r=.035){for(let i=1;i<points.length;i++){let [a,b]=[points[i-1],points[i]],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);sphere((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,len/2+r,r,r,col,Math.atan2(dy,dx),.15,.08)}}
function draw(t){const clickAge=(performance.now()-lastClick)/1000,hop=clickAge<.55?Math.sin(clickAge/.55*Math.PI)*.21:0;const bob=reduced.matches?0:Math.sin(t*2.2)*.05+hop;const wave=reduced.matches?0:Math.sin(t*7.0)*.20*(t<4||clickAge<.8?1:.22);
const ramp=reduced.matches?1:Math.min(1,t*1.9);gl.uniform1f(uni.Size,.85+.15*ramp);gl.uniform1f(uni.Bob,bob-(1-ramp)*.25);
gl.uniform1f(uni.Yaw,yaw+(reduced.matches?0:Math.sin(t*.55)*.11));gl.uniform1f(uni.Pitch,pitch);
// Volumetric cloud: plush rounded lobes overlap to create a shallow platform.
sphere(0,-1.54,.08,1.39,.28,.70,cloud,0,.05,.035);
for(const [x,y,z,s] of [[-.94,-1.43,.2,.42],[-.53,-1.40,.34,.48],[.04,-1.48,.48,.55],[.61,-1.39,.32,.48],[1.02,-1.46,.12,.35]])sphere(x,y,z,s,.25,.41,cloud,0,.06,.03);
// Body, feet, paws and rounded three-horn headdress.
sphere(0,-.03,0,1.10,1.30,.82,red,0,.10,.16);
sphere(-.56,-1.04,.48,.40,.43,.40,redHi,-.17,.10,.13);sphere(.56,-1.04,.48,.40,.43,.40,redHi,.17,.10,.13);
for(const s of [-1,1]){sphere(s*.56,-1.10,.78,.27,.24,.12,cream,s*.14,.05,.11);sphere(s*.56,-1.12,.879,.13,.10,.035,pink);for(let j=-1;j<=1;j++)sphere(s*.56+j*.09,-.98,.86,.042,.045,.025,pink)}
for(const [x,y,sx,sy,spin] of [[-.60,.99,.25,.47,-.35],[0,1.24,.30,.53,0],[.60,.99,.25,.47,.35]]){sphere(x,y,-.06,sx,sy,.24,gold,spin,.16,.08);sphere(x+.015,y+.10,.105,sx*.76,sy*.58,.12,goldHi,spin,.08,.06)}
// Facial features have real z-depth: sockets, irises, pupils, highlights.
for(const s of [-1,1]){sphere(s*.43,.38,.692,.30,.35,.17,cream,0,.07,.06);sphere(s*.43,.38,.818,.263,.306,.13,deep,0,.43,0);sphere(s*.43,.332,.917,.206,.220,.07,iris,0,.70,0);sphere(s*.43,.394,.956,.169,(clickAge<.32?.145:.197),.05,black,0,.8,0);sphere(s*.43-.073,.474,.997,.064,.074,.023,white,0,.25,0);sphere(s*.43+.085,.291,.983,.023,.026,.012,goldHi,0,.15,0);sphere(s*.45,.82,.64,.17,.065,.065,goldHi,s*.15,.08,.11);sphere(s*.65,.02,.68,.219,.16,.095,pink,s*.12,.05,.12)}
sphere(0,.179,.814,.078,.051,.059,redHi,0,.13,.08);sphere(0,-.018,.824,(clickAge<.6?.198:.165),(clickAge<.6?.16:.135),.035,deep,0,.1,0);sphere(0,-.075,.855,.11,.061,.023,pink,0,.12,0);sphere(0,.071,.853,.058,.038,.02,cream,0,.1,0);
// Embroidered gold curls and luminous heart mark.
tube([[-.49,-.25,.76],[-.32,-.19,.79],[-.18,-.27,.804],[0,-.21,.828],[.18,-.27,.804],[.32,-.19,.79],[.49,-.25,.76]],goldHi,.038);
tube([[-.47,-.36,.762],[-.29,-.43,.804],[-.17,-.39,.82],[0,-.50,.834],[.19,-.39,.82],[.30,-.43,.804],[.47,-.36,.762]],gold,.037);
sphere(0,-.57,.806,.245,.25,.071,darkGold,0,.2,.0);sphere(0,-.55,.862,.213,.213,.05,gold,0,.24,.0);sphere(0,-.55,.899,.145,.152,.028,goldHi,0,.26,0);
tube([[.055,-.405,.935],[-.055,-.55,.94],[.043,-.55,.94],[-.035,-.685,.935]],red,.037);
tube([[-.52,-.72,.661],[-.37,-.79,.70],[-.15,-.76,.724],[0,-.84,.735],[.17,-.76,.724],[.37,-.79,.70],[.52,-.72,.661]],goldHi,.043);
tube([[-.36,-.91,.59],[-.15,-.94,.62],[.06,-.92,.625],[.26,-1.00,.58]],gold,.04);
// Right paw carries a rounded golden seal; left paw waves.
sphere(.88,-.27,.312,.35,.50,.33,redHi,-.45,.1,.15);sphere(.96,-.06,.57,.235,.24,.22,cream,-.2,.06,.12);
sphere(.92,.17,.77,.265,.29,.16,seal,-.17,.14,.035);sphere(.92,.17,.887,.211,.23,.035,goldHi,-.17,.12,0);sphere(.92,.17,.918,.166,.179,.021,seal,-.17,.1,0);
tube([[.80,.24,.94],[1.00,.24,.94],[1.00,.06,.94],[.91,.06,.94],[.91,.17,.94],[.83,.17,.94]],goldHi,.021);
sphere(-.89,-.12,.32,.36,.52,.32,redHi,.55+wave,.10,.15);sphere(-1.06,.13+wave,.61,.257,.255,.23,cream,.27+wave,.06,.12);
}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.8),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}const aspect=w/h;gl.uniform2f(uni.Aspect,aspect>1?2.0*aspect:2.0,aspect>1?2.0:2.0/aspect)}
function render(now){if(!active||!gl)return;resize();yaw+=(targetYaw-yaw)*.08;pitch+=(targetPitch-pitch)*.08;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(Math.max(0,(now-started)/1000));if(!reduced.matches)frame=requestAnimationFrame(render)}
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();cancelAnimationFrame(frame);gl=null;canvas.style.display="none";fallback.hidden=false});
setup();if(!seen())intro();else showGuide();
})();