import * as THREE from 'three';
import {V,mat,glow,box,cyl,cone,ball,group,canvasTex,halo,sign,xmasTree} from './util.js';
import {makeCharacter} from './characters.js';

const floorTex=()=>{const t=canvasTex(512,512,g=>{for(let i=0;i<16;i++){g.fillStyle=`hsl(24,48%,${22+(i*7)%11}%)`;g.fillRect(i*32,0,31,512);g.fillStyle='#2a150a';g.fillRect(i*32,(i*197)%512,31,3);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,4);return t;};
export function room(scene,ox,w,d,wall){
  const g=group(scene,ox,0,0);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:floorTex(),roughness:.35,metalness:.1}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;g.add(f);
  const m=mat(wall,{side:THREE.FrontSide});
  [[0,-d/2,0,w],[0,d/2,Math.PI,w],[-w/2,0,Math.PI/2,d],[w/2,0,-Math.PI/2,d]].forEach(([x,z,r,len])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(len,8),m);p.position.set(x,4,z);p.rotation.y=r;g.add(p);
    const s=box(g,len,.5,.12,mat('#4a2a18'),x,.25,z);s.rotation.y=r;const c=box(g,len,.25,.2,mat('#e9b44c',{metalness:.7,roughness:.3}),x,6.6,z);c.rotation.y=r;});
  return g;
}
const light=(g,x,y,z,c,i,dist)=>{const l=new THREE.PointLight(c,i,dist,1.6);l.position.set(x,y,z);g.add(l);};

export function buildMuseum(scene,photos,loader){
  const ox=600,g=room(scene,ox,24,36,'#5a1822'),anim=[],col=[],actions=[],frames=[];
  const gold=mat('#e9b44c',{metalness:.8,roughness:.25});
  function frame(x,y,z,ry,w,h,item){
    const f=group(g,x,y,z);f.rotation.y=ry;box(f,w+.3,h+.3,.12,gold,0,0,0);
    const empty=canvasTex(384,480,(c)=>{c.fillStyle='#f4ead2';c.fillRect(0,0,384,480);c.fillStyle='#8a6a3a';c.textAlign='center';c.font='90px serif';c.fillText('📷',192,210);c.font='32px Kalam,cursive';c.fillText('Our photo goes here',192,300);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:item.tex||empty,color:'#e8e2d8',toneMapped:false}));m.position.z=.07;f.add(m);
    if(item.src)loader.load(item.src,t=>{t.colorSpace=THREE.SRGBColorSpace;const ia=t.image.width/t.image.height; // the frame takes the photo's shape, so nothing is cut off
      const nw=Math.min(w*1.15,h*ia),nh=nw/ia;f.scale.set((nw+.3)/(w+.3),(nh+.3)/(h+.3),1);m.material.map=t;m.material.needsUpdate=true;},undefined,()=>console.warn('Photo not found:',item.src));
    m.userData.photo=item;frames.push(m);halo(f,'#ffd08a',1.6,0,h/2+.45,.25,.35);
    const n=V(Math.sin(ry),0,Math.cos(ry));
    if(y<5)actions.push({id:'photo',item,x:ox+x+n.x*1.8,z:z+n.z*1.8,r:1.7,label:'View photo'});
  }
  // one big main photo, the rest spread evenly along both side walls
  frame(0,3.5,-17.9,0,4.2,5,photos.main||{src:'',caption:'Our main photo'});
  halo(g,'#ffd08a',9,0,3.5,-17.3,.22);light(g,0,5,-14,'#ffe0b0',35,14);
  const wall=(photos.wall||[]).filter(p=>p.src).slice(0,20);
  const list=wall.length?wall:Array.from({length:12},()=>({src:'',caption:''}));
  const left=Math.ceil(list.length/2);
  [[list.slice(0,left),-11.9,Math.PI/2],[list.slice(left),11.9,-Math.PI/2]].forEach(([items,x,ry])=>{
    const step=Math.min(4.6,28/Math.max(items.length,1)),w=Math.min(2.4,step-.55);
    items.forEach((it,i)=>frame(x,2.8,((items.length-1)/2-i)*step-1,ry,w,w*1.25,it));});
  // two special frames on the back wall, one each side of the main photo
  (photos.back||[]).slice(0,2).forEach((it,i)=>{const s=i?1:-1;frame(s*7.2,3.4,-17.9,0,i?4.4:3,3.75,it);halo(g,'#ffd08a',5,s*7.2,3.4,-17.4,.16);});
  // note from Babu, beside the door
  const note=canvasTex(640,800,c=>{c.fillStyle='#f3e3bd';c.fillRect(0,0,640,800);c.fillStyle='#5a2a14';c.textAlign='center';c.font='700 70px "Mountains of Christmas",serif';c.fillText('A Note From Babu',320,200);c.font='110px serif';c.fillText('💌',320,420);c.font='36px Kalam,cursive';c.fillText('Tap to read, Jaanu',320,560);});
  frame(-7,3,17.9,Math.PI,2,2.5,{note:true,tex:note});
  // central installation: rotating heart tree in a glass case
  box(g,3,.9,3,mat('#3b2014'),0,.45,0);
  const hs=new THREE.Shape();hs.moveTo(0,-1);hs.bezierCurveTo(-1.8,.3,-.8,1.6,0,.6);hs.bezierCurveTo(.8,1.6,1.8,.3,0,-1);
  const heart=new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:.3,bevelSize:.12,bevelThickness:.12,bevelSegments:5}),mat('#d11f3c',{metalness:.6,roughness:.2,emissive:'#5a0814'}));heart.position.y=2.4;g.add(heart);
  anim.push(t=>{heart.rotation.y=t*.6;heart.scale.setScalar(.55+Math.sin(t*3)*.025);});
  const glass=mat('#cfe8ff',{transparent:true,opacity:.13,roughness:0,metalness:.9,depthWrite:false});box(g,2.8,2.8,2.8,glass,0,2.4,0);col.push({x:ox,z:0,w:1.7,d:1.7});
  sign(g,'8 August',2.4,0,.55,1.52);
  for(const[x,z,icon]of[[-5,4,'ring'],[5,-4,'globe']]){box(g,1.2,1.2,1.2,mat('#3b2014'),x,.6,z);box(g,1.1,1,1.1,glass,x,1.7,z);
    if(icon==='globe')ball(g,.35,mat('#3f8fd0',{metalness:.4,roughness:.2}),x,1.6,z);else{const r=new THREE.Mesh(new THREE.TorusGeometry(.28,.07,10,30),gold);r.position.set(x,1.6,z);g.add(r);anim.push(t=>r.rotation.y=t);}col.push({x:ox+x,z,w:.7,d:.7});}
  for(const z of[-10,4,14]){const c=group(g,0,6.2,z);cyl(c,.03,.03,1.8,gold,0,.9,0);const r=new THREE.Mesh(new THREE.TorusGeometry(1.1,.06,8,30),gold);r.rotation.x=Math.PI/2;c.add(r);for(let i=0;i<10;i++){const a=i*.628;ball(c,.09,glow('#ffdca0',3),Math.cos(a)*1.1,.15,Math.sin(a)*1.1,8);halo(c,'#ffc46b',.9,Math.cos(a)*1.1,.2,Math.sin(a)*1.1,.6);}light(g,0,5.5,z,'#ffcf8f',55,22);}
  sign(g,'The Museum of Us',7,0,7.2,-17.85);sign(g,'Come back anytime',5,0,4.6,17.9,Math.PI);
  actions.push({id:'exit',x:ox,z:16,r:2.4,label:'Step back into the snow'});
  halo(g,'#ff6f8b',3,0,.3,16,.6);
  return {anim,col,actions,frames,box:{x:ox,z:0,w:11.2,d:17.2},spawn:V(ox,0,13)};
}

export function buildWorkshop(scene){
  const ox=900,g=room(scene,ox,20,20,'#6a4128'),anim=[],col=[],actions=[];
  const wood=mat('#8a5a32'),red=mat('#a3141f'),gold=mat('#e9b44c',{metalness:.8,roughness:.25});
  // fireplace
  box(g,5,3.4,1.2,mat('#8d4a3a'),-4,1.7,-9.4);box(g,5.6,.3,1.6,wood,-4,3.5,-9.3);box(g,2.6,2,.2,mat('#120a08'),-4,1.1,-8.75);
  const fl=[...Array(9)].map((_,i)=>halo(g,i%2?'#ff8a1e':'#ffd05a',1,-4,.6,-8.5,.8));
  anim.push(t=>fl.forEach((f,i)=>{const p=(t*1.3+i/9)%1;f.position.set(-4+Math.sin(i*5+t*3)*.7*(1-p),.4+p*1.4,-8.55);f.scale.setScalar(1.2*(1-p)+.2);}));
  for(let i=0;i<4;i++){const s=cone(g,.22,.7,i%2?red:mat('#1f6b45'),-5.8+i*1.2,2.9,-8.65);s.rotation.x=Math.PI;}
  light(g,-4,2,-7,'#ff8a3c',40,16);light(g,2,6,2,'#ffd9a0',70,26);
  // windows with snow
  const winT=canvasTex(256,256,c=>{const s=c.createLinearGradient(0,0,0,256);s.addColorStop(0,'#0c1a42');s.addColorStop(1,'#5274b8');c.fillStyle=s;c.fillRect(0,0,256,256);c.fillStyle='#fff';for(let i=0;i<130;i++)c.fillRect(i*97%256,i*53%256,3,3);});
  winT.wrapT=THREE.RepeatWrapping;anim.push(t=>winT.offset.y=t*.08);
  for(const[x,z,r]of[[-9.9,-3,Math.PI/2],[-9.9,4,Math.PI/2],[9.9,3,-Math.PI/2]]){const w=group(g,x,3.4,z);w.rotation.y=r;const p=new THREE.Mesh(new THREE.PlaneGeometry(3,2.6),new THREE.MeshBasicMaterial({map:winT}));w.add(p);box(w,3.3,.15,.15,wood,0,1.35,0);box(w,3.3,.25,.4,mat('#fff'),0,-1.35,.1);box(w,.12,2.6,.1,wood,0,0,0);box(w,3,.12,.1,wood,0,0,0);}
  xmasTree(g,6.5,-6.5,6,70,anim);col.push({x:ox+6.5,z:-6.5,r:1.8});col.push({x:ox-4,z:-9,w:2.8,d:1});
  // tables, toys, presents
  for(const[x,z]of[[-7,1],[7,2]]){box(g,2.2,.2,3.4,wood,x,1.1,z);for(const a of[-.9,.9])for(const b of[-1.5,1.5])box(g,.18,1.1,.18,wood,x+a,.55,z+b);
    for(let i=0;i<4;i++){box(g,.45,.45,.45,[red,gold,mat('#1d5b8f'),mat('#1f6b45')][i],x,1.45,z-1.2+i*.8);}col.push({x:ox+x,z,w:1.2,d:1.8});}
  for(let i=0;i<14;i++){const x=3.5+(i%5)*1.1,z=-4.2+(i%3)*.5,s=.5+(i*7%5)*.12,c=mat(['#a3141f','#1d5b8f','#1f6b45','#6b2d8c'][i%4]);box(g,s,s,s,c,x,s/2,z);box(g,s*1.04,s*1.02,s*.16,gold,x,s/2,z);}
  for(let i=0;i<60;i++){const x=-9.8+i*.33;const h=halo(g,['#ffd27a','#ff5a68','#7fd0ff'][i%3],.45,x,5.8-Math.abs(Math.sin(i*.5))*.3,-9.8,.9);anim.push(t=>h.material.opacity=.6+.35*Math.sin(t*3+i));}
  // Santa on chair
  box(g,2,.3,1.6,red,0,.9,-6.3);box(g,2,2.8,.3,red,0,2.2,-7.1);for(const s of[-1.1,1.1])box(g,.3,1.6,1.6,wood,s,.8,-6.3);
  const santa=makeCharacter(g,{name:'Santa',top:'#b3121f',hair:'#eeeeea',pants:'#8f0f19',santa:true});santa.root.position.set(0,0,-4.8);santa.root.scale.setScalar(1.25);
  anim.push((t,dt)=>{santa.update(dt||0,0,t);santa.arms[1].rotation.z=2.2+Math.sin(t*4)*.3;santa.elbows[1].rotation.z=.4;});
  col.push({x:ox,z:-5.8,w:1.4,d:1.5});
  actions.push({id:'santa',x:ox,z:-3,r:2.8,label:'Talk to Santa'},{id:'exit',x:ox,z:8.6,r:2.2,label:'Leave the workshop'});
  sign(g,"Santa's Workshop",6,0,5,-9.85);halo(g,'#ff6f8b',3,0,.3,8.6,.6);
  return {anim,col,actions,frames:[],box:{x:ox,z:0,w:9.3,d:9.3},spawn:V(ox,0,6)};
}
