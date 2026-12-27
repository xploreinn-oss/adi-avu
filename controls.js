// keyboard, mouse drag camera, wheel/pinch zoom, floating virtual joystick
export function setupInput(canvas){
  const keys={},stick={x:0,y:0},ptr=new Map();
  const base=document.getElementById('joy'),knob=base.firstElementChild;
  const api={yaw:0,pitch:.3,dist:8.5,onTap:null,onKey:null,
    zoom(d){api.dist=Math.min(16,Math.max(4.5,api.dist+d));},
    down:k=>!!keys[k],
    axis(){const k=(...a)=>a.some(n=>keys[n])?1:0;return{x:stick.x+k('d','arrowright')-k('a','arrowleft'),y:stick.y+k('w','arrowup')-k('s','arrowdown')};}};
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();keys[k]=1;if(!e.repeat)api.onKey?.(k);if(k.startsWith('arrow'))e.preventDefault();});
  addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
  addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
  let pinch=0;
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);
    const joy=e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.45&&![...ptr.values()].some(p=>p.joy);
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,joy,t:performance.now()});
    if(joy){base.style.left=e.clientX+'px';base.style.top=e.clientY+'px';base.classList.add('on');}});
  canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(p.joy){let x=e.clientX-p.sx,y=e.clientY-p.sy;const l=Math.hypot(x,y),m=50;if(l>m){x*=m/l;y*=m/l;}stick.x=x/m;stick.y=-y/m;knob.style.transform=`translate(${x}px,${y}px)`;return;}
    const look=[...ptr.values()].filter(q=>!q.joy);
    if(look.length===2){const d=Math.hypot(look[0].x-look[1].x,look[0].y-look[1].y);if(pinch)api.zoom((pinch-d)*.03);pinch=d;return;}
    api.yaw-=dx*.006;api.pitch=Math.min(1.1,Math.max(.05,api.pitch+dy*.004));});
  const up=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);pinch=0;
    if(p.joy){stick.x=stick.y=0;knob.style.transform='';base.classList.remove('on');}
    if(e.type==='pointerup'&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<9&&performance.now()-p.t<400)api.onTap?.(e.clientX,e.clientY);};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('wheel',e=>{e.preventDefault();api.zoom(e.deltaY*.008);},{passive:false});
  return api;
}
