import * as THREE from 'three';
import {V,mat,glow,box,cyl,ball,group,canvasTex} from './util.js';
function tag(text){const t=canvasTex(256,80,g=>{g.fillStyle='rgba(12,20,45,.75)';g.beginPath();g.roundRect(20,10,216,60,30);g.fill();g.fillStyle='#fff';g.font='600 36px sans-serif';g.textAlign='center';g.fillText(text,128,53);});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.scale.set(.85,.27,1);s.position.y=2.6;return s;}
// a lock of hair that thins toward its tip; optional colour blend by height
function lock(head,pts,r,m,{tip=.45,blend}={}){
  const c=new THREE.CatmullRomCurve3(pts),seg=36,rad=7,g=new THREE.TubeGeometry(c,seg,r,rad),p=g.attributes.position,q=new THREE.Vector3();
  for(let i=0;i<=seg;i++){const o=c.getPointAt(i/seg),f=i/seg,k=1-(1-tip)*f*f;for(let j=0;j<=rad;j++){const n=i*(rad+1)+j;q.fromBufferAttribute(p,n).sub(o).multiplyScalar(k).add(o);p.setXYZ(n,q.x,q.y,q.z);}}
  if(blend){const col=[],a=new THREE.Color(blend[0]),b=new THREE.Color(blend[1]),t=new THREE.Color();
    for(let n=0;n<p.count;n++){const f=THREE.MathUtils.smoothstep(-p.getY(n),.06,.56);t.copy(a).lerp(b,f);col.push(t.r,t.g,t.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));}
  g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.castShadow=true;head.add(o);
  const end=pts.at(-1),e=ball(head,r*tip,m,end.x,end.y,end.z,6);if(blend){const cg=e.geometry,n=cg.attributes.position.count,t=new THREE.Color(blend[1]);cg.setAttribute('color',new THREE.Float32BufferAttribute(Array(n).fill([t.r,t.g,t.b]).flat(),3));}
}
function wavy(head,len){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.05}),blend=['#0d0a09','#5a321c'],from=1.8,n=42;
  for(let i=0;i<=n;i++){const th=from+(Math.PI*2-2*from)*i/n,sx=Math.sin(th),cz=Math.cos(th),back=Math.max(0,-cz);
    const l=len*(.82+.18*back+(i%3)*.025),pts=[V(sx*.08,.232,cz*.08-.02),V(sx*.238,.11,cz*.228-.02)];
    for(let k=1;k<=10;k++){const f=k/10,ph=f*Math.PI*4.2+(i%5)*.3,w=Math.sin(ph)*.052*(.25+f),o=Math.cos(ph)*.028*f,spread=.258+f*.058+o+(i%2)*.008;
      pts.push(V(sx*spread*(1-f*.2*back)+w*cz,.06-l*f,Math.min(cz*spread,.1)-back*f*.1-.03-w*sx));}
    lock(head,pts,i%2?.036:.028,m,{blend});}
  for(const s of[-1,1])for(let j=0;j<4;j++)lock(head,[V(0,.256-j*.004,.03+j*.035),V(s*.07,.235-j*.004,.13+j*.014),V(s*(.135+j*.004),.19-j*.01,.17+j*.008),V(s*(.195+j*.004),.11-j*.012,.155),V(s*.232,.0-j*.02,.1)],.024,m,{blend,tip:.3});
  // soft face-framing pieces from a centre parting
  for(const s of[-1,1]){lock(head,[V(0,.252,.06),V(s*.11,.215,.17),V(s*.19,.12,.168),V(s*.228,.02,.11),V(s*.25,-.14,.09),V(s*.232,-.27,.08),V(s*.262,-.4,.07)],.028,m,{blend,tip:.25});
    lock(head,[V(s*.015,.25,.02),V(s*.15,.21,.12),V(s*.225,.09,.09),V(s*.25,-.08,.05),V(s*.27,-.22,.07)],.03,m,{blend});}
}
// short, textured hair with a fringe falling on the forehead
function fringe(head,m){
  for(let i=0;i<=16;i++){const f=i/8-1,x=f*.16,end=.102+(i%3)*.018+Math.abs(f)*.012;
    lock(head,[V(x*.35-.02,.235,-.09),V(x*.7-.015,.268,.045),V(x*.92,.232,.155+(1-f*f)*.02),V(x*1.02+.018,.17,.19+(1-f*f)*.032),V(x+.045,end,.19+(1-f*f)*.038)],.03,m,{tip:.12});}
  for(let i=0;i<=18;i++){const th=1.5+(Math.PI*2-3)*i/18,sx=Math.sin(th),cz=Math.cos(th);
    lock(head,[V(sx*.11,.245,cz*.11-.02),V(sx*.235,.135,cz*.222-.02),V(sx*.232,.02,cz*.212-.025),V(sx*.212,-.07-(i%2)*.018,cz*.19-.02)],.032,m,{tip:.2});}
}
function face(head,skin,hm,girl){
  const dark=mat('#1c100c',{roughness:.3}),white=mat('#fbf6f2',{roughness:.25}),iris=mat(girl?'#6b3a1c':'#4a2814',{roughness:.12});
  const tube=(pts,r,m)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),14,r,6),m);head.add(o);return o;};
  const eyes=[-1,1].map(s=>{const e=group(head,s*.079,.012,.203);e.rotation.y=s*.2;
    ball(e,.04,white,0,0,0,16).scale.set(1.12,.74,.4);ball(e,.025,iris,-s*.003,-.001,.012,14).scale.set(1,1,.45);ball(e,.012,dark,-s*.003,-.001,.022,10);ball(e,.0065,glow('#ffffff',1.2),.008,.009,.027,6);
    const lid=(y,h,r,m)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.047,y,.006),V(0,y+h,.026),V(.047,y,.006)]),12,r,6),m);e.add(o);};
    lid(.006,.028,girl?.0075:.0055,dark);lid(-.008,-.022,.0022,mat('#a9735a'));
    if(girl)for(let i=0;i<3;i++){const l=cyl(e,.001,.0035,.028,dark,s*(.03+i*.008),.028-i*.01,.014,5);l.rotation.z=-s*(.7+i*.3);}
    tube([V(s*.028,.068,.227),V(s*.075,girl?.092:.084,.224),V(s*.132,.072,.198)],girl?.0058:.0085,hm);
    return e;});
  tube([V(0,.02,.22),V(0,-.025,.236),V(0,-.042,.238)],.011,skin);ball(head,.018,skin,0,-.044,.232,10).scale.set(1.3,.8,1);
  const lip=mat(girl?'#c04458':'#a8584c',{roughness:.3});
  tube([V(-.05,-.083,.2),V(-.018,-.072,.217),V(0,-.078,.219),V(.018,-.072,.217),V(.05,-.083,.2)],girl?.0085:.0065,lip);
  tube([V(-.047,-.087,.2),V(0,girl?-.108:-.104,.214),V(.047,-.087,.2)],girl?.0125:.0085,lip);
  return eyes;
}
// head with a soft tapered chin
function skull(head,skin,girl){
  const g=new THREE.SphereGeometry(.23,36,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<0){const k=(y/.23)**2;p.setX(i,p.getX(i)*(1-(girl?.3:.2)*k));p.setZ(i,p.getZ(i)*(1-.07*k));}}
  g.computeVertexNormals();const m=new THREE.Mesh(g,skin);m.scale.set(.94,1.07,.95);m.castShadow=true;head.add(m);
  for(const s of[-1,1])ball(head,.035,skin,s*.213,-.01,0,10).scale.set(.55,1,.8);
}

// capsule limb hanging downward from its pivot
const limb=(p,r,len,m)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,10),m);o.position.y=-len/2;o.castShadow=true;p.add(o);return o;};
const torus=(p,R,r,m,x,y,z,arc=Math.PI*2)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(R,r,8,24,arc),m);o.position.set(x,y,z);p.add(o);return o;};
export function makeCharacter(scene,{name,top,style,hair,hairLen,pants,glasses,earrings,girl,santa,quiff}){
  const root=group(scene),body=group(root),skin=mat(girl?'#e8b08c':'#e6b08a',{roughness:.55});
  const topM=mat(top,{roughness:.9}),jeans=mat(pants,{roughness:.85}),black=mat('#1d1f26',{roughness:.65}),seam=mat('#2a4f86'),gold=mat('#ffcb47',{metalness:.85,roughness:.22,emissive:'#6a4700'});
  const hips=group(body,0,1,0);
  const tube=(p,a,b,h,m,y)=>{const o=cyl(p,a,b,h,m,0,y,0,18);o.scale.z=.9;return o;};
  const legs=[-1,1].map(s=>{const t=group(hips,s*.125,0,0);tube(t,.118,.128,.5,jeans,-.23);const k=group(t,0,-.47,0);ball(k,.127,jeans,0,0,0,16).scale.z=.9;tube(k,.128,.152,.42,jeans,-.21);
    tube(k,.158,.15,.05,jeans,-.405);box(t,.012,.45,.012,seam,s*.121,-.23,0);
    box(k,.2,.1,.34,mat(girl?'#efe7da':'#f4f4f4'),0,-.475,.07);box(k,.21,.035,.35,mat(girl?'#b98a5e':'#2b2b30'),0,-.52,.07);return{t,k};});
  const pelvis=cyl(hips,.215,.235,.2,jeans,0,.02,0,20);pelvis.scale.z=.74;
  const torso=group(hips,0,.08,0);
  const chest=cyl(torso,girl?.2:.25,girl?.17:.2,.55,topM,0,.3,0,20);chest.scale.z=.74;
  const sh=ball(torso,girl?.2:.25,topM,0,.56,0,18);sh.scale.set(1,.55,.74);
  cyl(torso,.075,.085,.14,skin,0,.68,0);
  if(style==='hoodie'){const hood=ball(torso,.17,topM,0,.6,-.15);hood.scale.set(1.15,.8,.8);torus(torso,.11,.045,topM,0,.65,0).rotation.x=Math.PI/2;
    box(torso,.26,.14,.03,black,0,.18,.168);for(const s of[-1,1]){cyl(torso,.009,.009,.24,mat('#e9e9ee'),s*.05,.48,.195);}}
  if(style==='jacket'){const jm=new THREE.MeshStandardMaterial({color:'#1d1f26',roughness:.55,side:THREE.DoubleSide});
    const j=new THREE.Mesh(new THREE.CylinderGeometry(.23,.205,.54,28,1,true,.62,Math.PI*2-1.24),jm);j.scale.z=.78;j.position.y=.32;torso.add(j);
    for(const s of[-1,1]){const a=.62*s,z=box(torso,.016,.54,.016,gold,Math.sin(a)*.218,.32,Math.cos(a)*.17);z.rotation.z=-s*.03;const lap=box(torso,.07,.2,.02,black,s*.12,.52,.155);lap.rotation.z=s*.45;}
    const sj=ball(torso,.225,black,0,.57,-.035,18);sj.scale.set(1,.5,.68);}
  if(girl){const b=cyl(torso,.208,.208,.05,mat('#2a1a12'),0,.07,0,20);b.scale.z=.76;box(torso,.06,.05,.012,gold,0,.07,.16);}
  if(santa){box(torso,.55,.1,.42,black,0,.08,0);box(torso,.14,.12,.04,gold,0,.08,.22);}
  const arms=[],elbows=[],hands=[];
  for(const s of[-1,1]){const am=style==='jacket'?black:topM;const a=group(torso,s*(girl?.245:.3),.55,0);limb(a,.075,.32,am);const e=group(a,0,-.33,0);limb(e,.062,.28,am);const h=ball(e,.062,skin,0,-.36,0,10);arms.push(a);elbows.push(e);hands.push(h);}
  const head=group(torso,0,.92,0);
  skull(head,skin,girl);
  const hm=mat(hair,{roughness:.6});
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.245,24,14,0,Math.PI*2,0,Math.PI*.4),hm);cap.position.set(0,.015,-.012);cap.rotation.x=girl?-.68:-.28;head.add(cap);
  const back=ball(head,.23,hm,0,.02,-.05,20);back.scale.set(1.02,1,.95);
  const eyes=face(head,skin,hm,girl);
  if(glasses){const g=mat('#0b0b0d',{metalness:.5,roughness:.25});for(const s of[-1,1]){const r=torus(head,.058,.009,g,s*.078,.01,.232);r.scale.y=.76;box(head,.012,.012,.2,g,s*.175,.025,.14).rotation.y=-s*.22;}box(head,.045,.01,.01,g,0,.025,.238);}
  if(earrings){const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.024:.056;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
    const geo=new THREE.ExtrudeGeometry(st,{depth:.014,bevelEnabled:false});for(const s of[-1,1]){ball(head,.014,gold,s*.222,-.05,.045,8);const e=new THREE.Mesh(geo,gold);e.position.set(s*.258,-.125,.055);e.rotation.y=s*.55;head.add(e);}}
  if(girl)wavy(head,hairLen);
  if(quiff)fringe(head,hm);
  if(santa){const c=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,14),mat('#b3121f'));c.position.set(.05,.36,-.05);c.rotation.z=-.4;head.add(c);torus(head,.2,.05,mat('#fff'),0,.14,-.02).rotation.x=Math.PI/2;ball(head,.06,mat('#fff'),.15,.56,-.05);ball(head,.19,mat('#f5f5f0'),0,-.18,.11).scale.set(1,1.1,.6);}
  let label;if(name){label=tag(name);root.add(label);}
  // pose keys: hy,tx,tz,hx,hyaw,hz, a0x,a0z,a1x,a1z, e0x,e0z,e1x,e1z, t0,t1,k0,k1
  const cur={};let phase=0;
  const c={root,arms,label,hands,elbows,head,torso,pose:null,update(dt,speed,t){
    phase+=dt*speed*2.6;const m=Math.min(speed/4,1),sw=Math.sin(phase)*m*.65;
    const p={t0:sw,t1:-sw,k0:Math.max(0,-Math.cos(phase))*m,k1:Math.max(0,Math.cos(phase))*m,a0x:-sw*.8,a1x:sw*.8,a0z:-.08,a1z:.08,e0x:-.18-m*.3,e1x:-.18-m*.3,
      hy:speed>.2?Math.abs(Math.sin(phase))*.05:Math.sin(t*2)*.008,hyaw:speed>.2?0:Math.sin(t*.6+(girl?2:0))*.25,tx:m*.06};
    Object.assign(p,c.pose||{});
    const k=1-Math.exp(-dt*(c.pose?7:18));
    for(const n of['hy','tx','tz','hx','hyaw','hz','a0x','a0z','a1x','a1z','e0x','e0z','e1x','e1z','t0','t1','k0','k1'])cur[n]=(cur[n]||0)+((p[n]||0)-(cur[n]||0))*k;
    hips.position.y=1+cur.hy;torso.rotation.set(cur.tx,0,cur.tz);head.rotation.set(cur.hx,cur.hyaw,cur.hz);
    [0,1].forEach(i=>{arms[i].rotation.set(cur['a'+i+'x'],0,cur['a'+i+'z']);elbows[i].rotation.set(cur['e'+i+'x'],0,cur['e'+i+'z']);legs[i].t.rotation.x=cur['t'+i];legs[i].k.rotation.x=cur['k'+i];});
    const shut=c.pose?.shut?.12:(t%4>3.86?.15:1);eyes.forEach(e=>e.scale.y=shut);
  }};
  return c;
}
