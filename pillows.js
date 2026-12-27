// Pillow fight. Online the server decides hits; alone, Avuu dodges and throws back.
import {V,mat,box} from './util.js';
import * as audio from './audio.js';
import * as ui from './ui.js';
const {$}=ui;
export function makePillows({scene,mp,me,them,pos,onHit,onWin}){
  const flying=[];let on=false,score=[0,0],ready=0,botT=2,botAim=0;const bot=V();
  const show=()=>{$('pscore').textContent=mp.role?`Pillow fight · Adiii ${score[0]} : ${score[1]} Avuu`:`Pillow fight · You ${score[0]} : ${score[1]} Avuu`;};
  function fly(from,to,cb){const m=box(scene,.7,.3,.5,mat('#ffd7df'),from.x,1.6,from.z);flying.push({m,from:V(from.x,1.6,from.z),to:V(to.x,1.2,to.z),k:0,cb});audio.play('paper');}
  function stop(){on=false;$('pbar').classList.remove('show');}
  function point(i){score[i]++;show();if(score[i]<5)return;const s=score;stop();onWin(i,s);score=[0,0];}
  function start(){
    on=true;score=[0,0];bot.set(pos.x+3,0,pos.z+1);botT=2;show();$('pbar').classList.add('show');
    ui.caption(mp.role?'Aim by facing anywhere: your pillow flies at your partner. First to 5!':'Avuu has pillows too. Keep moving! First to 5.',4000);
  }
  function throwNow(){
    if(!on||performance.now()<ready)return;ready=performance.now()+700;
    const a=me().root.position;
    if(mp.role){if(!mp.peer.online||mp.peer.zone!=='home')return ui.caption('Your partner needs to be at home for this.',2500);mp.throwPillow({x:a.x,z:a.z,tx:mp.peer.x,tz:mp.peer.z});fly(a,mp.peer);return;}
    fly(a,bot,()=>{if(Math.random()<.75){onHit(them());point(0);}else ui.caption('She dodged!',1200);});
  }
  $('throw').onclick=throwNow;$('pstop').onclick=stop;
  return{start,stop,throwNow,get on(){return on;},
    remote(m){if(!on){on=true;score=m.score||[0,0];$('pbar').classList.add('show');show();}},
    incoming(d){this.remote({});fly({x:d.x,z:d.z},{x:d.tx,z:d.tz});},
    result(m){score=m.score;show();onHit(m.by==='adiii'?'avuu':'adiii',true);if(m.won){const s=score;stop();onWin(m.by,s);}},
    update(dt,zone,t){
      for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.k+=dt/.6;f.m.position.lerpVectors(f.from,f.to,Math.min(f.k,1));f.m.position.y+=Math.sin(Math.min(f.k,1)*Math.PI)*1.2;f.m.rotation.x+=dt*9;f.m.rotation.z+=dt*6;
        if(f.k>=1){scene.remove(f.m);f.m.geometry.dispose();flying.splice(i,1);f.cb?.();}}
      if(on&&zone!=='home')stop();
      if(!on||mp.role)return;
      // the computer-controlled Avuu keeps a few steps away and throws back
      const bed=V(1194,0,-4);const want=V(bed.x+Math.sin(t*.9)*4,0,bed.z+Math.cos(t*1.3)*1.6);
      bot.lerp(want,1-Math.exp(-1.5*dt));const c=them();c.root.position.set(bot.x,0,bot.z);c.root.rotation.y=Math.atan2(pos.x-bot.x,pos.z-bot.z);
      botT-=dt;if(botT<0){botT=1.6+Math.random();const aim=V(pos.x,0,pos.z);fly(bot,aim,()=>{if(Math.hypot(pos.x-aim.x,pos.z-aim.z)<.9){onHit(me());point(1);}});}
    }};
}
