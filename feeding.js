// One item, held by Adiii: he feeds her first, then takes his turn.
import * as THREE from 'three';
import {V,mat,ball,cyl,cone,group} from './util.js';
import * as audio from './audio.js';
import * as ui from './ui.js';
const smooth=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
const DOWN=V(0,-1,0);
// two-bone reach: put the hand of one arm on a world point
function reach(ch,i,target){
  const arm=ch.arms[i],elbow=ch.elbows[i],S=arm.position,T=ch.torso.worldToLocal(target.clone()),v=T.sub(S),a=.33,b=.36;
  const d=THREE.MathUtils.clamp(v.length(),.12,.685),dir=v.normalize(),sa=Math.acos(THREE.MathUtils.clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
  const pole=V(i?.7:-.7,-1,-.15),perp=pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  const upper=dir.clone().multiplyScalar(Math.cos(sa)).addScaledVector(perp,Math.sin(sa));
  arm.quaternion.setFromUnitVectors(DOWN,upper);
  const fore=dir.clone().multiplyScalar(d).addScaledVector(upper,-a).normalize().applyQuaternion(arm.quaternion.clone().invert());
  elbow.quaternion.setFromUnitVectors(DOWN,fore);
}
// each treat: `top` is the point that goes to the mouth, measured from where the hand holds it
function makeTreat(scene,type,color){
  const g=group(scene),m=mat(color,{roughness:.45});let eat,top,bowl;
  if(type==='ice'){cone(g,.07,.2,mat('#d69a4e'),0,0,0).rotation.x=Math.PI;const s=group(g,0,.1,0);ball(s,.085,m,0,.03,0,18);ball(s,.065,m,0,.11,0,16);ball(s,.022,mat('#c1121f'),0,.17,0,8);eat=k=>s.scale.setScalar(.35+.65*k);top=V(0,.18,0);}
  else if(type==='drink'){const glass=mat('#dff3ff',{transparent:true,opacity:.28,roughness:.05,metalness:.3,depthWrite:false});cyl(g,.08,.062,.24,glass,0,.04,0,20);
    const liq=group(g,0,-.07,0),lm=mat(color,{roughness:.2,emissive:color,emissiveIntensity:.3});cyl(liq,.071,.058,.2,lm,0,.1,0,20);ball(g,.024,mat('#fff',{transparent:true,opacity:.7}),.03,.1,.03,8);
    const sl=cyl(g,.045,.045,.012,mat('#ff9b21'),.078,.165,0,16);sl.rotation.x=Math.PI/2;cyl(g,.01,.01,.34,mat('#ff5a78'),0,.13,0,8);eat=k=>liq.scale.y=.12+.88*k;top=V(0,.29,0);}
  else{bowl=group(scene);cyl(bowl,.14,.085,.09,mat('#f4ead8'),0,0,0,22);const f=group(bowl,0,.04,0);for(let i=0;i<6;i++)ball(f,.05,m,Math.cos(i)*.07*(i%3?1:.3),.01+(i%2)*.02,Math.sin(i)*.07,9);
    cyl(g,.008,.008,.22,mat('#cfd4dc',{metalness:.8,roughness:.25}),0,.06,0,6);const bite=ball(g,.042,m,0,.18,0,10);eat=(k,full)=>{f.scale.setScalar(.45+.55*k);bite.visible=full;};top=V(0,.18,0);}
  return {g,bowl,eat,top};
}
export function makeFeeding(scene,{adiii,avuu,hearts}){
  let T=null,t=0,bites=0,said=-1;
  const HER=2.9,HIM=2.5,ROUND=HER+HIM,INTRO=1.4,END=INTRO+ROUND*2+1.8;
  const mouth=c=>c.head.localToWorld(V(0,-.088,.215));
  const cap=(i,s)=>{if(said<i){said=i;ui.caption(s,2600);}};
  return {
    start(food){T=makeTreat(scene,food.type,food.color);t=0;bites=0;said=-1;this.name=food.name;},
    stop(){if(T){scene.remove(T.g);if(T.bowl)scene.remove(T.bowl);T=null;}},
    // returns true when finished
    update(dt,time,anchor,yaw){
      t+=dt;const right=V(Math.cos(yaw),0,-Math.sin(yaw));
      const round=Math.floor((t-INTRO)/ROUND),r=(t-INTRO)-round*ROUND,active=t>INTRO&&round<2,her=active&&r<HER;
      const u=her?r:r-HER,len=her?HER:HIM,go=active?smooth(u/.8)*(1-smooth((u-(len-.6))/.6)):0,biting=active&&u>.9&&u<len-.6;
      adiii.root.position.copy(anchor).addScaledVector(right,-.39);adiii.root.rotation.y=yaw+Math.PI/2-.42;
      avuu.root.position.copy(anchor).addScaledVector(right,.39);avuu.root.rotation.y=yaw-Math.PI/2+.42;
      adiii.pose={tx:her?go*.1:0,hx:.08+(her?0:go*.08),hz:.1,a1x:-.55,e1x:-.7,a1z:-.05,shut:!her&&biting?1:0};
      avuu.pose={tx:her?go*.14:.02,hx:her?go*.06:-.03,hz:her?.08:.2,a0x:-.35,a1x:-.35,e0x:-1.35,e1x:-1.35,e0z:.5,e1z:-.5,shut:her&&biting?1:0};
      adiii.update(dt,0,time);avuu.update(dt,0,time);
      adiii.root.updateMatrixWorld(true);avuu.root.updateMatrixWorld(true);
      const rest=adiii.root.localToWorld(V(-.1,1.28,.36)),who=her?avuu:adiii;
      const at=mouth(who).sub(T.top).add(who.root.localToWorld(V(0,0,.035)).sub(who.root.position));
      const pos=rest.clone().lerp(at,go);
      T.g.position.copy(pos);reach(adiii,0,pos.clone().add(V(0,-.03,0)));
      if(T.bowl){const b=adiii.root.localToWorld(V(.12,1.22,.36));T.bowl.position.copy(b);reach(adiii,1,b.clone().add(V(0,-.07,0)));}
      if(active){const i=round*2+(her?0:1);
        cap(i,[`Pehle tum, Jaanu… say aaah 🥰`,'Now my turn',`Ek aur bite for my Jaanu`,'Sweeter after you, I swear'][i]);
        if(biting&&bites<=i){bites=i+1;audio.play(T.top.y>.25?'sip':'bite');hearts(anchor,her?5:3);}}
      T.eat(1-bites/4.4,!biting);
      if(t>INTRO+ROUND*2)cap(4,`${this.name}: best when we share it ❤️`);
      return t>END;
    }
  };
}
