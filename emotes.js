// Body gestures. Arm 0 is left (negative z = outward), arm 1 is right (positive z = outward).
const S=Math.sin,A=Math.abs;
const both=(x,z=0,ex=0)=>({a0x:x,a1x:x,a0z:-z,a1z:z,e0x:ex,e1x:ex});
const sit={hy:-.45,t0:-1.5,t1:-1.5,k0:1.5,k1:1.5,a0x:-.4,a1x:-.4,e0x:-.6,e1x:-.6};
// id, icon, name, pose(t), extra(t) -> {y, spin, lie}
export const EMOTES=[
  ['heart','❤️','Heart',t=>({...both(-2.9,.45,-.3),hz:S(t*3)*.1})],
  ['hearthands','🫶','Heart hands',t=>({...both(-1.25,-.28,-.9),hz:.18,tx:.05})],
  ['laugh','😂','Laugh',t=>({...both(-.5,.2,-1.9),hx:-.3+S(t*18)*.08,tx:-.1+S(t*18)*.05,shut:1})],
  ['rofl','🤣','Rolling laugh',t=>({...both(-.6,.3,-2),shut:1,tz:S(t*8)*.35,hz:S(t*8)*.2,t0:-.5-S(t*9)*.4,k0:1,t1:-.5+S(t*9)*.4,k1:1})],
  ['cry','😭','Cry',t=>({...both(-1.45,-.22,-2.1),hx:.35,tx:.18+S(t*9)*.04,shut:1})],
  ['cool','😎','Cool pose',()=>({a0x:-.5,a0z:.35,e0x:-1.7,a1x:-.5,a1z:-.35,e1x:-1.7,hz:-.14,hx:-.15,t0:-.12,t1:.12})],
  ['cute','🥺','Cute',t=>({a0x:-1.3,a1x:-1.3,a0z:.25,a1z:-.25,e0x:-2,e1x:-2,hz:.28+S(t*3)*.07,hx:.1,tz:S(t*3)*.05})],
  ['angry','😡','Angry',t=>({a0z:-.7,a1z:.7,e0z:1.5,e1z:-1.5,hx:.18,tx:.12,hyaw:S(t*14)*.12,t0:S(t*10)>0?-.5:0,k0:S(t*10)>0?.8:0})],
  ['hideface','🫣','Hide face',t=>({a0x:-1.55,a1x:-1.55,a0z:.3,a1z:-.3,e0x:-2.2,e1x:-2.2,hx:.2,shut:S(t*2)<.6?1:0})],
  ['give','🎁','Offer gift',()=>({...both(-1.25,-.1,-.3),tx:.22,hx:-.1})],
  ['wave','👋','Wave',t=>({a1x:-.2,a1z:2.5+S(t*9)*.35,e1z:S(t*9)*.4,hz:.1})],
  ['dance','🕺','Dance',t=>({a0x:-1.4+S(t*7)*1.1,a1x:-1.4-S(t*7)*1.1,a0z:-.5,a1z:.5,e0x:-1,e1x:-1,tz:S(t*7)*.18,hz:-S(t*7)*.15,t0:S(t*7)>0?-.6:0,k0:S(t*7)>0?1:0,t1:S(t*7)<0?-.6:0,k1:S(t*7)<0?1:0,hy:A(S(t*7))*.08})],
  ['twirl','💃','Twirl',()=>both(-.3,1.3,-.2),t=>({spin:t*6})],
  ['sleep','💤','Sleep',t=>({shut:1,hz:.35,hx:.3+S(t*1.5)*.05,tx:.08,a0x:-1.2,a0z:.45,e0x:-2})],
  ['lie','🛌','Lie down',()=>({shut:1,a0z:-.25,a1z:.25}),()=>({lie:1})],
  ['sit','🧘','Sit',()=>sit],
  ['clap','👏','Clap',t=>({a0x:-1.2,a1x:-1.2,a0z:.05+A(S(t*11))*-.4,a1z:-.05+A(S(t*11))*.4,e0x:-.7,e1x:-.7})],
  ['point','👉','Point',()=>({a1x:-1.55,a1z:.1,hx:.04})],
  ['celebrate','🎉','Celebrate',t=>({...both(-2.8,.55,-.2),hx:-.2,k0:.3,k1:.3}),t=>({y:A(S(t*6))*.45})],
  ['party','🥳','Party',t=>({a0x:-2.6+S(t*9)*.4,a1x:-2.6-S(t*9)*.4,a0z:-.4,a1z:.4,tz:S(t*9)*.2,hz:S(t*9)*.2}),t=>({y:A(S(t*9))*.15})],
  ['hop','🦘','Bunny hops',()=>({...both(-.9,0,-1.6),t0:-.5,t1:-.5,k0:.9,k1:.9}),t=>({y:A(S(t*8))*.55})],
  ['bow','🙇','Bow',t=>({tx:Math.min(1,t*2)*.85,hx:.25,a0z:-.15,a1z:.15})],
  ['shrug','🤷','Shrug',()=>({a0x:-.4,a1x:-.4,a0z:-.55,a1z:.55,e0x:-1.5,e1x:-1.5,hz:.2})],
  ['think','🤔','Think',t=>({a1x:-1.1,a1z:-.35,e1x:-2.2,a0x:-.4,e0x:-1.4,a0z:.35,hz:.2,hyaw:S(t)*.25})],
  ['salute','🫡','Salute',()=>({a1x:-1.5,a1z:.7,e1x:-2.1,hx:-.06})],
  ['namaste','🙏','Namaste',t=>({a0x:-.9,a1x:-.9,a0z:.35,a1z:-.35,e0x:-1.5,e1x:-1.5,hx:.2,tx:Math.min(.2,t)})],
  ['flex','💪','Flex',t=>({a0z:-1.5,a1z:1.5,e0z:-1.9+S(t*4)*.2,e1z:1.9-S(t*4)*.2,hx:-.1})],
  ['flykiss','😘','Flying kiss',t=>t%1.6<.7?{a1x:-1.5,a1z:-.35,e1x:-2.1,shut:1}:{a1x:-1.5,a1z:.3,e1x:-.2,hz:.15}],
  ['openarms','🤗','Open arms',t=>({...both(-1.35,.8,-.25),hz:S(t*2)*.1})],
  ['no','🙅','No no',t=>({a0x:-1.2,a1x:-1.2,a0z:.5,a1z:-.5,e0x:-1.2,e1x:-1.2,hyaw:S(t*8)*.45})],
  ['yes','🙆','Yes yes',t=>({...both(-2.9,.7,-.7),hx:S(t*8)*.3})],
  ['cold','🥶','So cold',t=>({a0x:-.9,a1x:-.9,a0z:.6,a1z:-.6,e0x:-1.8,e1x:-1.8,tz:S(t*30)*.03,tx:.15,k0:.3,k1:.3,t0:-.15,t1:-.15})],
  ['lookout','🔭','Look around',t=>({a1x:-1.6,a1z:.3,e1x:-2,hyaw:S(t*1.6)*.9,tx:.05})],
];
export const EMOTE=Object.fromEntries(EMOTES.map(([id,icon,name,pose,extra])=>[id,{icon,name,pose,extra}]));
