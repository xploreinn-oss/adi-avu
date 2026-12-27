// things to discover: love spots, food shops, ticket booths, coins, snowman
import * as THREE from 'three';
import {V,mat,glow,box,cyl,cone,ball,group,halo,sign} from './util.js';
export const SHOPS={
  ice:{title:'Ice Cream Parlour',type:'ice',items:[['Vanilla scoop',2,'#fff0c4'],['Chocolate fudge',3,'#5a3220'],['Strawberry swirl',3,'#ff7d9c'],['Butterscotch',4,'#e8a33d']]},
  cold:{title:'Cold Drinks',type:'drink',items:[['Cola',2,'#4a1f14'],['Lemon soda',2,'#dff27a'],['Cold coffee',4,'#a8744a']]},
  juice:{title:'Juice Corner',type:'drink',items:[['Orange juice',3,'#ff9b21'],['Watermelon juice',3,'#ff4d5e'],['Mango shake',4,'#ffc52e']]},
  food:{title:'Veg Kitchen',type:'bowl',items:[['Veg momos',4,'#f3e6cf'],['Veg noodles',5,'#e8b04a'],['Paneer tikka',6,'#e8662c'],['Margherita pizza',6,'#e2452f'],['Gulab jamun',3,'#7a2f16']]}
};
export function buildSpots(scene,world){
  const {anim,col,actions}=world;
  const circle=(x,z,r)=>col.push({x,z,r}),wood=mat('#6b4128'),white=mat('#f1f6ff'),red=mat('#a3141f'),gold=mat('#e9b44c',{metalness:.75,roughness:.3}),dark=mat('#1c2233'),green=mat('#14432f');
  // ticket booths
  const booth=(x,z,ry,name,id,label)=>{const g=group(scene,x,0,z);g.rotation.y=ry;box(g,2.2,1.2,1.4,red,0,.6,0);for(const s of[-1,1])cyl(g,.07,.07,1.6,gold,s,2,.6);
    box(g,2.2,1.6,.15,wood,0,2,-.65);cone(g,2,1,white,0,3.3,0,4).rotation.y=Math.PI/4;box(g,.7,.04,.35,glow('#fff0b0',1),0,1.23,.5);sign(g,name,2.3,0,2.55,.75);halo(g,'#ffcf80',3,0,2,.6,.35);
    circle(x,z,1.4);actions.push({id,x:x+Math.sin(ry)*2.2,z:z+Math.cos(ry)*2.2,r:2.2,label});};
  booth(36,-35,-.785,'Train Tickets','tickets:train','Buy a train ticket');
  booth(27,23,-2.1,'Jhoola Tickets','tickets:jhula','Buy a jhoola ticket');
  // shop signs on the market stalls
  for(const[id,x,z]of[['juice',-10,23],['food',10,23],['ice',11,-17],['cold',-11,-17]])actions.push({id:'shop:'+id,x:x-Math.sign(x)*2.6,z,r:2.4,label:'Visit '+SHOPS[id].title});
  // kiss: mistletoe arch
  {const g=group(scene,27,0,48);for(const s of[-1,1]){cyl(g,.1,.12,3.4,wood,s*1.4,1.7,0);circle(27+s*1.4,48,.3);}box(g,3,.18,.18,wood,0,3.4,0);
    for(let i=0;i<14;i++)ball(g,.13,green,(Math.random()-.5)*.7,3.1-Math.random()*.4,(Math.random()-.5)*.4,7);for(let i=0;i<6;i++)ball(g,.055,white,(Math.random()-.5)*.6,2.9-Math.random()*.2,.15,6);
    sign(g,'Mistletoe',1.8,0,3.8,0);halo(g,'#ff8fb0',3,0,3,0,.3);actions.push({id:'m:kiss',x:27,z:48,r:1.6,label:'Under the mistletoe… kiss'});}
  // hug: heart lantern
  {const g=group(scene,-30,0,-33);cyl(g,.08,.1,3,dark,0,1.5,0);const s=new THREE.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.9,.15,-.4,.8,0,.3);s.bezierCurveTo(.4,.8,.9,.15,0,-.5);
    const h=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.2,bevelSize:.06,bevelThickness:.06}),glow('#ff3b62',1.4));h.position.set(0,3.5,-.1);g.add(h);halo(g,'#ff5a80',4,0,3.5,0,.5);
    anim.push(t=>h.rotation.y=t*.8);circle(-30,-33,.35);actions.push({id:'m:hug',x:-30,z:-31.3,r:1.8,label:'Hug under the heart lantern'});}
  // lift: flower ring
  {const g=group(scene,20,0,-48);const ring=new THREE.Mesh(new THREE.TorusGeometry(2,.14,8,40),green);ring.position.set(0,2,-1);g.add(ring);
    for(let i=0;i<22;i++){const a=i/22*6.283;ball(g,.17,mat(i%2?'#ff6f8b':'#f6d6de'),Math.cos(a)*2,2+Math.sin(a)*2,-.95,7);}halo(g,'#ffc0cf',5,0,2,-1,.2);
    circle(18,-49,.3);circle(22,-49,.3);actions.push({id:'m:carry',x:20,z:-47.5,r:1.8,label:'Take her in your arms'});}
  // proposal: middle of the lake bridge
  {for(const s of[-1,1]){for(let i=-2;i<=2;i++)halo(scene,'#ff8fb0',.5,-30+i*.8,1.35,30+s*2,.8);}actions.push({id:'m:propose',x:-30,z:30,r:2,label:'Propose to her here 💍'});}
  // snowman, built in three taps
  {const g=group(scene,19,0,33),parts=[ball(g,.7,white,0,.6,0),ball(g,.5,white,0,1.55,0),ball(g,.34,white,0,2.25,0)];const face=group(g,0,2.25,0);
    cone(face,.07,.35,mat('#ff8a1e'),0,0,.45).rotation.x=Math.PI/2;for(const s of[-1,1])ball(face,.045,dark,s*.12,.1,.3,8);cyl(face,.22,.22,.3,red,0,.4,0);cyl(face,.32,.32,.04,red,0,.26,0);
    let n=0;const show=()=>{parts.forEach((p,i)=>p.visible=i<n);face.visible=n>3;};show();circle(19,33,.8);
    const a={id:'snowman',x:19,z:34.6,r:2,label:'Roll a snowball'};actions.push(a);
    world.snowman=()=>{n=Math.min(4,n+1);show();a.label=['Roll a snowball','Roll another one','One more for the head','Give him a face','Admire our snowman'][n];return n;};}
  // coins to find
  const spots=[[-8,47],[8,-8],[-24,18],[25,8],[-38,-18],[40,-16],[-20,-52],[30,-56],[52,34],[-52,44],[6,62],[-48,-12],[16,56],[-16,-40],[46,20]];
  const coinM=mat('#ffd35c',{metalness:.9,roughness:.2,emissive:'#8a5f00'});
  world.coins=spots.map(([x,z],i)=>{const g=group(scene,x,.9,z),c=cyl(g,.32,.32,.08,coinM,0,0,0,20);c.rotation.x=Math.PI/2;halo(g,'#ffd35c',1.5,0,0,0,.5);anim.push(t=>g.rotation.y=t*2+i);return{g,x,z};});
}
