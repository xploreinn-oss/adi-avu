// Serves the game and runs the two-player rooms. The server decides positions it accepts and all game results.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';import {WebSocketServer} from 'ws';

const DIST=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(req.url.split('?')[0]);}catch{res.writeHead(400);return res.end();}
  const file=path.join(DIST,p==='/'?'index.html':p);
  if(!file.startsWith(DIST+path.sep)){res.writeHead(403);return res.end();}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'content-type':TYPES[path.extname(file)]||'application/octet-stream','cache-control':'no-cache','x-robots-tag':'noindex'});res.end(data);});
});

const ROLES=['adiii','avuu'],ZONES=['village','museum','workshop','home','toys','cocoa'],GRACE=10*60e3;
// places the game itself moves a player to (doors, entrance, ride exits, finale)
const PORTALS=[[0,50],[-.65,50],[.65,50],[-21,-8],[22,-8],[-38,54],[-9,8],[9,4],[1200,8.5],[1500,4.5],[1800,4.5],[1192,3.2],[1191,-7],[1191,-6.5],[600,13],[900,6],[38,-37],[28,27],[0,-54],[0,-45]];
const inZone=(z,x,y)=>z==='village'?Math.hypot(x,y)<=69:z==='museum'?Math.abs(x-600)<=12&&Math.abs(y)<=18:z==='home'?Math.abs(x-1200)<=15&&Math.abs(y)<=12:Math.abs(x-({workshop:900,toys:1500,cocoa:1800})[z])<=10&&Math.abs(y)<=10;
const rooms=new Map();
const num=v=>typeof v==='number'&&Number.isFinite(v);
const send=(ws,m)=>ws?.readyState===1&&ws.send(JSON.stringify(m));
const seat=(room,role)=>room.players[role];
const other=role=>role==='adiii'?'avuu':'adiii';
const tell=(room,m)=>ROLES.forEach(r=>send(seat(room,r)?.ws,m));
function newCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let c;do c=Array.from({length:6},()=>A[crypto.randomInt(A.length)]).join('');while(rooms.has(c));return c;}
const newSeat=role=>({token:crypto.randomBytes(16).toString('hex'),ws:null,x:role==='adiii'?-.65:.65,z:50,y:0,ry:Math.PI,zone:'village',c:0,budget:14,last:Date.now(),gone:Date.now()});

// ---- games: tag, chase, hide and seek ----
const GAMES={tag:{count:3,time:90,reach:1.3},chase:{count:5,time:60,reach:1.3},hide:{count:20,time:90,reach:2}};
function gameView(room){const g=room.game;return g&&{t:'game',kind:g.kind,phase:g.phase,left:Math.max(0,Math.ceil((g.until-Date.now())/1000)),it:g.it,tags:g.tags,wins:room.wins,winner:g.winner};}
function startGame(room,kind){
  const a=seat(room,'adiii'),b=seat(room,'avuu');
  if(!GAMES[kind])return null;
  if(!a?.ws||!b?.ws)return 'Both of you need to be online.';
  if(a.zone!=='village'||b.zone!=='village')return 'Both of you need to be outside in the village.';
  // "it" is the chaser / seeker; it alternates on every replay of the same game
  const prev=room.lastIt[kind],it=prev?other(prev):ROLES[crypto.randomInt(2)];room.lastIt[kind]=it;
  room.game={kind,phase:'count',until:Date.now()+GAMES[kind].count*1000,it,tags:{adiii:0,avuu:0},safe:0,winner:null,sent:0};
  tell(room,gameView(room));return null;
}
function finish(room,winner){const g=room.game;g.phase='over';g.winner=winner;if(winner)room.wins[winner]++;tell(room,gameView(room));room.game=null;}
function stopGame(room){if(room.game){room.game=null;tell(room,{t:'game',phase:'stopped'});}}
setInterval(()=>{const now=Date.now();
  for(const room of rooms.values()){const g=room.game;if(!g)continue;const rule=GAMES[g.kind];
    if(g.phase==='count'){if(now>=g.until){g.phase='play';g.until=now+rule.time*1000;g.safe=now+1000;tell(room,gameView(room));}}
    else{const a=seat(room,g.it),b=seat(room,other(g.it));
      if(now>=g.safe&&a.zone===b.zone&&Math.hypot(a.x-b.x,a.z-b.z)<rule.reach&&Math.abs(a.y-b.y)<1.2){
        if(g.kind==='tag'){g.tags[g.it]++;g.it=other(g.it);g.safe=now+3000;tell(room,{...gameView(room),tagged:true});}
        else{finish(room,g.it);continue;}
      }
      if(now>=g.until){finish(room,other(g.it));continue;}
    }
    if(now-g.sent>=1000){g.sent=now;tell(room,gameView(room));}
  }
},100);
setInterval(()=>{for(const[code,room]of rooms)if(ROLES.every(r=>!seat(room,r)?.ws&&Date.now()-(seat(room,r)?.gone||0)>GRACE))rooms.delete(code);},60e3);

function move(ws,p,m){
  if(![m.x,m.z,m.y,m.ry].every(num)||!ZONES.includes(m.zone)||!inZone(m.zone,m.x,m.z))return;
  const now=Date.now(),g=ws.room.game;
  p.budget=Math.min(14,p.budget+11*(now-p.last)/1000);p.last=now;
  const d=Math.hypot(m.x-p.x,m.z-p.z),frozen=g&&g.phase==='count'&&g.kind!=='tag'&&g.it===ws.role;
  const portal=!g&&[...PORTALS,...(ws.room.anchor?[ws.room.anchor]:[])].some(([x,z])=>Math.hypot(m.x-x,m.z-z)<2.5);
  if((frozen&&d>.5)||(m.zone!==p.zone&&!portal)||(d>p.budget&&!portal))return send(ws,{t:'correct',x:p.x,z:p.z,zone:p.zone});
  if(!portal)p.budget-=d;
  Object.assign(p,{x:m.x,z:m.z,y:Math.max(0,Math.min(5,m.y)),ry:m.ry,zone:m.zone,c:m.c?1:0});
  send(seat(ws.room,other(ws.role))?.ws,{t:'s',x:p.x,z:p.z,y:p.y,ry:p.ry,zone:p.zone,c:p.c});
}
function enter(ws,code,room,role){
  const p=seat(room,role);if(p.ws&&p.ws!==ws)p.ws.close(4000,'replaced');
  Object.assign(p,{ws,gone:0,budget:14,last:Date.now()});Object.assign(ws,{room,role,code});
  const q=seat(room,other(role));
  send(ws,{t:'welcome',code,role,token:p.token,me:{x:p.x,z:p.z,zone:p.zone},peer:q?{online:!!q.ws,x:q.x,z:q.z,y:q.y,ry:q.ry,zone:q.zone,c:q.c}:null,wins:room.wins});
  send(q?.ws,{t:'peer',online:true});
  if(room.game)send(ws,gameView(room));
}
const wss=new WebSocketServer({server,path:'/ws',maxPayload:2048});
wss.on('connection',ws=>{
  let bad=0,count=0,windowStart=Date.now();ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>{});
  const fail=text=>{send(ws,{t:'error',text});if(++bad>=5)ws.close();};
  ws.on('message',raw=>{
    if(Date.now()-windowStart>1000){count=0;windowStart=Date.now();}if(++count>60)return;
    let m;try{m=JSON.parse(raw);}catch{return;}if(!m||typeof m!=='object')return;
    if(!ws.room){
      if(m.t==='create'&&ROLES.includes(m.role)){
        if(rooms.size>=200)return fail('The server is full. Try later.');
        const code=newCode(),room={players:{[m.role]:newSeat(m.role)},wins:{adiii:0,avuu:0},lastIt:{},game:null,anchor:null,invite:null};rooms.set(code,room);return enter(ws,code,room,m.role);}
      const code=String(m.code||'').toUpperCase(),room=rooms.get(code);
      if(m.t==='resume'){const role=room&&ROLES.find(r=>seat(room,r)?.token===m.token);return role?enter(ws,code,room,role):send(ws,{t:'expired'});}
      if(m.t==='join'){
        if(!room)return fail('No room with that code.');
        // the joiner takes whichever character is free; a taken seat is only freed after the grace time
        const free=ROLES.find(r=>!seat(room,r))||ROLES.find(r=>!seat(room,r).ws&&Date.now()-seat(room,r).gone>GRACE);
        if(!free)return fail('That room already has two players.');
        room.players[free]=newSeat(free);return enter(ws,code,room,free);}
      return;
    }
    const room=ws.room,p=seat(room,ws.role),q=seat(room,other(ws.role)),peer=q?.ws;
    if(p.ws!==ws)return;
    if(m.t==='s')move(ws,p,m);
    else if(m.t==='emote'&&typeof m.id==='string')send(peer,{t:'emote',id:m.id.slice(0,20)});
    else if(m.t==='chat'&&typeof m.text==='string')send(peer,{t:'chat',text:m.text.slice(0,200)});
    else if(m.t==='invite'&&typeof m.kind==='string'){room.invite={from:ws.role,kind:m.kind.slice(0,20),data:m.data||{}};send(peer,{t:'invite',kind:room.invite.kind,data:room.invite.data});}
    else if(m.t==='answer'){
      const i=room.invite;if(!i||i.from===ws.role)return;room.invite=null;
      if(!m.ok)return send(peer,{t:'answer',ok:false,kind:i.kind});
      if(i.kind.startsWith('game:')){const err=startGame(room,i.kind.slice(5));if(err)tell(room,{t:'error',text:err});return;}
      if(num(i.data.x)&&num(i.data.z)&&Math.hypot(i.data.x-p.x,i.data.z-p.z)<20){room.anchor=[i.data.x,i.data.z];tell(room,{t:'moment',kind:i.kind,data:i.data});}
    }
    else if(m.t==='key'&&['go','yes','seatkiss','seathug'].includes(m.k))send(peer,{t:'key',k:m.k});
    else if(m.t==='stop')stopGame(room);
    else if(m.t==='throw'){ // the server checks whether the partner is still where the pillow lands
      if(![m.x,m.z,m.tx,m.tz].every(num)||!q||p.zone!=='home'||q.zone!=='home'||Date.now()-(p.thrown||0)<600)return;
      if(Math.hypot(m.x-p.x,m.z-p.z)>2.5)return;p.thrown=Date.now();send(peer,{t:'throw',x:m.x,z:m.z,tx:m.tx,tz:m.tz});
      setTimeout(()=>{if(q.zone!=='home'||Math.hypot(q.x-m.tx,q.z-m.tz)>1)return;room.pillow||={adiii:0,avuu:0};const by=ws.role;room.pillow[by]++;
        const score=[room.pillow.adiii,room.pillow.avuu],won=room.pillow[by]>=5;if(won)room.pillow=null;tell(room,{t:'pillow',by,score,won});},600);
    }
  });
  ws.on('close',()=>{const room=ws.room;if(!room)return;const p=seat(room,ws.role);if(p.ws!==ws)return;
    p.ws=null;p.gone=Date.now();room.invite=null;stopGame(room);send(seat(room,other(ws.role))?.ws,{t:'peer',online:false});});
});
// drop dead connections so the partner sees "offline"
setInterval(()=>wss.clients.forEach(ws=>{if(!ws.alive)return ws.terminate();ws.alive=false;ws.ping();}),15e3);
const PORT=process.env.PORT||8080;
server.listen(PORT,()=>console.log(`Wonderland running on http://localhost:${PORT}`));
