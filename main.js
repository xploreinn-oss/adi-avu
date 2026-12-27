import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {V,halo} from './util.js';
import {buildWorld} from './world.js';
import {buildMuseum,buildWorkshop} from './rooms.js';
import {makeCharacter} from './characters.js';
import {showMap} from './map.js';
import {makeMoments} from './moments.js';
import {buildSpots,SHOPS} from './spots.js';
import {setupInput} from './controls.js';
import * as audio from './audio.js';
import * as ui from './ui.js';
import {T} from './config.js';
import {load,store} from './save.js';
import {makeMultiplayer} from './multiplayer.js';
import {EMOTES,EMOTE} from './emotes.js';
import {buildHome,buildToyShop,buildCocoa,BED,TOYS} from './home.js';
import {makePillows} from './pillows.js';
const {$}=ui;
const tick=(p,t)=>{$('bar').style.width=p+'%';$('loadtext').textContent=t;return new Promise(r=>setTimeout(r,30));};
const fail=e=>{console.error(e);$('loadtext').textContent='This device could not start 3D graphics. Please open in Chrome or Safari and reload.';$('loader').style.display='flex';};

async function boot(){
  await tick(8,'Gathering snow…');
  try{await Promise.race([Promise.all([document.fonts.load('700 40px "Mountains of Christmas"'),document.fonts.load('32px Kalam')]),new Promise(r=>setTimeout(r,2500))]);}catch{}
  const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#16264a',.0085);
  const camera=new THREE.PerspectiveCamera(58,1,.3,900);
  const couple=new THREE.PointLight('#ffe1bd',7,8,1.6);scene.add(couple);
  const hemi=new THREE.HemisphereLight('#9fbdf5','#3a3350',1.15);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#a9c4ff',1.3);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);

  await tick(25,'Building the village…');
  const world=buildWorld(scene);buildSpots(scene,world);
  await tick(60,'Hanging photographs in the museum…');
  const photos=window.PHOTOS;
  const museum=buildMuseum(scene,photos,new THREE.TextureLoader());
  await tick(75,"Waking up Santa…");
  const shop=buildWorkshop(scene);
  const home=buildHome(scene,photos,new THREE.TextureLoader()),toyShop=buildToyShop(scene),cocoa=buildCocoa(scene);
  const zones={village:world,museum,workshop:shop,home,toys:toyShop,cocoa};
  const adiii=makeCharacter(scene,{name:'Adiii',top:'#1c1d24',style:'hoodie',hair:'#120d0b',quiff:true,pants:'#4a76ad',glasses:true});
  const avuu=makeCharacter(scene,{name:'Avuu',top:'#7a4a2a',style:'jacket',hair:'#0f0b0a',hairLen:.68,pants:'#6f95c4',girl:true});
  avuu.root.scale.setScalar(.94);

  // snow
  const N=4000,sp=new Float32Array(N*3);for(let i=0;i<N*3;i+=3){sp[i]=(Math.random()-.5)*60;sp[i+1]=Math.random()*24;sp[i+2]=(Math.random()-.5)*60;}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const flake=halo(scene,'#fff',0,0,0,0,0).material.map;
  const snow=new THREE.Points(sg,new THREE.PointsMaterial({map:flake,size:.22,transparent:true,depthWrite:false}));snow.frustumCulled=false;scene.add(snow);

  // particles: hearts + fireworks
  const parts=[];
  const spark=(p,color,vel,life,size,grav=4)=>{const s=halo(scene,color,size,p.x,p.y,p.z,1);s.material.fog=false;parts.push({s,vel,life,max:life,grav});};
  const firework=(p)=>{const c=['#ff5a78','#ffd35c','#7fd0ff','#9dff9a','#d59bff'][Math.random()*5|0];for(let i=0;i<60;i++){const v=V().randomDirection().multiplyScalar(6+Math.random()*5);spark(p,c,v,1.8,1.4);}audio.play('boom');};

  await tick(90,'Lighting the trees…');
  let composer;
  const Q={low:{pr:1,sh:0,snow:900,bloom:false},medium:{pr:1.5,sh:1024,snow:2000,bloom:false},high:{pr:2,sh:2048,snow:4000,bloom:true}};
  const saved=load();const found=new Set(saved.found||[]);
  const mobile=matchMedia('(pointer:coarse)').matches;
  let quality=saved.q||(mobile?'medium':'high');
  function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer?.setSize(w,h);camera.aspect=w/h;camera.fov=w<h?68:55;camera.updateProjectionMatrix();}
  function setQuality(q){quality=q;const s=Q[q];renderer.setPixelRatio(Math.min(devicePixelRatio,s.pr));
    renderer.shadowMap.enabled=!!s.sh;sun.castShadow=!!s.sh;if(s.sh){sun.shadow.mapSize.set(s.sh,s.sh);sun.shadow.map?.dispose();sun.shadow.map=null;}
    sg.setDrawRange(0,s.snow);scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});
    composer=null;if(s.bloom){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.5,.4,.85));composer.addPass(new OutputPass());}
    resize();persist();}
  const flags={museum:!!saved.museum,letter:!!saved.letter,final:!!saved.final};
  let wallet=saved.wallet??100;const owned=saved.toys||[];const got=new Set(saved.coins||[]);let santaPaid=!!saved.santaPaid;
  got.forEach(i=>world.coins[i].g.visible=false);
  function persist(){store({toys:owned,found:[...found],q:quality,wallet,coins:[...got],santaPaid,...flags});}
  home.showToys(owned);
  function money(d){wallet+=d;persist();hud();}

  let zone='village',state='title',pos=V(0,0,50),face=Math.PI,cine=0,jog=1,stepD=0,capD=20,capI=0;
  const input=setupInput($('c'));
  adiii.root.position.set(-.65,0,50);avuu.root.position.set(.65,0,50);
  setQuality(quality);addEventListener('resize',resize);

  const hearts=(a,n)=>{for(let i=0;i<n;i++)spark(V(a.x+(Math.random()-.5)*.9,2.1+Math.random()*.4,a.z+(Math.random()-.5)*.9),'#ff4d7a',V((Math.random()-.5)*.6,.6+Math.random(),(Math.random()-.5)*.6),2,.22,0);};
  let lastFw=0;const bang=a=>{if(zone!=='village'||performance.now()-lastFw<600)return;lastFw=performance.now();firework(V(a.x+(Math.random()-.5)*16,13+Math.random()*6,a.z-8-Math.random()*6));};
  function setVillage(){zone='village';snow.visible=true;scene.fog.density=.0085;sun.visible=true;hemi.intensity=1.15;hemi.color.set('#9fbdf5');audio.setTheme('village');}
  const moments=makeMoments({scene,world,adiii,avuu,camera,input,pos,hearts,fireworks:bang,zoneBox:()=>zones[zone].box,
    onEnd:p=>{if(mp.role)p.x+=mp.role==='adiii'?-.55:.55,face=Math.PI;else adiii.root.position.set(p.x-.55,0,p.z),avuu.root.position.set(p.x+.55,0,p.z);camera.position.set(p.x+Math.sin(input.yaw)*8,4,p.z+Math.cos(input.yaw)*8);}});

  // collision
  function blocked(x,z){
    const Z=zones[zone],R=.45;
    if(Z.box){if(Math.abs(x-Z.box.x)>Z.box.w||Math.abs(z-Z.box.z)>Z.box.d)return true;}
    else if(Math.hypot(x,z)>Z.bounds.r)return true;
    return Z.col.some(c=>{if(c.bridge&&Math.abs(z-c.z)<1.55)return false;return c.r?Math.hypot(x-c.x,z-c.z)<c.r+R:Math.abs(x-c.x)<c.w+R&&Math.abs(z-c.z)<c.d+R;});
  }
  function move(p,dx,dz){if(!blocked(p.x+dx,p.z))p.x+=dx;if(!blocked(p.x,p.z+dz))p.z+=dz;}

  function setZoneLook(name){snow.visible=name==='village';scene.fog.density=name==='village'?.0085:0;sun.visible=name==='village';hemi.intensity=name==='village'?1.15:.75;hemi.color.set(name==='village'?'#9fbdf5':'#ffe4c4');audio.setTheme(name==='museum'?'museum':'village');}
  function goto(name,spawn,yaw){audio.play('door');ui.fade(()=>{
    zone=name;pos.copy(spawn);face=yaw;input.yaw=yaw+Math.PI;cine=0;
    adiii.root.position.set(pos.x-.65,0,pos.z);avuu.root.position.set(pos.x+.65,0,pos.z);
    camera.position.set(pos.x-Math.sin(yaw)*6,4,pos.z-Math.cos(yaw)*6);
    snow.visible=name==='village';scene.fog.density=name==='village'?.0085:0;sun.visible=name==='village';hemi.intensity=name==='village'?1.15:.75;hemi.color.set(name==='village'?'#9fbdf5':'#ffe4c4');
    audio.setTheme(name==='museum'?'museum':'village');
    ui.caption({museum:'Welcome to the Museum of Us. Tap any photo.',workshop:'Something smells like cinnamon…',home:'Welcome home, Jaanu',toys:'So many toys! Pick one for us.',cocoa:'Warm cocoa and soft lights'}[name]||'Back into the snow, together');
  });}

  function discover(id){
    const [title,body]=T.surprises[id],o=world.sur[id];const fresh=!found.has(id);found.add(id);persist();hud();
    const p=V(); const a=world.actions.find(a=>a.id==='s:'+id);p.set(a.x,2,a.z);
    audio.play(id==='gift'?'gift':'magic');
    for(let i=0;i<30;i++)spark(p,['#ffd35c','#ff6f8b','#8fe3ff'][i%3],V((Math.random()-.5)*4,2+Math.random()*4,(Math.random()-.5)*4),1.6,.5);
    if(id==='gift'){o.obj.children[0].scale.y=.5;o.obj.children[0].position.y=.25;}
    if(id==='fountain'){o.obj.fountain(2.2);setTimeout(()=>o.obj.fountain(1),5000);}
    if(id==='ornament'){let n=0;const iv=setInterval(()=>{o.obj.rotation.y+=.3;if(++n>60)clearInterval(iv);},30);}
    o.h.material.opacity=.25;
    setTimeout(()=>{if(id==='frame'&&window.PHOTOS.secret.src)ui.photo(window.PHOTOS.secret);else ui.message(title,body);
      if(fresh&&found.size===5)ui.caption('All 5 surprises found. Babu is very impressed.',6000);},700);
  }

  function act(a){
    if(!a||ui.isOpen())return;audio.play('click');
    const[type,arg]=a.id.split(':');
    if(type==='shop')openShop(arg);
    else if(type==='tickets')tickets(arg);
    else if(type==='m')play(arg);
    else if(type==='go'){const to=zones[arg];goto(arg,to.spawn,Math.PI);}
    else if(type==='h')homeAct(arg,a.id.split(':')[2]);
    else if(a.id==='snowman'){const n=world.snowman();audio.play(n===4?'gift':'step');if(n===4)ui.caption('Our snowman! He looks a bit like Babu.',4000);}
    else if(a.id==='museum'){{flags.museum=true;persist();goto('museum',museum.spawn,Math.PI);}}
    else if(a.id==='workshop')goto('workshop',shop.spawn,Math.PI);
    else if(a.id==='exit'){const out={home:[V(-38,0,54),0],toys:[V(-9,0,8),Math.PI/2],cocoa:[V(9,0,4),-Math.PI/2]}[zone];if(out)goto('village',...out);else zone==='museum'?goto('village',V(-21,0,-8),Math.PI/2):goto('village',V(22,0,-8),-Math.PI/2);}
    else if(a.id==='santa')ui.santa(()=>{flags.letter=true;persist();if(!santaPaid){santaPaid=true;money(20);ui.caption('Santa slipped $20 into our wallet!',5000);}});
    else if(a.id==='photo')ui.photo(a.item,museum.frames.find(f=>f.userData.photo===a.item)?.material.map);
    else discover(a.id.slice(2));
  }

  // ---- home and shops ----
  const TREATS={cocoa:{name:'Hot chocolate',color:'#6b3a20',type:'drink'},cookies:{name:'Warm cookies',color:'#c98a45',type:'bowl'},pizza:{name:'Pizza',color:'#e2452f',type:'bowl'}};
  const NOTES=['A coupon: one movie night, your choice.','A promise: I will always save you the last bite.','A voucher for one very long hug.','A note: I am proud of you, Jaanu.'];
  let noteI=0;
  function settle(x,z,id){pos.set(x,0,z);face=0;doEmote(id);}
  function homeAct(what,arg){
    if(TREATS[what])play('eat',TREATS[what]);
    else if(what==='sofa')settle(1192,3.2,'sit');
    else if(what==='sleep')settle(1191,-7,'lie');
    else if(what==='jump'){pos.set(BED.x,0,BED.z+1);face=0;jump();ui.caption('Boing! Press Jump again and again.',3000);}
    else if(what==='fire')ui.caption(home.toggleFire()?'The fire is crackling':'Fire out. Cuddle for warmth!',2500);
    else if(what==='tv'){if(!home.nextChannel())ui.caption('Add photos to see them on TV.');}
    else if(what==='gift'){audio.play('gift');ui.message('A present',NOTES[noteI++%NOTES.length]);}
    else if(what==='toys')ui.message('Our toy shelf',owned.length?`We have ${owned.length}. Buy more at the Toy Shop.`:'Empty for now. Buy our first toy at the Toy Shop.');
    else if(what==='arcade')arcade();
    else if(what==='dance'){audio.play('magic');doEmote('dance');}
    else if(what==='pillow')pillows.start();
    else if(what==='buy'){const[id,name,price]=TOYS.find(x=>x[0]===arg);if(owned.length>=14)return ui.caption('The shelf at home is full.');if(wallet<price)return ui.caption('Not enough coins. Win a game or find some!');
      owned.push(id);money(-price);home.showToys(owned);audio.play('gift');ui.caption(`${name} is on our shelf at home 🧸`,4000);}
  }
  function arcade(){
    let n=0,left=10,iv;
    ui.modal(`<h2>Snowflake Catch</h2><p>Tap the snowflake as many times as you can.</p><p id="ascore">Score 0 · 10s</p><div id="field"><button id="flake">❄</button></div>`);
    const f=$('flake'),say=()=>$('ascore')&&($('ascore').textContent=`Score ${n} · ${left}s`);
    f.onclick=()=>{if(!left)return;if(!iv)iv=setInterval(()=>{if(!$('flake')){clearInterval(iv);return;}left--;say();if(!left){clearInterval(iv);const prize=Math.min(5,n/3|0);money(prize);$('ascore').textContent=`Final score ${n}! You won $${prize}.`;}},1000);
      n++;audio.play('click');f.style.left=Math.random()*80+'%';f.style.top=Math.random()*75+'%';say();};
  }
  const pillows=makePillows({scene,mp:{get role(){return mp.role;},get peer(){return mp.peer;},throwPillow:d=>mp.throwPillow(d)},pos,
    me:()=>mp.role==='avuu'?avuu:adiii,them:()=>mp.role==='avuu'?adiii:avuu,
    onHit:(who,online)=>{const c=typeof who==='string'?(who==='adiii'?adiii:avuu):who;audio.play('hug');hearts(c.root.position,6);if(online&&who===mp.role)doEmote('rofl');},
    onWin:(i,s)=>{const won=mp.role?i===mp.role:i===0;audio.play('gift');if(won)money(5);ui.message(won?'You won the pillow fight!':'Avuu wins the pillow fight!'.replace('Avuu',mp.role?(i==='adiii'?'Adiii':'Avuu'):'Avuu'),`${s[0]} : ${s[1]}${won?' · +$5':''}`);}});

  // tap a frame / Santa directly
  const ray=new THREE.Raycaster();
  input.onTap=(x,y)=>{if(state!=='play'||zone!=='museum'||ui.isOpen())return;ray.setFromCamera({x:x/innerWidth*2-1,y:-y/innerHeight*2+1},camera);const h=ray.intersectObjects(museum.frames)[0];if(h&&h.distance<22)ui.photo(h.object.userData.photo,h.object.material.map);};

  function hud(){$('wallet').textContent=`👛 $${wallet}`;$('count').textContent=`🎁 ${found.size}/5`;}
  hud();

  let target=null;
  function objective(){
    if(target){if(Math.hypot(target.x-pos.x,target.z-pos.z)>3.5)return target;ui.caption(`You reached ${target.t} ✨`,2500);target=null;}
    if(!flags.museum)return{t:'Visit the Museum of Us',x:-23.6,z:-8};
    if(!flags.letter)return{t:'Santa is waiting for you',x:24.5,z:-8};
    if(found.size<5){const left=world.actions.filter(a=>a.id.startsWith('s:')&&!found.has(a.id.slice(2)));const n=left.sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];return{t:'Find the hidden surprises',x:n.x,z:n.z};}
    return{t:'Walk to the great tree',x:0,z:-54};
  }
  $('goal').onclick=()=>showMap(pos,([,t,x,z])=>{target={t,x,z};});
  $('hug').onclick=()=>play('hug');$('kiss').onclick=()=>play('kiss');

  function openShop(id){
    const s=SHOPS[id];
    ui.modal(`<h2>${s.title}</h2><p>Our wallet: <b>$${wallet}</b> · 100% vegetarian</p><div class="menu">${s.items.map(([n,p],i)=>`<button class="btn" data-i="${i}" ${p>wallet?'disabled':''}><span>${n}</span><span>$${p}</span></button>`).join('')}</div>`);
    $('card').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const[name,price,color]=s.items[+b.dataset.i];ui.close();play('eat',{name,color,type:s.type},price);});
  }
  function tickets(ride){
    const list=ride==='train'?[[1,5],[2,10]]:[[1,3]];
    ui.modal(`<h2>${ride==='train'?'Train':'Jhoola'} Tickets</h2><p>Our wallet: <b>$${wallet}</b></p><div class="menu">${list.map(([r,p])=>`<button class="btn" data-r="${r}" data-p="${p}" ${p>wallet?'disabled':''}><span>🎟 ${r} round${r>1?'s':''}</span><span>$${p}</span></button>`).join('')}</div>`);
    $('card').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ui.close();play(ride,+b.dataset.r,+b.dataset.p);});
  }

  let finalT=0,fwT=0;
  function startFinale(){state='finale';finalT=0;flags.final=true;persist();world.big.userData.boost=true;audio.setTheme('finale');audio.play('magic');$('hud').classList.add('hide');
    adiii.root.position.set(-.65,0,-54);avuu.root.position.set(.65,0,-54);pos.set(0,0,-54);}
  function endFinale(){state='play';world.big.userData.boost=false;$('final').classList.remove('show');$('hud').classList.remove('hide');audio.setTheme('village');pos.set(0,0,-45);input.yaw=face=0;
    adiii.root.position.set(.65,0,-45);avuu.root.position.set(-.65,0,-45);}
  $('again').onclick=endFinale;

  // buttons
  $('enter').onclick=()=>{audio.start();audio.play('magic');$('title').classList.add('gone');state='intro';cine=0;};
  $('act').onclick=()=>act(current);
  $('heart').onclick=()=>{audio.play('magic');for(let i=0;i<22;i++)spark(V(pos.x+(Math.random()-.5)*2,2.5+Math.random(),pos.z+(Math.random()-.5)*2),'#ff4d7a',V((Math.random()-.5),1+Math.random()*2,(Math.random()-.5)),2.2,.55,0);ui.caption('I love you, Jaanu ❤️',2500);};
  $('cracker').onclick=()=>{if(zone!=='village')return ui.caption('No crackers indoors, Santa says.',2500);firework(V(pos.x+(Math.random()-.5)*14,13+Math.random()*5,pos.z-10));};
  $('jog').onclick=e=>{jog=jog===1?1.7:1;e.currentTarget.classList.toggle('on',jog>1);};
  $('plus').onclick=()=>input.zoom(-1.5);$('minus').onclick=()=>input.zoom(1.5);
  $('snap').onclick=()=>{render();const url=$('c').toDataURL('image/jpeg',.9);ui.modal(`<img src="${url}" alt="Our snapshot"><p class="cap hand">Us, in our little winter world</p>${window.claude?'<small>Long-press the picture to save it, or take a screenshot.</small>':`<a class="btn" download="us-in-wonderland.jpg" href="${url}">Save picture</a>`}`,'viewer');};
  $('gear').onclick=()=>{const v=audio.settings();ui.modal(`<h2>Settings</h2>
    <label><input type="checkbox" id="mon" ${v.on?'checked':''}> Music on</label>
    <label>Music volume <input type="range" id="mv" min="0" max="1" step=".05" value="${v.m}"></label>
    <label>Sound effects <input type="range" id="sv" min="0" max="1" step=".05" value="${v.s}"></label>
    <label>Graphics <select id="gq">${['low','medium','high'].map(q=>`<option ${q===quality?'selected':''}>${q}</option>`).join('')}</select></label>
    <button class="btn" id="home">Take us back to the entrance</button>`);
    $('mon').onchange=e=>audio.set('on',e.target.checked);$('mv').oninput=e=>audio.set('m',+e.target.value);$('sv').oninput=e=>audio.set('s',+e.target.value);$('gq').onchange=e=>setQuality(e.target.value);
    $('home').onclick=()=>{ui.close();goto('village',V(0,0,50),Math.PI);};};
  input.onKey=k=>{if(k==='e'||k==='enter')act(current);if(k==='escape')ui.close();if(state!=='play'||ui.isOpen())return;
    if(k===' ')jump();if(k==='f')pillows.throwNow();if(k==='c')crouch();if(k==='r')wheel();if(k==='m')showMap(pos,([,t,x,z])=>{target={t,x,z};});};

  // ---- jumping, crouching, emotes ----
  let jumpY=0,vy=0,jumps=0,crouched=false,emote=null,peerWalk=0;
  function jump(){if(moments.active||mp.frozen()||jumps>=2)return;jumps++;vy=jumps===1?6.2:5.4;emote=null;crouched=false;$('crouch').classList.remove('on');audio.play('step');}
  function crouch(){if(moments.active)return;crouched=!crouched;emote=null;$('crouch').classList.toggle('on',crouched);}
  function doEmote(id,share=true){if(moments.active||!EMOTE[id])return;emote={id,at:t};crouched=false;$('crouch').classList.remove('on');if(share&&mp.role)mp.emote(id);}
  function wheel(){
    ui.modal(`<h2>Emotes</h2><div class="wheel">${EMOTES.map(([id,i,n])=>`<button data-e="${id}"><b>${i}</b>${n}</button>`).join('')}</div>`);
    $('card').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ui.close();doEmote(b.dataset.e);});
  }
  $('jump').onclick=jump;$('crouch').onclick=crouch;$('emote').onclick=wheel;
  const CROUCH={hy:-.38,t0:-1.05,t1:-1.05,k0:1.8,k1:1.8,tx:.35,hx:-.25,a0x:-.3,a1x:-.3};
  // applies a gesture (and height) to one character; returns true while the gesture lasts
  function dress(ch,e,y,low,moving){
    ch.root.rotation.order='YXZ';ch.root.rotation.x=0;let ok=false;
    if(e&&!moving){const E=EMOTE[e.id],dt=t-e.at;if(E&&dt<(e.id==='sit'||e.id==='lie'||e.id==='sleep'?600:5)){ok=true;ch.pose=E.pose(dt);const x=E.extra?.(dt)||{};
      y+=x.y||0;if(x.spin)ch.root.rotation.y+=x.spin;if(x.lie){ch.root.rotation.x=-Math.PI/2;y+=.3;}}}
    if(low&&!ok)ch.pose={...ch.pose,...CROUCH};
    ch.root.position.y+=y;return ok;
  }
  const ground=c=>zone==='home'?(Math.abs(c.root.position.x-BED.x)<BED.w&&Math.abs(c.root.position.z-BED.z)<BED.d?BED.h:0):zone==='village'&&Math.abs(c.root.position.z-30)<2.1&&c.root.position.x<-17&&c.root.position.x>-43?.23:0;

  // ---- two-player ----
  function play(kind,opt,cost=0){
    if(!mp.role){if(cost)money(-cost);return moments.start(kind,opt);}
    if(mp.game)return ui.caption('Finish the game first.');
    const p=mp.peer;if(!p.online||p.zone!==zone||Math.hypot(p.x-pos.x,p.z-pos.z)>12)return ui.caption('Come closer to each other first.',3000);
    mp.invite(kind,{x:pos.x,z:pos.z,yaw:input.yaw,opt,cost});
  }
  const mp=makeMultiplayer({pos,zone:()=>zone,
    begin(){audio.start();$('title').classList.add('gone');if(state==='title'||state==='intro'){state='play';input.yaw=0;$('hud').classList.remove('hide');}},
    joined(m){moments.end();const me=m.me;zone=me.zone;pos.set(me.x,0,me.z);setZoneLook(zone);(m.role==='adiii'?adiii:avuu).root.position.set(me.x,0,me.z);camera.position.set(me.x,4,me.z+8);},
    correct(m){if(moments.active||state!=='play')return;if(m.zone!==zone){zone=m.zone;setZoneLook(zone);}pos.set(m.x,0,m.z);},
    state(){if(state!=='play'||moments.active)return null;const c=mp.role==='adiii'?adiii:avuu;return{x:pos.x,z:pos.z,y:jumpY,ry:c.root.rotation.y%6.2832,zone,c:crouched?1:0};},
    busy:()=>!!moments.active||state!=='play',
    moment(kind,d,mine){if(moments.active)return;if(mine&&d.cost)money(-d.cost);ui.close();emote=null;mp.peer.emote=null;jumpY=vy=0;crouched=false;
      for(const c of[adiii,avuu]){c.root.visible=true;c.root.rotation.x=0;}pos.set(d.x,0,d.z);input.yaw=d.yaw;moments.start(kind,d.opt);},
    gameStart(){moments.end();emote=null;target=null;},
    reward:n=>money(n),emote:doEmote,pillow:m=>m.t==='throw'?pillows.incoming(m):pillows.result(m)});

  let current=null,t=0,last=performance.now();
  const look=V(),want=V();
  const render=()=>composer?composer.render():renderer.render(scene,camera);
  function walk(ch,target,dt,hold){
    const p=ch.root.position,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);let sp=0;
    if(d>.08){const s=Math.min(d,d*9*dt);p.x+=dx/d*s;p.z+=dz/d*s;sp=s/dt;ch.root.rotation.y=Math.atan2(dx,dz);}
    else ch.root.rotation.y=face;
    if(!hold)ch.update(dt,Math.min(sp,8),t);
    return Math.min(sp,8);
  }
  const stride=new Map();
  function gait(ch,sp){const ph=(stride.get(ch)||0)+Math.min(sp,8)*.045;stride.set(ch,ph);const m=Math.min(sp/4,1),sw=Math.sin(ph)*m*.65;
    return {t0:sw,t1:-sw,k0:Math.max(0,-Math.cos(ph))*m,k1:Math.max(0,Math.cos(ph))*m,a0x:-sw*.8,a1x:sw*.8,a0z:-.08,a1z:.08,e0x:-.3,e1x:-.3,hy:Math.abs(Math.sin(ph))*.05*m};}
  function frame(now){
    const dt=Math.min((now-last)/1000,.05);last=now;t+=dt;
    world.anim.forEach(f=>f(t,dt));if(zone!=='village')zones[zone].anim.forEach(f=>f(t,dt));
    let speed=0;
    if(state==='title'){const a=t*.07;camera.position.set(Math.sin(a)*16,9,66+Math.cos(a)*7);camera.lookAt(0,6,20);}
    if(state==='intro'){cine+=dt/7;const k=Math.min(cine,1),e=k*k*(3-2*k);
      camera.position.set(Math.sin(e*Math.PI)*42,9+Math.sin(e*Math.PI)*24-e*4.5,70-e*12);look.set(0,4-e*2.5,e*40+10*(1-e));camera.lookAt(look);
      if(k>=1){state='play';input.yaw=0;$('hud').classList.remove('hide');ui.caption(mobile?'Left side: joystick to walk. Right side: drag to look.':'WASD to walk · Shift sprint · Space jump · C crouch · E interact · R emotes',5000);setTimeout(()=>ui.caption('Explore everywhere. Coins, shops and secret spots are hiding.',6000),7200);}}
    if(state==='play'&&!ui.isOpen()&&!moments.active){
      let {x,y}=mp.frozen()?{x:0,y:0}:input.axis();const len=Math.hypot(x,y);
      if(len>.05){const k=Math.min(len,1)/len*5*(input.down('shift')?1.9:jog)*(crouched?.5:1)*dt,s=Math.sin(input.yaw),c=Math.cos(input.yaw);
        const dx=(x*c-y*s)*k,dz=(-x*s-y*c)*k;const ox=pos.x,oz=pos.z;move(pos,dx,dz);speed=Math.hypot(pos.x-ox,pos.z-oz)/dt;face=Math.atan2(dx,dz);
        stepD+=speed*dt;capD+=speed*dt;if(stepD>1.3){stepD=0;audio.play('step');}
        if(capD>34&&zone==='village'){capD=0;ui.caption(T.captions[capI++%T.captions.length]);}}
    }
    vy-=17*dt;jumpY=Math.max(0,jumpY+vy*dt);if(!jumpY){vy=0;jumps=0;}
    mp.tick(now);
    const solo=!mp.role||state==='finale';
    for(const c of[adiii,avuu]){c.root.rotation.x=0;c.root.visible=true;}
    if(moments.active){moments.update(dt,t);}
    else if(!solo){
      const me=mp.role==='adiii'?adiii:avuu,you=me===adiii?avuu:adiii,p=mp.peer;
      if(speed>.3)emote=null;
      me.pose=null;const mySpeed=walk(me,want.set(pos.x,0,pos.z),dt,true);me.root.position.y=ground(me);
      if(!dress(me,emote,jumpY,crouched,speed>.3))emote=null;
      me.label.visible=true;
      you.root.visible=p.online&&p.zone===zone;
      const q=you.root.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),k=d>8?1:1-Math.exp(-12*dt);
      q.x+=dx*k;q.z+=dz*k;const sp=d>8?0:d*k/dt;peerWalk+=(sp-peerWalk)*.4;
      you.root.rotation.y=p.ry;you.pose=null;you.root.position.y=ground(you);
      const e=p.emote;if(e&&e.start===undefined)e.start=t;
      dress(you,e&&{id:e.id,at:e.start},p.y||0,p.c,false);
      you.label.visible=!mp.hidePartner();you.update(dt,Math.min(peerWalk,8),t);
      me.update(dt,mySpeed,t);
    }
    else{
      // walking side by side, holding hands
      const rx=Math.cos(face)*.5,rz=-Math.sin(face)*.5;
      adiii.pose=null;avuu.pose=null;
      if(state!=='finale'){adiii.pose={...gait(adiii,speed),a0x:0,a0z:-.3,e0x:-.1};avuu.pose={...gait(avuu,speed),a1x:0,a1z:.3,e1x:-.1};}
      else{adiii.pose={a0x:-.15,a0z:-.85,e0z:.3,hz:-.16,hx:-.3};avuu.pose={hz:.22,hx:-.3,tz:.08};}
      if(speed>.3)emote=null;
      const e=state==='play'?emote:null;
      for(const[c,side]of[[adiii,1],[avuu,-1]]){
        const sp=walk(c,want.set(pos.x+rx*side,0,pos.z+rz*side),dt,true);c.root.position.y=ground(c);
        if(state==='play'&&!dress(c,e,jumpY,crouched,speed>.3))emote=null;
        c.update(dt,sp,t);
      }
    }
    pillows.update(dt,zone,t);
    couple.position.set((adiii.root.position.x+avuu.root.position.x)/2+(camera.position.x-pos.x)*.2,adiii.root.position.y+2.8,(adiii.root.position.z+avuu.root.position.z)/2+(camera.position.z-pos.z)*.2);
    if(moments.active==='train'||moments.active==='jhula')couple.position.set(adiii.root.position.x,adiii.root.position.y+2,adiii.root.position.z).lerp(camera.position,.4);

    if(state==='play'&&!moments.active){
      const d=input.dist*(zone==='village'?1:.75),cy=Math.cos(input.pitch),sy=Math.sin(input.pitch);
      want.set(pos.x+Math.sin(input.yaw)*cy*d,1.6+sy*d,pos.z+Math.cos(input.yaw)*cy*d);
      const b=zones[zone].box;if(b){want.x=THREE.MathUtils.clamp(want.x,b.x-b.w,b.x+b.w);want.z=THREE.MathUtils.clamp(want.z,b.z-b.d,b.z+b.d);want.y=Math.min(want.y,7);}
      if(zone==='village'){ // stop the camera short of buildings
        const hit=(x,z)=>world.col.some(c=>c.w&&!c.bridge&&Math.abs(x-c.x)<c.w+.5&&Math.abs(z-c.z)<c.d+.5);
        for(let f=.25;f<=1;f+=.05){const x=pos.x+(want.x-pos.x)*f,z=pos.z+(want.z-pos.z)*f;if(hit(x,z)){want.set(pos.x+(want.x-pos.x)*(f-.05),want.y+(1-f)*3,pos.z+(want.z-pos.z)*(f-.05));break;}}}
      camera.position.lerp(want,1-Math.exp(-7*dt));camera.lookAt(pos.x,1.8,pos.z);
      // nearest interaction
      current=null;let best=1e9;for(const a of zones[zone].actions){const q=Math.hypot(a.x-pos.x,a.z-pos.z);if(q<a.r&&q<best){best=q;current=a;}}
      $('act').textContent=current?current.label:'';$('act').classList.toggle('show',!!current&&!ui.isOpen());
      const o=objective();$('goal').hidden=zone!=='village';$('goaltext').textContent=`${o.t} · ${Math.hypot(o.x-pos.x,o.z-pos.z)|0} m`;
      $('arrow').style.transform=`rotate(${input.yaw-Math.atan2(-(o.x-pos.x),-(o.z-pos.z))}rad)`;
      if(zone==='village')world.coins.forEach((c,i)=>{if(!got.has(i)&&Math.hypot(c.x-pos.x,c.z-pos.z)<1.4){got.add(i);c.g.visible=false;money(3);audio.play('magic');ui.caption('You found $3!',2000);}});
      if(zone==='village'&&!mp.game&&Math.hypot(pos.x,pos.z+54)<3)startFinale();
    }
    if(state==='finale'){finalT+=dt;face=Math.PI;
      const k=Math.min(finalT/11,1),e=k*k*(3-2*k),a=Math.sin(e*Math.PI)*.9;
      camera.position.set(Math.sin(a)*(10+e*24),3+e*11,-54+Math.cos(a)*(8+e*20));look.set(0,2+e*9,-54-e*8);camera.lookAt(look);
      fwT-=dt;if(fwT<0){fwT=.55;firework(V((Math.random()-.5)*50,24+Math.random()*16,-84-Math.random()*12));}
      if(finalT>11)$('final').classList.add('show');
    }
    // snow follows camera
    const fall=state==='finale'?3.6:1.5;
    for(let i=0;i<N*3;i+=3){sp[i+1]-=dt*fall*(1+(i%7)*.08);sp[i]+=Math.sin(t+i)*dt*.3+dt*.25;if(sp[i+1]<0){sp[i+1]=24;sp[i]=(Math.random()-.5)*60;}if(sp[i]>30)sp[i]-=60;}
    sg.attributes.position.needsUpdate=true;snow.position.set(camera.position.x,0,camera.position.z);
    if(state==='finale')sg.setDrawRange(0,N);else if(sg.drawRange.count!==Q[quality].snow)sg.setDrawRange(0,Q[quality].snow);
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.vel.y-=p.grav*dt;p.vel.multiplyScalar(1-dt*.8);p.s.position.addScaledVector(p.vel,dt);p.s.material.opacity=Math.max(p.life/p.max,0);if(p.life<=0){scene.remove(p.s);p.s.material.dispose();parts.splice(i,1);}}
    sun.position.set(pos.x-20,40,pos.z+18);sun.target.position.set(pos.x,0,pos.z);
    render();requestAnimationFrame(frame);
  }
  $('finaltext').textContent=T.final;
  await tick(100,'Ready');
  $('loader').style.display='none';
  requestAnimationFrame(frame);
  window.__w={pillows,mp,play,jump,emote:doEmote,chars:{adiii,avuu},moment:(k,o)=>moments.start(k,o),end:()=>moments.end(),wallet:()=>wallet,t:()=>moments.time,pos,act:id=>act(zones[zone].actions.find(a=>a.id===id)),state:()=>[state,zone,current?.id],tp:(x,z)=>{pos.set(x,0,z);adiii.root.position.set(x,0,z);avuu.root.position.set(x,0,z);},set:s=>state=s,q:setQuality};
}
boot().catch(fail);
