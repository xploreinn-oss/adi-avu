// hug, kiss, lift, proposal, eating together, and the ticketed rides. Everything ends by itself.
import * as THREE from 'three';
import {V,box,ball,cyl,cone,mat,group} from './util.js';
import * as audio from './audio.js';
import * as ui from './ui.js';
import {makeFeeding} from './feeding.js';
const {$}=ui;
const HUG=[{a0x:-1.35,a1x:-1.35,a0z:.12,a1z:-.12,e0x:-.3,e1x:-.3,e0z:1.15,e1z:-1.15,tx:.07,hz:.38,hx:.1,shut:1},
           {a0x:-1.15,a1x:-1.15,a0z:.14,a1z:-.14,e0x:-.3,e1x:-.3,e0z:1.2,e1z:-1.2,tx:.09,hz:.42,hx:.12,shut:1}];
const KISS=[{a0x:-.75,a1x:-.75,a0z:.05,a1z:-.05,e0x:-.7,e1x:-.7,e0z:.5,e1z:-.5,tx:.13,hx:.16,hz:.2,shut:1},
            {a0x:-2.05,a1x:-2.05,a0z:.1,a1z:-.1,e0x:-.45,e1x:-.45,e0z:.9,e1z:-.9,tx:.09,hx:-.14,hz:.2,shut:1}];
const CARRY=[{a0x:-.7,a1x:-.7,a0z:-.05,a1z:.05,e0x:-.95,e1x:-.95,e0z:.25,e1z:-.25,hx:.2,hyaw:.2},
             {t0:-1.5,t1:-1.4,k0:1.25,k1:1.05,a1z:1.65,e1z:.7,a0x:-.9,a0z:.5,e0x:-.8,hz:-.3,tz:-.22}];
const PROPOSE=[{hy:-.47,t0:-1.57,k0:1.57,t1:.05,k1:1.55,a0x:-1.15,a1x:-1.15,a0z:.22,a1z:-.22,e0x:-.35,e1x:-.35,hx:-.28},
               {a0x:-.75,a1x:-.75,a0z:.3,a1z:-.3,e0x:-2.2,e1x:-2.2,hx:.22}];
const sit={t0:-1.52,t1:-1.52,k0:1.52,k1:1.52,a0x:-.35,a1x:-.35,e0x:-.6,e1x:-.6};
const rand=(a,b)=>a+Math.random()*(b-a);

export function makeMoments({scene,world,adiii,avuu,camera,input,pos,hearts,fireworks,zoneBox,onEnd}){
  let kind=null,t=0,dur=6,view=0,anchor=V(),yaw=0,kissT=0,hb=0,yes=false,rounds=1,running=false,done=0;
  const feeding=makeFeeding(scene,{adiii,avuu,hearts});
  const ring=group(adiii.hands[1].parent,0,-.44,.02);box(ring,.11,.07,.11,mat('#8c1020'),0,0,0);const r=new THREE.Mesh(new THREE.TorusGeometry(.035,.009,8,20),mat('#ffd35c',{metalness:.9,roughness:.15,emissive:'#7a5200'}));r.position.y=.07;ring.add(r);ball(ring,.018,mat('#eaffff',{emissive:'#9fe8ff',emissiveIntensity:2}),0,.11,0,8);ring.visible=false;
  const bar=html=>{$('mbar').innerHTML=html;$('mbar').classList.toggle('show',!!html);};
  const isRide=()=>kind==='train'||kind==='jhula';
  const rideBar=()=>bar(['Seats','Window','Outside'].map((n,i)=>`<button class="btn ${i===view?'sel':''}" data-v="${i}">${n}</button>`).join('')+
    (running?`<button class="btn" data-k="seatkiss">💋</button><button class="btn" data-k="seathug">🤗</button><span class="pill">Round ${Math.min(rounds,Math.floor(done)+1)} of ${rounds}</span>`:'<button class="btn start" data-k="go">▶ Start the ride</button>'));
  $('mbar').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.v!==undefined){view=+b.dataset.v;input.yaw=0;input.pitch=.3;audio.play('click');rideBar();}
    else if(b.dataset.k==='go'){running=true;audio.play('door');audio.play('magic');rideBar();ui.caption(kind==='train'?'Off we go, Jaanu!':'Up we go… hold my hand.',4000);}
    else if(b.dataset.k==='seatkiss'){if(!kissT){kissT=rand(3,10);audio.play('kiss');}}
    else if(b.dataset.k==='seathug'){if(!kissT){kissT=-rand(3,10);audio.play('hug');}}
    else if(b.dataset.k==='yes'){yes=true;t=0;dur=rand(5,10);audio.play('hug');ui.caption('She said YES! 💍',4000);fireworks(anchor);bar('');}
  };
  function start(k,opt){
    if(kind)return;
    kind=k;t=0;view=0;kissT=0;hb=0;yes=false;running=false;done=0;dur=rand(3,10);ring.visible=k==='propose';
    anchor.copy(pos);yaw=input.yaw;if(k==='propose'){yaw=input.yaw=Math.PI/2;anchor.y=.23;} // on the bridge, clear of the railings
    adiii.label.visible=avuu.label.visible=false;$('hud').classList.add('hide');$('act').classList.remove('show');document.body.classList.add('moment');
    if(isRide()){rounds=opt||1;input.yaw=0;input.pitch=.3;world[k==='train'?'trainRide':'ferris'].board();rideBar();audio.play('door');ui.caption('Ticket checked. Press start when you are ready.',5000);return;}
    bar('');
    if(k==='eat'){feeding.start(opt);dur=999;audio.play('magic');ui.caption(`One ${opt.name.toLowerCase()}, two of us`,1500);}
    if(k==='hug'){audio.play('hug');ui.caption('A warm hug 🤗',3000);}
    if(k==='kiss'){ui.caption('💋',2500);setTimeout(()=>kind==='kiss'&&audio.play('kiss'),900);dur+=1;}
    if(k==='carry'){audio.play('magic');ui.caption('Aa jao meri godi mein, Jaanu',3500);dur=rand(5,10);}
    if(k==='propose'){audio.play('magic');ui.caption('“Will you be mine, forever?”',6000);
      setTimeout(()=>{if(kind==='propose'&&!yes)bar('<button class="btn sel" data-k="yes">YES ❤️</button><button class="btn sel" data-k="yes">Haan, hamesha 💍</button>');},2200);}
  }
  function end(){
    if(!kind)return;const was=kind;kind=null;ring.visible=false;feeding.stop();adiii.pose=avuu.pose=null;adiii.root.position.y=avuu.root.position.y=0;
    adiii.label.visible=avuu.label.visible=true;bar('');document.body.classList.remove('moment');$('hud').classList.remove('hide');input.yaw=yaw;input.pitch=.3;
    if(was==='train'){world.trainRide.leave();pos.set(38,0,-37);input.yaw=-.7;}
    else if(was==='jhula'){world.ferris.leave();pos.set(28,0,27);input.yaw=-.9;}
    else pos.set(anchor.x,0,anchor.z);
    onEnd(pos);
  }
  const at=(ch,p,ry)=>{ch.root.position.copy(p);ch.root.rotation.y=ry;};
  function update(dt,time){
    t+=dt;const P=V(),right=V(Math.cos(yaw),0,-Math.sin(yaw)),ry=Math.atan2(right.x,right.z);
    if(isRide()){
      const train=kind==='train',ride=world[train?'trainRide':'ferris'],car=ride.cab,y=train?.3:-2.95,z=train?-1.35:-.3;
      if(running){const before=Math.floor(done);done+=ride.step(dt);if(done>=rounds){ui.caption('That was lovely. Ride over!',3500);audio.play('magic');end();return;}if(Math.floor(done)!==before)rideBar();}
      car.updateMatrixWorld();
      kissT=kissT>0?Math.max(0,kissT-dt):Math.min(0,kissT+dt);
      const close=kissT>0?.235:kissT<0?.25:.34;
      const q=new THREE.Quaternion();car.getWorldQuaternion(q);const heading=new THREE.Euler().setFromQuaternion(q,'YXZ').y;
      [adiii,avuu].forEach((ch,i)=>{const s=i?1:-1;
        ch.pose={...sit,[i?'a0z':'a1z']:i?-.3:.3};
        if(kissT>0)Object.assign(ch.pose,{hyaw:-s*1.35,tz:s*.13,hx:i?-.08:.08,shut:1});
        if(kissT<0)Object.assign(ch.pose,{tz:s*.2,hz:s*.22,hyaw:-s*.3,shut:1,[i?'a0z':'a1z']:s*-1.3,[i?'a0x':'a1x']:-.9});
        at(ch,car.localToWorld(V(s*close,y,z)),heading);});
      const L=(x,yy,zz)=>car.localToWorld(V(x,yy,zz));
      const a=input.yaw,pt=input.pitch-.3,h=train?0:-3.25;
      if(view===0){camera.position.copy(L(Math.sin(a)*.5,h+2.45+pt,train?1.9:2.3));camera.lookAt(L(0,h+1.85,z));}
      if(view===1){const wz=train?0:z+.55;camera.position.copy(L(train?.5:0,h+2.35,wz));const d=a+(train?1.57:0);camera.lookAt(L(Math.sin(d)*5,h+2.3-pt*5,wz+Math.cos(d)*5));}
      if(view===2){const c=L(0,h+1.8,0),d=train?10:12,b=heading+.8+a;camera.position.set(c.x+Math.sin(b)*d,c.y+2+pt*8,c.z+Math.cos(b)*d);camera.lookAt(c);}
    } else {
      const set=(i,p)=>[adiii,avuu][i].pose=p;
      const pair=d=>{at(adiii,P.copy(anchor).addScaledVector(right,-d),ry);at(avuu,P.copy(anchor).addScaledVector(right,d),ry+Math.PI);};
      let look=1.55,dist=3.6;
      if(kind==='hug'){pair(.165);set(0,HUG[0]);set(1,HUG[1]);hb-=dt;if(hb<0){hb=.5;hearts(anchor,3);}}
      if(kind==='kiss'){pair(Math.max(.268,.8-t*.6));set(0,KISS[0]);set(1,KISS[1]);hb-=dt;if(hb<0&&t>1){hb=.35;hearts(anchor,4);if(Math.random()<.18)audio.play('kiss');}dist=3;}
      if(kind==='eat'){look=1.7;dist=2.7;if(feeding.update(dt,time,anchor,yaw)){end();return;}}
      if(kind==='carry'){const a=yaw+Math.sin(t*.8)*.25;at(adiii,anchor,a);
        at(avuu,P.set(anchor.x+Math.sin(a)*.43-Math.cos(a)*.06,.22+Math.sin(t*2)*.015,anchor.z+Math.cos(a)*.43+Math.sin(a)*.06),a+Math.PI/2);set(0,CARRY[0]);set(1,CARRY[1]);hb-=dt;if(hb<0){hb=.8;hearts(anchor,2);}dist=4;}
      if(kind==='propose'){
        if(yes){pair(.165);set(0,HUG[0]);set(1,HUG[1]);ring.visible=false;hb-=dt;if(hb<0){hb=.3;hearts(anchor,5);if(Math.random()<.25)fireworks(anchor);}}
        else{pair(.55);set(0,PROPOSE[0]);set(1,PROPOSE[1]);look=1.3;hb-=dt;if(hb<0){hb=.7;hearts(anchor,2);}dist=4.2;t=0;}
      }
      const b=yaw+Math.sin(t*.25)*(kind==='eat'?.14:.35)+(input.yaw-yaw),want=V(anchor.x+Math.sin(b)*dist,anchor.y+look+.45+(input.pitch-.3)*3,anchor.z+Math.cos(b)*dist);
      const B=zoneBox();if(B){want.x=THREE.MathUtils.clamp(want.x,B.x-B.w,B.x+B.w);want.z=THREE.MathUtils.clamp(want.z,B.z-B.d,B.z+B.d);}
      camera.position.lerp(want,1-Math.exp(-5*dt));camera.lookAt(anchor.x,look,anchor.z);
      if((kind!=='propose'||yes)&&t>dur){end();return;}
    }
    if(kind!=='eat'){adiii.update(dt,0,time);avuu.update(dt,0,time);}
  }
  return {start,end,update,get active(){return kind;},get time(){return t;}};
}
