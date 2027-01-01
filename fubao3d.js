import * as THREE from 'three';
// Reusable 3D scene. Controller supplies a locomotion pose; no DOM or navigation state here.
const TAU=Math.PI*2;
export function createFubao(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(33,1,.1,40);
  camera.position.set(0,.3,7.7);camera.lookAt(0,.30,0);
  const hemi=new THREE.HemisphereLight(0xfff4dd,0x947261,2.0);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffedcd,2.55);key.position.set(-3.5,6,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0xebf2ff,1.05);fill.position.set(4,2,3);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffc772,1.3);rim.position.set(1,3,-4);scene.add(rim);
  const rig=new THREE.Group();scene.add(rig);const bodyRoot=new THREE.Group();rig.add(bodyRoot);
  const sphereG=new THREE.SphereGeometry(1,36,24);
  let seed=20270101;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=128;let cx=texCanvas.getContext('2d');const data=cx.createImageData(128,128);
  for(let i=0;i<data.data.length;i+=4){const v=112+rand()*95;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255}cx.putImageData(data,0,0);
  const bump=new THREE.CanvasTexture(texCanvas);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(5,5);
  function mat(color,roughness=.76,metalness=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness,metalness,...extra})}
  const red=mat(0xb92520,.96,0,{bumpMap:bump,bumpScale:.026}),redL=mat(0xc73d2e,.92,0,{bumpMap:bump,bumpScale:.023});
  const gold=mat(0xe6a53e,.6,.10,{bumpMap:bump,bumpScale:.012}),goldL=mat(0xf7c96c,.55,.13),goldDark=mat(0xbb7330,.65,.07);
  const cream=mat(0xffddae,.91,0,{bumpMap:bump,bumpScale:.015}),pink=mat(0xee8990,.91,0,{bumpMap:bump,bumpScale:.012}),blushDark=mat(0xd76e78,.9);
  const dark=mat(0x40201e,.6),eyeBase=mat(0x3d2319,.2),irisM=mat(0xb16922,.27,.05),pupilM=mat(0x1c1214,.16),shine=mat(0xfff8e2,.18,0,{emissive:0xffe1b1,emissiveIntensity:.12}),cloudM=mat(0xffedce,.85);
  function ball(parent,material,x,y,z,sx,sy,sz,rot=0){const mesh=new THREE.Mesh(sphereG,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.z=rot;parent.add(mesh);return mesh}
  function tube(parent,material,points,r=.018){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const obj=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(8,points.length*5),r,7,false),material);parent.add(obj);return obj}
  // Soft, slightly wider silhouette. Tufts are true instanced geometry, not a flat image.
  ball(bodyRoot,red,0,.28,0,1.12,1.15,.82);
  const fur=new THREE.InstancedMesh(new THREE.ConeGeometry(.008,.047,4,1),red,6200),dummy=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0);
  for(let i=0;i<6200;i++){const y=rand()*2-1,ph=rand()*TAU,r=Math.sqrt(1-y*y),x=r*Math.cos(ph),z=r*Math.sin(ph);
    dummy.position.set(x*1.115,.28+y*1.145,z*.821);dummy.quaternion.setFromUnitVectors(axis,new THREE.Vector3(x/1.12,y/1.15,z/.82).normalize());dummy.scale.setScalar(.68+rand()*.55);dummy.updateMatrix();fur.setMatrixAt(i,dummy.matrix)}
  bodyRoot.add(fur);
  // Three tactile golden horns, each with stitched curl.
  for(const [x,y,s,rot] of [[-.65,1.21,.83,-.34],[0,1.55,1,0],[.65,1.21,.83,.34]]){
    const horn=new THREE.Group();horn.position.set(x,y,-.045);horn.rotation.z=rot;bodyRoot.add(horn);
    ball(horn,gold,0,0,0,.26*s,.46*s,.245*s);ball(horn,goldL,-.015,.10*s,.055,.19*s,.32*s,.18*s);
    tube(horn,goldDark,[[-.13*s,-.10*s,.17*s],[-.03*s,-.02*s,.242*s],[.095*s,-.08*s,.20*s],[.092*s,-.18*s,.17*s],[.01*s,-.18*s,.225*s]],.017*s)
  }
  // Large glassy eyes, independent for looking and blinking.
  const eyes=[];
  for(const s of [-1,1]){
    const eye=new THREE.Group();eye.position.set(s*.43,.66,.618);bodyRoot.add(eye);eyes.push(eye);
    ball(eye,cream,0,0,0,.323,.35,.174);
    ball(eye,eyeBase,0,0,.127,.291,.311,.103);
    ball(eye,irisM,0,-.041,.192,.239,.248,.075);
    const pupil=new THREE.Group();pupil.position.set(0,.018,.249);eye.add(pupil);eye.userData.pupil=pupil;
    ball(pupil,pupilM,0,0,0,.191,.213,.055);
    ball(pupil,shine,-.070,.095,.048,.062,.071,.026);
    ball(pupil,goldL,.095,-.105,.049,.023,.024,.011);
    ball(bodyRoot,goldL,s*.44,1.055,.584,.173,.061,.061,s*.20);
    ball(bodyRoot,pink,s*.665,.30,.669,.22,.15,.10);
    const a=s*.665;
    tube(bodyRoot,blushDark,[[a-.105,.31,.744],[a-.048,.367,.763],[a+.053,.371,.759],[a+.087,.31,.761],[a+.035,.277,.772],[a-.012,.305,.776]],.016)
  }
  ball(bodyRoot,redL,0,.43,.816,.071,.05,.046);
  const mouth=new THREE.Group();mouth.position.set(0,.225,.82);bodyRoot.add(mouth);
  ball(mouth,dark,0,-.02,0,.203,.112,.046);ball(mouth,pink,0,-.067,.037,.125,.050,.019);ball(mouth,cream,0,.067,.04,.041,.028,.02);
  // Original embroidered curves inspired by the reference artwork; compact and sculptural.
  tube(bodyRoot,goldL,[[-.54,.05,.737],[-.35,.128,.794],[-.17,.032,.827],[0,.11,.827],[.17,.032,.827],[.35,.128,.794],[.54,.05,.737]],.037);
  tube(bodyRoot,gold,[[ -.52,-.08,.717],[-.30,-.16,.779],[-.13,-.12,.783],[0,-.21,.804],[.13,-.12,.783],[.30,-.16,.779],[.52,-.08,.717]],.035);
  ball(bodyRoot,goldDark,0,-.29,.753,.26,.25,.095);ball(bodyRoot,gold,0,-.29,.815,.218,.21,.050);ball(bodyRoot,goldL,0,-.29,.857,.166,.162,.028);
  tube(bodyRoot,red,[[.055,-.17,.89],[-.062,-.29,.895],[.046,-.29,.895],[-.040,-.42,.89]],.034);
  tube(bodyRoot,goldL,[[-.50,-.52,.618],[-.31,-.59,.68],[-.15,-.55,.71],[0,-.65,.70],[.15,-.55,.71],[.31,-.59,.68],[.50,-.52,.618]],.042);
  tube(bodyRoot,gold,[[ -.31,-.73,.55],[-.13,-.77,.573],[.04,-.73,.593],[.23,-.78,.55]],.035);
  // Joint hierarchy: hands and feet move relative to the body, with a two-beat grounded gait.
  const feet=[],arms=[];
  for(const s of [-1,1]){
    const foot=new THREE.Group();foot.position.set(s*.55,-.74,.41);bodyRoot.add(foot);feet.push(foot);
    ball(foot,redL,0,-.03,.02,.385,.38,.37,s*.13);ball(foot,cream,0,-.055,.30,.266,.24,.12,s*.12);
    ball(foot,pink,0,-.075,.402,.126,.095,.028);for(let j=-1;j<=1;j++)ball(foot,pink,j*.087,.085,.386,.044,.047,.023);
    const arm=new THREE.Group();arm.position.set(s*.91,.10,.16);bodyRoot.add(arm);arms.push(arm);arm.rotation.z=s*-.33;
    ball(arm,redL,0,-.14,.02,.32,.50,.30);ball(arm,cream,0,-.37,.18,.240,.238,.22);
  }
  const sealGroup=new THREE.Group();sealGroup.position.set(.91,.34,.66);sealGroup.rotation.z=-.15;bodyRoot.add(sealGroup);
  const sealMesh=new THREE.Mesh(new THREE.BoxGeometry(.43,.49,.24,3,3,3),redL);sealGroup.add(sealMesh);sealMesh.scale.set(.98,.98,1);
  const sealPanel=new THREE.Mesh(new THREE.BoxGeometry(.33,.39,.031),goldL);sealPanel.position.z=.14;sealGroup.add(sealPanel);
  const inset=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,.014),red);inset.position.z=.164;sealGroup.add(inset);
  tube(sealGroup,goldL,[[-.10,.10,.18],[.10,.10,.18],[.10,-.12,.18],[.024,-.12,.18],[.024,.026,.18],[-.06,.026,.18]],.014);
  // A soft cloud is part of the arrival only. The character walks on its own feet after landing.
  const cloud=new THREE.Group();rig.add(cloud);ball(cloud,cloudM,0,-1.125,0,1.31,.17,.62);
  for(const [x,y,z,w] of [[-.88,-1.05,.16,.43],[-.46,-1.03,.28,.47],[.03,-1.04,.42,.53],[.60,-1.05,.23,.48],[.91,-1.10,.13,.32]])ball(cloud,cloudM,x,y,z,w,.20,.38);
  const shadowC=document.createElement('canvas');shadowC.width=shadowC.height=64;let sc=shadowC.getContext('2d');let g=sc.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(42,35,25,.38)');g.addColorStop(1,'rgba(42,35,25,0)');sc.fillStyle=g;sc.fillRect(0,0,64,64);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.25),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowC),transparent:true,depthWrite:false,opacity:.85}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-1.15,.10);scene.add(shadow);
  let size=[0,0];function resize(){const r=canvas.getBoundingClientRect();if(r.width<1||r.height<1)return;if(size[0]!==r.width||size[1]!==r.height){size=[r.width,r.height];renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}}
  function render({time,yaw=0,pitch=0,left=0,right=0,bob=0,phase=0,walking=false,arriving=false,cloudScale=1,react=0,reduced=false}){
    resize();rig.rotation.y=yaw;rig.rotation.x=pitch;
    cloud.visible=arriving&&cloudScale>.05;cloud.scale.setScalar(cloudScale);
    bodyRoot.position.y=bob+(cloud.visible?.08:0);bodyRoot.rotation.z=walking?Math.sin(phase*Math.PI)*.035:0;
    feet[0].position.y=-.74+left*.25;feet[0].position.z=.41+left*.20;feet[0].rotation.x=-left*.26;
    feet[1].position.y=-.74+right*.25;feet[1].position.z=.41+right*.20;feet[1].rotation.x=-right*.26;
    arms[0].rotation.z=.33+(walking?Math.sin(phase*Math.PI)*.22:react*.50+Math.sin(time*3.2)*.03);
    arms[1].rotation.z=-.33+(walking?-Math.sin(phase*Math.PI)*.16:0);
    const blink=reduced?1:(Math.pow(Math.max(0,Math.cos((time-2.7)*1.45)),84)*-.92+1);
    for(const eye of eyes){eye.scale.y=blink;eye.userData.pupil.position.x=-yaw*.07;eye.userData.pupil.position.y=.018-pitch*.07}
    mouth.scale.x=1+react*.12;mouth.scale.y=1+react*.12;
    shadow.visible=!cloud.visible;shadow.scale.setScalar(1-bob*.3);renderer.render(scene,camera);
  }
  return {render,dispose(){renderer.dispose();sphereG.dispose()}};
}
