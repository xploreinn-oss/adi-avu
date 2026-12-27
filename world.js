import * as THREE from 'three';
import {V,mat,glow,box,cyl,cone,ball,group,canvasTex,halo,sign,xmasTree} from './util.js';

export function buildWorld(scene){
  const anim=[], col=[], actions=[];
  const circle=(x,z,r)=>col.push({x,z,r});
  const rect=(x,z,w,d)=>col.push({x,z,w:w/2,d:d/2});
  const snowM=mat('#cfdcf2',{roughness:.95}), white=mat('#f1f6ff'), wood=mat('#6b4128'), red=mat('#a3141f'), gold=mat('#e9b44c',{metalness:.75,roughness:.3}), dark=mat('#1c2233'), green=mat('#14432f'), win=glow('#ffb84d',1.6);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

  // sky, moon, stars
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,depthWrite:false,uniforms:{t:{value:0}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;varying vec3 p;void main(){vec3 n=normalize(p);vec3 c=mix(vec3(.09,.16,.32),vec3(.008,.015,.06),smoothstep(0.,.6,n.y));float a=smoothstep(.12,0.,abs(n.y-.32-.08*sin(n.x*5.+t*.15)-.05*sin(n.z*9.-t*.1)));c+=vec3(.02,.16,.13)*a*(.6+.4*sin(n.x*23.+t*.3));gl_FragColor=vec4(c,1.);}'}));
  scene.add(sky);anim.push(t=>sky.material.uniforms.t.value=t);
  const sp=[];for(let i=0;i<700;i++){const a=rnd()*6.283,y=.1+rnd()*.9,r=Math.sqrt(1-y*y);sp.push(Math.cos(a)*r*380,y*380,Math.sin(a)*r*380);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
  scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#cfe0ff',size:1.6,sizeAttenuation:false,fog:false})));
  const moon=new THREE.Mesh(new THREE.SphereGeometry(12,24,16),new THREE.MeshBasicMaterial({color:'#fff6d8',fog:false}));moon.position.set(-130,170,-280);scene.add(moon);
  halo(scene,'#8fb4ff',90,-130,170,-278,.45).material.fog=false;

  // ground, paths, hills
  const ground=new THREE.Mesh(new THREE.CircleGeometry(200,64),snowM);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const path=(x1,z1,x2,z2,w=4)=>{const l=Math.hypot(x2-x1,z2-z1),m=box(scene,w,.04,l,mat('#a9b6d1'),(x1+x2)/2,.02+rnd()*.008,(z1+z2)/2);m.rotation.y=Math.atan2(x2-x1,z2-z1);m.castShadow=false;};
  path(0,66,0,-56,5);path(0,8,-22,-8);path(0,8,22,-8);path(0,12,34,24,3);path(0,12,-16,28,3);
  for(let i=0;i<22;i++){const a=i/22*6.283,r=115+rnd()*30;const h=ball(scene,18+rnd()*16,snowM,Math.cos(a)*r,-7,Math.sin(a)*r);h.castShadow=false;}
  for(let i=0;i<90;i++){const a=rnd()*6.283,r=80+rnd()*26;xmasTree(scene,Math.cos(a)*r,Math.sin(a)*r,6+rnd()*6).traverse(o=>o.castShadow=false);}

  // smoke
  const smoke=(x,y,z)=>{const p=[0,1,2,3,4].map(i=>halo(scene,'#8b97b5',1,x,y,z,.3));p.forEach(s=>s.material.blending=THREE.NormalBlending);
    anim.push(t=>p.forEach((s,i)=>{const f=(t*.18+i/5)%1;s.position.set(x+f*f*1.8,y+f*3.5,z+Math.sin(t+i)*.2*f);s.scale.setScalar(.6+f*1.8);s.material.opacity=.4*(1-f);}));};
  const bulbs=[];
  const stringLights=(p,a,b,n)=>{for(let i=0;i<=n;i++){const f=i/n;const s=halo(p,['#ffd27a','#ff5a68','#7fd0ff','#8dffa8'][i%4],.45,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f-Math.sin(f*Math.PI)*.35,a.z+(b.z-a.z)*f,.9);bulbs.push(s);}};
  anim.push(t=>bulbs.forEach((b,i)=>b.material.opacity=.55+.4*Math.sin(t*3+i*2.1)));

  // cottage, front faces +z locally; rot in quarter turns
  function house(x,z,q,color,label){
    const g=group(scene,x,0,z);g.rotation.y=q*Math.PI/2;
    box(g,7,4,5.5,mat(color),0,2,0);
    const shape=new THREE.Shape([new THREE.Vector2(-4,0),new THREE.Vector2(4,0),new THREE.Vector2(0,2.8)]);
    const rg=new THREE.ExtrudeGeometry(shape,{depth:6.2,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2});
    const roof=new THREE.Mesh(rg,white);roof.position.set(0,4,-3.1);roof.castShadow=true;g.add(roof);
    box(g,.8,2,.8,red,2,5.9,-1);box(g,1,.25,1,white,2,7,-1);
    box(g,1.4,2.4,.15,wood,0,1.2,2.8);ball(g,.08,gold,.45,1.2,2.9);
    const wr=new THREE.Mesh(new THREE.TorusGeometry(.35,.11,8,20),green);wr.position.set(0,1.9,2.92);g.add(wr);ball(g,.1,glow('#ff2d3f',1),0,1.55,3);
    for(const s of[-1,1]){box(g,1.4,1.3,.1,win,s*2.3,2.2,2.77);box(g,.08,1.3,.14,wood,s*2.3,2.2,2.8);box(g,1.4,.08,.14,wood,s*2.3,2.2,2.8);box(g,1.7,.18,.45,white,s*2.3,1.45,2.9);halo(g,'#ff9d3c',3,s*2.3,2.2,3.1,.25);
      box(g,.1,1.2,1.2,win,s*3.52,2.2,0);}
    stringLights(g,V(-3.6,4,3),V(3.6,4,3),16);
    if(label)sign(g,label,4.4,0,3.55,2.95);
    g.updateMatrixWorld();const c=g.localToWorld(V(2,7.3,-1));smoke(c.x,c.y,c.z);
    q%2?rect(x,z,5.8,7.2):rect(x,z,7.2,5.8);
    return g;
  }
  house(-13,40,1,'#8d3b35');house(13,40,-1,'#2f5d6b');house(-14,8,1,'#b08048','Toy & Gift Shop');house(14,4,-1,'#53407a','Cocoa Corner');
  house(-18,-30,1,'#356047');house(18,-30,-1,'#8a4a2c');house(-42,-30,1,'#3f5a86');house(46,6,-1,'#7c3150');house(-48,8,1,'#6d6233');

  // our home, and the two shops you can walk into
  const home=house(-38,46,0,'#a63a45','Our Home');home.scale.set(1.6,1.5,1.6);col.pop();rect(-38,46,11.4,9);path(-2,54,-38,54,3);
  actions.push({id:'go:home',x:-38,z:52.2,r:3,label:'Go inside Our Home'},{id:'go:toys',x:-10.2,z:8,r:2.2,label:'Enter the Toy Shop'},{id:'go:cocoa',x:10.2,z:4,r:2.2,label:'Enter Cocoa Corner'});
  // museum exterior
  const mu=group(scene,-30,0,-8);
  box(mu,10,7,16,mat('#d8cdb8'),-1,3.5,0);box(mu,11,.6,17,white,-1,7.3,0);
  const ped=cone(mu,6,2.6,mat('#c9bda4'),-1,8.9,0,4);ped.rotation.y=Math.PI/4;ped.scale.z=1.4;
  for(const z of[-6,-3,3,6]){cyl(mu,.45,.5,6,white,4.6,3,z);box(mu,1.2,.3,1.2,white,4.6,6.1,z);}
  box(mu,2.2,.3,16,white,4.6,6.5,0);box(mu,.2,4,3,wood,4.1,2,0);box(mu,.25,3.8,.08,gold,4.15,2,0);
  for(const z of[-5,5])box(mu,.15,2.8,1.8,win,4.05,3,z);
  sign(mu,'The Museum of Us',8,5.8,6.55,0,Math.PI/2);halo(mu,'#ffbe6b',9,5,3,0,.25);
  rect(-30.5,-8,11,16);for(const z of[-14,-11,-5,-2])circle(-25.4,z,.6);
  actions.push({id:'museum',x:-23.6,z:-8,r:3,label:'Enter the museum'});

  // workshop exterior
  const wk=house(30,-8,-1,'#9c2b28',"Santa's Workshop");wk.scale.set(1.4,1.3,1.3);col.pop();rect(30,-8,8,10);
  actions.push({id:'workshop',x:24.5,z:-8,r:3,label:"Open Santa's door"});

  // lamps, candy canes, fences
  const lamp=(x,z)=>{cyl(scene,.09,.14,3.6,dark,x,1.8,z);box(scene,.5,.55,.5,glow('#ffc96b',2),x,3.85,z);cone(scene,.48,.35,dark,x,4.3,z,4);halo(scene,'#ffae45',3.6,x,3.85,z,.55);
    const d=new THREE.Mesh(new THREE.CircleGeometry(3,20),new THREE.MeshBasicMaterial({map:halo(scene,'#fff',0,0,0,0,0).material.map,color:'#ff9a2e',transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));d.rotation.x=-Math.PI/2;d.position.set(x,.08,z);scene.add(d);circle(x,z,.3);};
  for(const z of[50,34,18,-2,-20,-36,-50]){lamp(-3.8,z);lamp(3.8,z);}
  const stripes=canvasTex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.strokeStyle='#c1121f';g.lineWidth=18;for(let i=-64;i<128;i+=42){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.stroke();}});
  stripes.wrapS=stripes.wrapT=THREE.RepeatWrapping;stripes.repeat.set(1,6);
  const caneM=new THREE.MeshStandardMaterial({map:stripes,roughness:.35});
  const curve=new THREE.CatmullRomCurve3([V(0,0,0),V(0,2,0),V(0,2.5,0),V(.3,2.85,0),V(.7,2.6,0),V(.75,2.25,0)]);
  const caneG=new THREE.TubeGeometry(curve,24,.14,8);
  for(const z of[58,45,26,-28,-44])for(const s of[-1,1]){const c=new THREE.Mesh(caneG,caneM);c.position.set(s*5.6,0,z);c.rotation.y=s>0?Math.PI:0;c.castShadow=true;scene.add(c);circle(s*5.6,z,.3);}

  // entrance arch
  for(const s of[-1,1]){box(scene,1.2,6,1.2,mat('#7a1620'),s*4.5,3,56);ball(scene,.7,white,s*4.5,6.4,56);circle(s*4.5,56,.8);}
  const arch=new THREE.Mesh(new THREE.TorusGeometry(4.5,.55,10,40,Math.PI),green);arch.position.set(0,5.6,56);scene.add(arch);
  for(let i=0;i<=30;i++){const a=i/30*Math.PI;bulbs.push(halo(scene,i%2?'#ffd27a':'#ff5a68',.8,Math.cos(a)*4.5,5.6+Math.sin(a)*4.5,56.6,.9));}
  sign(scene,'Christmas Wonderland',7,0,7.6,56.7);

  // central tree + presents
  xmasTree(scene,0,8,13,150,anim);circle(0,8,3.4);
  const present=(x,z,s,c,p=scene,y=0)=>{const g=group(p,x,y,z);box(g,s,s*.8,s,mat(c),0,s*.4,0);box(g,s*1.03,s*.82,s*.18,gold,0,s*.4,0);box(g,s*.18,s*.82,s*1.03,gold,0,s*.4,0);ball(g,s*.14,gold,0,s*.86,0,8);g.rotation.y=rnd()*3;return g;};
  for(let i=0;i<12;i++){const a=i/12*6.283;present(Math.cos(a)*3,8+Math.sin(a)*3,.5+rnd()*.5,['#a3141f','#1d5b8f','#1f6b45','#6b2d8c'][i%4]);}

  // market stalls (food shops)
  for(const[x,z,n]of[[-10,23,'Juice Corner'],[10,23,'Veg Kitchen'],[11,-17,'Ice Cream'],[-11,-17,'Cold Drinks']]){const g=group(scene,x,0,z);g.rotation.y=x<0?Math.PI/2:-Math.PI/2;
    box(g,4,1.1,1.4,wood,0,.55,0);for(const s of[-1.9,1.9])cyl(g,.08,.08,3,wood,s,1.5,-.5);
    for(let i=0;i<8;i++){const a=box(g,.55,.12,2.4,i%2?white:red,-1.93+i*.55,3.05,0);a.rotation.x=.25;}
    for(let i=0;i<9;i++)ball(g,.17,mat(['#e9b44c','#a3141f','#f1f6ff'][i%3]),-1.6+i*.4,1.28,.2);
    sign(g,n,3,0,2.5,.75);stringLights(g,V(-2,2.8,1.1),V(2,2.8,1.1),9);
    const orn=ball(g,.22,glow('#ff5a68',1),1.6,2.15,.8);anim.push(t=>{orn.position.x=1.6+Math.sin(t*2+x)*.12;});rect(x,z,1.8,4.2);}

  // ferris wheel with open gondolas
  const fw=group(scene,36,10.7,30);fw.rotation.y=-.9;
  const rim=new THREE.Group();fw.add(rim);
  for(const zz of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(7.5,.14,8,60),gold);r.position.z=zz;rim.add(r);
    for(let i=0;i<10;i++){const s=box(rim,.08,15,.08,white,0,0,zz);s.rotation.z=i/10*3.1416;}}
  const cabs=[];for(let i=0;i<10;i++){const a=i/10*6.283,c=group(fw),m=mat(['#a3141f','#1d5b8f','#1f6b45'][i%3]);
    box(c,2,.15,1.6,m,0,-2.55,0);box(c,2,.9,.12,m,0,-2.05,-.75);box(c,1.5,.12,.55,wood,0,-2.05,-.35);box(c,2,.35,.08,m,0,-2.3,.78);
    for(const s of[-.96,.96]){box(c,.08,.55,1.6,m,s,-2.22,0);for(const z of[-.74,.74])box(c,.06,2.4,.06,gold,s,-1.35,z);}
    const rf=cone(c,1.55,.55,white,0,.1,0,4);rf.rotation.y=Math.PI/4;halo(c,'#ffd27a',1.6,0,-.35,0,.55);
    cyl(c,.06,.06,1.9,gold,0,0,0).rotation.x=Math.PI/2;cabs.push([c,a]);bulbs.push(halo(rim,'#ffd27a',.7,Math.cos(a)*7.5,Math.sin(a)*7.5,1.05));}
  for(const zz of[-1.6,1.6])for(const s of[-1,1]){const l=box(fw,.35,11.8,.35,red,s*2.5,-5.3,zz);l.rotation.z=s*.44;}
  let spin=0,riding=false;const ferris={cab:cabs[0][0],board(){riding=true;spin=-Math.PI/2;},leave(){riding=false;},step(dt){spin+=dt*.2;return dt*.2/(Math.PI*2);}};
  anim.push((t,dt=0)=>{if(!riding)spin+=dt*.18;rim.rotation.z=spin;cabs.forEach(([c,a])=>c.position.set(Math.cos(a+spin)*7.5,Math.sin(a+spin)*7.5,0));});
  circle(36,30,4.5);

  // frozen lake + bridge (walkable strip along x)
  const lake=new THREE.Mesh(new THREE.CircleGeometry(12,48),mat('#6fa8d6',{roughness:.06,metalness:.55}));lake.rotation.x=-Math.PI/2;lake.position.set(-30,.05,30);lake.receiveShadow=true;scene.add(lake);
  col.push({x:-30,z:30,r:12,bridge:1});
  for(let i=0;i<26;i++){const x=-42.5+i;box(scene,.92,.18,4,wood,x,.14,30);for(const s of[-2,2]){box(scene,.15,1,.15,wood,x,.65,30+s);box(scene,1,.14,.22,white,x,1.18,30+s);}}

  // railway, station, train
  for(const r of[71.3,72.7]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.1,6,200),dark);t.rotation.x=-Math.PI/2;t.position.y=.12;scene.add(t);}
  for(let i=0;i<220;i++){const a=i/220*6.283,s=box(scene,2.4,.08,.5,wood,Math.cos(a)*72,.05,Math.sin(a)*72);s.rotation.y=-a;}
  const stn=group(scene,44,0,-44);stn.rotation.y=-.785;box(stn,9,.5,3,mat('#8a8f9f'),0,.25,1);box(stn,6,3,2.4,mat('#7a3b2a'),0,1.75,-.5);box(stn,9,.3,4.4,white,0,3.9,.5);
  for(const s of[-4,4])cyl(stn,.1,.1,3.4,dark,s,2,2);sign(stn,'North Pole Station',6,0,3.2,1.9);for(const s of[-1.8,1.8])box(stn,1,1.1,.1,win,s,1.9,.72);circle(44,-44,4.5);
  const cars=[0,1,2,3].map(i=>{const g=group(scene);const c=['#a3141f','#8c1622','#1f6b45','#6b2d8c'][i],m=mat(c);
    for(const s of[-1.2,1.2])for(const z of[-1.5,1.5]){const wl=cyl(g,.38,.38,.2,dark,s,.45,z);wl.rotation.z=Math.PI/2;}
    if(i===1){ // hollow passenger carriage you can sit in
      box(g,2.7,.16,4.7,wood,0,.7,0);for(const s of[-1.3,1.3]){box(g,.1,.8,4.7,m,s,1.18,0);box(g,.14,.1,4.7,gold,s,1.6,0);for(const z of[-2.3,-.75,.75,2.3])box(g,.1,1.6,.14,m,s,2.4,z);}
      for(const z of[-2.32,2.32]){box(g,2.7,.8,.1,m,0,1.18,z);for(const x of[-1,1])box(g,.6,1.6,.1,m,x,2.4,z);}
      box(g,2.9,.18,5,white,0,3.28,0);box(g,2.1,.16,.7,red,0,1.14,-1.45);box(g,2.1,.8,.14,red,0,1.5,-1.85);
      for(const z of[-1.6,0,1.6])halo(g,'#ffcf80',.9,0,3.05,z,.8);for(let k=0;k<9;k++)halo(g,['#ffd27a','#ff5a68','#8dffa8'][k%3],.22,-1.2+k*.3,3.0,-2.2,.95);
    }else{box(g,2,1.4,3.2,m,0,1.3,0);box(g,2.2,.2,3.4,white,0,2.1,0);if(!i){cyl(g,.3,.2,1,dark,0,2.7,1);halo(g,'#fff1b0',3,0,1.3,1.9,.8);}
      for(const s of[-1.02,1.02])box(g,.05,.55,2,win,s,1.45,0);}
    return g;});
  let ta=-.71,onboard=false;
  const trainRide={cab:cars[1],board(){onboard=true;ta=-.71;},leave(){onboard=false;},step(dt){ta+=dt*.16;return dt*.16/(Math.PI*2);}}; // waits at the station until started
  anim.push((t,dt=0)=>{if(!onboard)ta+=dt*.085;cars.forEach((g,i)=>{const a=ta-i*.075;g.position.set(Math.cos(a)*72,0,Math.sin(a)*72);g.rotation.y=-a;});});

  // grove trees (sway)
  for(const[x,z]of[[-9,52],[10,51],[-22,48],[22,44],[24,14],[-24,8],[-10,-44],[11,-42],[38,-24],[-40,-12],[-16,-18],[16,-18],[50,22],[-52,30],[-30,50],[30,50]]){const tr=xmasTree(scene,x,z,5+rnd()*3);circle(x,z,1.3);anim.push(t=>tr.rotation.z=Math.sin(t*1.1+x)*.015);}

  // ---- hidden surprises ----
  const sur={};
  const spot=(id,x,z,obj,label)=>{const h=halo(scene,'#ffe9a8',2.2,x,2,z,.8);anim.push(t=>{h.position.y=2+Math.sin(t*2+x)*.25;});sur[id]={obj,h};actions.push({id:'s:'+id,x,z,r:2.6,label});};
  spot('gift',-21,42,present(-21,42,1.1,'#c1121f'),'Open the gift box');
  const orn=group(scene,7,0,-40);cyl(orn,.08,.1,2.6,wood,0,1.3,0);box(orn,.9,.1,.1,wood,.35,2.6,0);
  const ob=ball(orn,.55,mat('#a3141f',{metalness:.85,roughness:.15}),.75,1.8,0,24);sign(orn,'8 August',1.6,.75,1.8,.58,0,'#a3141f','#fff');circle(7,-40,.4);
  spot('ornament',7.6,-39,ob,'Touch the ornament');
  const fr=group(scene,42,0,16);box(fr,1.6,2,.15,gold,0,1.6,0);box(fr,1.3,1.7,.18,dark,0,1.6,0);cyl(fr,.07,.07,1,wood,0,.4,0);fr.rotation.y=-1.2;circle(42,16,.6);
  spot('frame',40.8,16.4,fr,'Look at the secret frame');
  const bn=group(scene,-45,0,30);box(bn,.9,.15,2.4,wood,0,.6,0);box(bn,.15,.8,2.4,wood,-.45,1.1,0);for(const z of[-1,1])box(bn,.7,.6,.15,dark,0,.3,z);
  const env=box(bn,.5,.06,.7,mat('#f3e3bd'),.1,.72,0);ball(bn,.09,red,.1,.77,0);spot('hidden',-43.6,30,env,'Read the hidden letter');
  const fo=group(scene,-12,0,-48);cyl(fo,2.2,2.5,.8,mat('#9aa6bd'),0,.4,0,24);const wat=cyl(fo,1.9,1.9,.1,mat('#4fb8ff',{emissive:'#1b6fb0',roughness:.1}),0,.82,0,24);cyl(fo,.25,.4,1.6,mat('#9aa6bd'),0,1.5,0);cyl(fo,.9,.3,.35,mat('#9aa6bd'),0,2.4,0);
  const drops=[...Array(18)].map(()=>halo(fo,'#bfe8ff',.35,0,2.5,0,.9));let burst=1;
  anim.push(t=>drops.forEach((d,i)=>{const f=(t*.7+i/18)%1,a=i*2.4;d.position.set(Math.cos(a)*f*1.6*burst,2.6+f*2*burst-f*f*3.6*burst,Math.sin(a)*f*1.6*burst);}));
  circle(-12,-48,2.6);spot('fountain',-9,-48,{fountain:v=>burst=v,position:fo.position},'Make a wish');

  // ---- final tree ----
  const big=xmasTree(scene,0,-64,24,330,anim);circle(0,-64,6);
  const ring=new THREE.Mesh(new THREE.RingGeometry(2.4,3,40),new THREE.MeshBasicMaterial({color:'#ff6f8b',transparent:true,opacity:.7}));ring.rotation.x=-Math.PI/2;ring.position.set(0,.1,-54);scene.add(ring);
  anim.push(t=>ring.scale.setScalar(1+Math.sin(t*3)*.06));
  for(let i=0;i<8;i++){const a=i/8*6.283;present(Math.cos(a)*6,-64+Math.sin(a)*6,1.2,['#a3141f','#1d5b8f','#e9b44c','#1f6b45'][i%4]);}

  // Santa sleigh in the sky
  const sl=group(scene);box(sl,2.4,1,1.3,red,0,0,0);box(sl,2.8,.15,1.6,gold,0,-.7,0);ball(sl,.5,red,-.2,.8,0);ball(sl,.3,white,.1,1.25,0);cone(sl,.3,.6,red,-.1,1.75,0);
  for(let i=0;i<3;i++){box(sl,1,.6,.45,wood,3+i*1.8,.2,0);ball(sl,.3,wood,3.6+i*1.8,.7,0);}halo(sl,'#ff3040',1.5,8.2,.7,0,1);
  for(let i=1;i<9;i++)halo(sl,'#ffe28a',1.4-i*.13,-1.4-i*.9,-.3,0,.7);
  anim.push(t=>{const a=-t*.12;sl.position.set(Math.cos(a)*55,26+Math.sin(t)*1.5,Math.sin(a)*55);sl.rotation.y=-a+Math.PI/2;});

  return {anim,col,actions,sur,big,ferris,trainRide,bounds:{x:0,z:0,r:68}};
}
