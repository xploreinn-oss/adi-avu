import * as THREE from 'three';
export const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const mats = {};
export function mat(color, o={}) { const k=color+JSON.stringify(o); return mats[k] ||= new THREE.MeshStandardMaterial({color, roughness:.8, ...o}); }
export const glow = (c,i=2)=>mat(c,{emissive:c,emissiveIntensity:i});
function add(p,g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
export const box=(p,w,h,d,m,x,y,z)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
export const cyl=(p,a,b,h,m,x,y,z,s=14)=>add(p,new THREE.CylinderGeometry(a,b,h,s),m,x,y,z);
export const cone=(p,r,h,m,x,y,z,s=12)=>add(p,new THREE.ConeGeometry(r,h,s),m,x,y,z);
export const ball=(p,r,m,x,y,z,s=14)=>add(p,new THREE.SphereGeometry(r,s,Math.max(6,s*.7|0)),m,x,y,z);
export const group=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
let dot;
export function halo(p,color,size,x,y,z,op=.6){
  dot ||= canvasTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));
  s.scale.setScalar(size);s.position.set(x,y,z);p.add(s);return s;
}
export function sign(p,text,w,x,y,z,ry=0,bg='#4a0f14',fg='#ffdf9e'){
  const t=canvasTex(1024,192,(g)=>{g.fillStyle=bg;g.fillRect(0,0,1024,192);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(10,10,1004,172);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=110;do{g.font=`700 ${s}px "Mountains of Christmas", serif`;s-=4;}while(g.measureText(text).width>950);g.fillText(text,512,100);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.1875),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m;
}
export function xmasTree(p,x,z,h,lights=0,anim){
  const g=group(p,x,0,z);cyl(g,h*.035,h*.05,h*.2,mat('#4a2e1c'),0,h*.1,0);
  for(let i=0;i<5;i++){const r=h*(.3-i*.047),y=h*(.24+i*.15);cone(g,r,h*.27,mat('#14432f'),0,y,0,14);cone(g,r*.55,h*.1,mat('#e8f2ff'),0,y+h*.095,0,14);}
  const list=[],cols=['#ffd27a','#ff4d5e','#6fc3ff','#fff3c4'];
  for(let i=0;i<lights;i++){const f=i/lights,a=f*Math.PI*14,y=h*(.14+f*.72),r=h*(.29*(1-f)+.035);
    list.push(halo(g,cols[i%4],h*.05,Math.cos(a)*r,y,Math.sin(a)*r,.9));
    if(i%4===0)ball(g,h*.018,mat(cols[(i/4)%3|0],{metalness:.7,roughness:.25}),Math.cos(a+.3)*r,y-h*.03,Math.sin(a+.3)*r,8);}
  if(lights){const s=ball(g,h*.035,glow('#ffd35c',3),0,h*.99,0,6);halo(g,'#ffd35c',h*.28,0,h*.99,0);anim?.push(t=>{s.rotation.y=t;list.forEach((l,i)=>l.material.opacity=(.55+.45*Math.sin(t*2.5+i*1.7))*(g.userData.boost?1.4:.85));});}
  return g;
}
