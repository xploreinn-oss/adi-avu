// Our Home, the Toy Shop and Cocoa Corner: walk-in interiors and the things to do in them.
import * as THREE from 'three';
import {V,mat,glow,box,cyl,cone,ball,group,canvasTex,halo,sign,xmasTree} from './util.js';
import {room} from './rooms.js';

export const BED={x:1191,z:-7.5,w:2.6,d:2.4,h:.8};
export const TOYS=[['teddy','Teddy bear',6],['car','Toy car',4],['train','Little train',8],['bunny','Plush bunny',5]];
export function toy(p,id,x,y,z){
  const g=group(p,x,y,z),brown=mat('#a9713f'),white=mat('#f4efe8'),red=mat('#c0262f'),dark=mat('#1c2233'),gold=mat('#e9b44c',{metalness:.7,roughness:.3});
  if(id==='teddy'||id==='bunny'){const m=id==='teddy'?brown:white;ball(g,.28,m,0,.28,0);ball(g,.2,m,0,.66,0);for(const s of[-1,1]){const e=ball(g,.08,m,s*.14,id==='bunny'?.96:.84,0);if(id==='bunny')e.scale.y=2.4;ball(g,.1,m,s*.27,.3,.08);ball(g,.11,m,s*.15,.08,.18);ball(g,.025,dark,s*.07,.7,.18,8);}ball(g,.05,dark,0,.63,.2,8);box(g,.24,.07,.06,red,0,.48,.2);}
  if(id==='car'){box(g,.7,.2,.36,red,0,.18,0);box(g,.36,.18,.32,mat('#7fd0ff'),-.04,.36,0);for(const a of[-.22,.22])for(const b of[-.19,.19])cyl(g,.09,.09,.07,dark,a,.09,b).rotation.x=Math.PI/2;}
  if(id==='train'){const c=cyl(g,.15,.15,.4,mat('#1f6b45'),.12,.28,0);c.rotation.z=Math.PI/2;box(g,.26,.42,.34,red,-.2,.34,0);cyl(g,.05,.07,.18,gold,.24,.48,0);for(const a of[-.22,.02,.24])for(const b of[-.17,.17])cyl(g,.08,.08,.06,dark,a,.08,b).rotation.x=Math.PI/2;}
  return g;
}
const light=(g,x,y,z,c,i,d)=>{const l=new THREE.PointLight(c,i,d,1.6);l.position.set(x,y,z);g.add(l);return l;};
function door(g,z){box(g,2.4,3.6,.2,mat('#4a2a18'),0,1.8,z);ball(g,.1,mat('#e9b44c',{metalness:.8}),.8,1.8,z-.15);}
function table(g,x,z,col,ox){const w=mat('#8a5a32');cyl(g,1.1,1.1,.12,w,x,1,z,24);cyl(g,.12,.2,1,w,x,.5,z);col.push({x:ox+x,z,r:1.1});}

export function buildHome(scene,photos,loader){
  const ox=1200,g=room(scene,ox,30,24,'#7a4a52'),anim=[],col=[],actions=[],frames=[];
  const wood=mat('#8a5a32'),red=mat('#a3141f'),white=mat('#f1ece4'),gold=mat('#e9b44c',{metalness:.8,roughness:.25}),dark=mat('#1c2233'),green=mat('#1f6b45');
  const act=(id,x,z,label,r=2)=>actions.push({id,x:ox+x,z,r,label});
  const block=(x,z,w,d)=>col.push({x:ox+x,z,w,d});
  const wall=(x,z,w,d)=>{box(g,w*2,1.3,d*2,mat('#5b333c'),x,.65,z);box(g,w*2+.1,.1,d*2+.1,gold,x,1.32,z);block(x,z,w,d);};
  wall(-10,-1,5,.15);wall(10,-1,5,.15);wall(0,-7,.15,5); // bedroom | games room, with a hallway in the middle
  sign(g,'Our Home',6,0,5.6,-11.9);door(g,11.9);act('exit',0,10.5,'Go outside');
  light(g,-7,6,5,'#ffd9a0',60,22);light(g,8,6,5,'#ffe6bd',60,22);light(g,-8,5,-7,'#ffb6c8',40,18);light(g,8,5,-7,'#b9d4ff',40,18);

  // living room (front left)
  sign(g,'Living Room',3.4,-14.9,4.6,5,Math.PI/2);
  box(g,.9,3,4.4,mat('#8d4a3a'),-14.5,1.5,5);box(g,1.3,.25,5,wood,-14.3,3.1,5);box(g,.2,1.6,2.2,mat('#120a08'),-14.02,.9,5);block(-14.4,5,.7,2.3);
  const fire=[...Array(8)].map((_,i)=>halo(g,i%2?'#ff8a1e':'#ffd05a',.9,-13.8,.6,5,.85));const hearth=light(g,-13,1.6,5,'#ff8a3c',25,10);
  let burning=true;anim.push(t=>fire.forEach((f,i)=>{f.visible=burning;const p=(t*1.3+i/8)%1;f.position.set(-13.85,.3+p*1.3,5+Math.sin(i*5+t*3)*.6*(1-p));f.scale.setScalar(1.1*(1-p)+.2);}));
  act('h:fire',-13,5,'Light / put out the fire');
  box(g,4.6,.55,1.4,red,-8,.3,3);box(g,4.6,1.2,.35,red,-8,1,2.3);for(const s of[-2.45,2.45])box(g,.35,.9,1.5,red,-8+s,.55,3);for(const s of[-1.3,1.3])box(g,.8,.55,.25,white,-8+s,.85,2.6).rotation.x=-.2;
  act('h:sofa',-8,4,'Sit together on the sofa');
  const tree=xmasTree(g,-13,10,5.2,60,anim);block(-13,10,1.2,1.2);
  const gifts=[[-11.4,10.4,'#a3141f'],[-12,8.6,'#1d5b8f'],[-10.6,9.4,'#6b2d8c']];for(const[x,z,c]of gifts){box(g,.8,.6,.8,mat(c),x,.3,z);box(g,.83,.62,.14,gold,x,.3,z);ball(g,.12,gold,x,.68,z,8);}
  act('h:gift',-10.8,9.6,'Open a present',1.8);
  box(g,3.6,.8,.8,wood,-8,.4,11.4);const tvTex=[];const tv=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2),new THREE.MeshBasicMaterial({color:'#101420',toneMapped:false}));tv.position.set(-8,2,11.3);tv.rotation.y=Math.PI;g.add(tv);box(g,3.6,2.2,.1,dark,-8,2,11.42);block(-8,11.4,1.8,.5);
  for(const p of[photos.main,...(photos.wall||[])].filter(p=>p?.src))loader.load(p.src,t=>{t.colorSpace=THREE.SRGBColorSpace;tvTex.push(t);});
  let channel=-1;act('h:tv',-8,9.6,'TV: our memories (next)');

  // kitchen (front right)
  sign(g,'Kitchen',3.4,14.9,4.6,6,-Math.PI/2);
  box(g,1.4,1.1,8,white,14.2,.55,5);box(g,1.6,.12,8.2,dark,14.2,1.16,5);block(14.2,5,.8,4.1);
  box(g,1.2,2.6,1.4,mat('#cfd6de',{metalness:.6,roughness:.3}),14.2,1.3,10.2);block(14.2,10.2,.7,.8);
  for(const z of[2.4,3.6])cyl(g,.3,.3,.06,glow('#ff5a1e',.8),14.1,1.24,z);cyl(g,.3,.25,.35,red,14.1,1.42,2.4);
  for(let i=0;i<7;i++)cyl(g,.16,.16,.07,mat('#c98a45'),14+((i%2)*.35),1.26,5.6+i*.3);
  act('h:cocoa',12.6,2.8,'Make hot chocolate');act('h:cookies',12.6,6,'Bake cookies');act('h:pizza',12.6,8.6,'Make a pizza');
  table(g,7,5,col,ox);for(let i=0;i<4;i++){const a=i*Math.PI/2;box(g,.8,.55,.8,wood,7+Math.cos(a)*1.7,.28,5+Math.sin(a)*1.7);}
  cyl(g,.25,.25,.3,white,7,1.22,5);cone(g,.18,.45,red,7,1.6,5);

  // bedroom (back left)
  sign(g,'Our Bedroom',4,-8,5.2,-11.9);
  const bx=BED.x-ox;box(g,BED.w*2,.45,BED.d*2,wood,bx,.25,BED.z);box(g,BED.w*2-.2,.35,BED.d*2-.2,white,bx,.62,BED.z);box(g,BED.w*2-.15,.1,BED.d*1.3,mat('#c0455f'),bx,.82,BED.z+.8);
  box(g,BED.w*2,2,.3,wood,bx,1,BED.z-BED.d-.15);for(const s of[-1.2,1.2])box(g,1.5,.3,.9,mat('#ffd7df'),bx+s,.98,BED.z-1.6);
  for(const s of[-3.2,3.2]){box(g,.9,.8,.9,wood,bx+s,.4,BED.z-1.9);ball(g,.22,glow('#ffd9a0',2),bx+s,1.2,BED.z-1.9);halo(g,'#ffcf80',1.6,bx+s,1.2,BED.z-1.9,.5);}
  for(let i=0;i<22;i++)halo(g,['#ffd27a','#ff8fb0','#fff3c4'][i%3],.4,-14+i*.6,4.4-Math.abs(Math.sin(i*.6))*.35,-11.8,.9);
  act('h:jump',bx,-4.4,'Jump on the bed',1.8);act('h:sleep',-13,-8,'Snuggle and sleep',2);act('h:pillow',-4,-4,'Pillow fight!',2.4);
  [[-13.6,-2.4],[-2,-10.6],[-3,-2.4]].forEach(([x,z])=>box(g,.9,.35,.6,mat('#ffd7df'),x,.2,z));
  // framed photos over the bed
  (photos.wall||[]).filter(p=>p.src).slice(0,3).forEach((item,i)=>{const f=group(g,bx-3+i*3,3,-11.85);box(f,2,2,.08,gold,0,0,0);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.8),new THREE.MeshBasicMaterial({color:'#e8e2d8',toneMapped:false}));m.position.z=.06;f.add(m);
    loader.load(item.src,t=>{t.colorSpace=THREE.SRGBColorSpace;const a=t.image.width/t.image.height;m.scale.set(Math.min(1,a),Math.min(1,1/a),1);m.material.map=t;m.material.needsUpdate=true;});});

  // games room + toy shelf (back right)
  sign(g,'Play Room',3.6,8,5.2,-11.9);
  box(g,7,.15,.9,wood,8,1.5,-11.4);box(g,7,.15,.9,wood,8,2.8,-11.4);const shelf=group(g,0,0,0);
  act('h:toys',8,-9.6,'Look at our toys');
  for(const x of[11,13]){box(g,1.2,2.4,1,mat(x>12?'#1d5b8f':'#6b2d8c'),x,1.2,-4);box(g,.9,.8,.06,glow('#7fd0ff',1.2),x,1.8,-3.48);block(x,-4,.6,.5);}
  act('h:arcade',12,-2.6,'Play the arcade');
  cyl(g,.5,.5,.5,dark,4,.25,-6);const disco=ball(g,.55,mat('#dfe6ff',{metalness:1,roughness:.15}),4,4.6,-6,12);cyl(g,.02,.02,2,gold,4,5.8,-6);anim.push(t=>disco.rotation.y=t);
  act('h:dance',4,-6,'Dance together',2.2);

  const showToys=owned=>{shelf.clear();owned.forEach((id,i)=>toy(shelf,id,5.2+(i%7)*.95,i<7?1.58:2.88,-11.3));};
  return {anim,col,actions,frames,box:{x:ox,z:0,w:14.4,d:11.4},spawn:V(ox,0,8.5),showToys,
    toggleFire(){burning=!burning;hearth.intensity=burning?25:0;return burning;},
    nextChannel(){if(!tvTex.length)return false;channel=(channel+1)%tvTex.length;tv.material.map=tvTex[channel];tv.material.color.set('#fff');tv.material.needsUpdate=true;return true;}};
}

export function buildToyShop(scene){
  const ox=1500,g=room(scene,ox,16,16,'#2f5d6b'),col=[],actions=[],wood=mat('#8a5a32');
  sign(g,'Toy & Gift Shop',7,0,5.4,-7.9);door(g,7.9);light(g,0,6,0,'#ffe0b0',80,24);
  actions.push({id:'exit',x:ox,z:6.6,r:1.8,label:'Leave the shop'});
  TOYS.forEach(([id,name,price],i)=>{const x=-4.8+i*3.2;box(g,2,1,1,wood,x,.5,-5.5);const t=toy(g,id,x,1,-5.5);t.scale.setScalar(1.4);col.push({x:ox+x,z:-5.5,w:1,d:.5});
    sign(g,`${name} $${price}`,2.4,x,.55,-4.95);actions.push({id:'h:buy:'+id,x:ox+x,z:-4,r:1.5,label:`Buy ${name} ($${price})`});});
  for(const s of[-7.4,7.4])for(const y of[1.4,2.8]){box(g,.8,.12,9,wood,s,y,0);for(let i=0;i<7;i++)toy(g,TOYS[(i+(y>2)+(s>0))%4][0],s,y+.06,-3.8+i*1.25).rotation.y=s>0?-Math.PI/2:Math.PI/2;}
  return {anim:[],col,actions,frames:[],box:{x:ox,z:0,w:6.4,d:7.4},spawn:V(ox,0,4.5)};
}

export function buildCocoa(scene){
  const ox=1800,g=room(scene,ox,16,16,'#53407a'),col=[],actions=[],wood=mat('#8a5a32');
  sign(g,'Cocoa Corner',7,0,5.4,-7.9);door(g,7.9);light(g,0,6,0,'#ffd2a0',80,24);
  actions.push({id:'exit',x:ox,z:6.6,r:1.8,label:'Leave the café'});
  box(g,8,1.2,1.2,wood,0,.6,-5.6);col.push({x:ox,z:-5.6,w:4,d:.6});for(let i=0;i<6;i++)cyl(g,.16,.13,.34,mat(i%2?'#f1ece4':'#c0262f'),-3+i*1.2,1.38,-5.5);
  actions.push({id:'h:cocoa',x:ox-2,z:-4,r:1.8,label:'Order hot chocolate'},{id:'h:cookies',x:ox+2,z:-4,r:1.8,label:'Order cookies'});
  for(const x of[-4,4]){table(g,x,1,col,ox);for(const s of[-1.8,1.8])box(g,.8,.55,.8,wood,x+s,.28,1);ball(g,.18,glow('#ffd35c',2),x,1.3,1);halo(g,'#ffcf80',1.8,x,1.3,1,.5);}
  return {anim:[],col,actions,frames:[],box:{x:ox,z:0,w:7.4,d:7.4},spawn:V(ox,0,4.5)};
}
