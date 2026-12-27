// Everything the two-player mode adds on top of the solo game.
import * as ui from './ui.js';
import * as audio from './audio.js';
import {makeNet,canPlayOnline} from './net.js';
const {$}=ui;
const NAME={adiii:'Adiii',avuu:'Avuu'},PLACE={village:'the village',museum:'the Museum',workshop:"Santa's Workshop",home:'Our Home',toys:'the Toy Shop',cocoa:'Cocoa Corner'};
const SAY=['Catch me if you can!','Come here 😂','Where are you?',"Let's play!",'I found something!','I have a surprise!','Race you!','Come home!','Look behind you!','Follow me!'];
const GAME={tag:'Tag',chase:'Chase Me',hide:'Hide and Seek'};
const WHAT={hug:'a hug 🤗',kiss:'a kiss 💋',carry:'to carry you',propose:'you on the proposal bridge 💍',eat:'to share a treat',train:'a train ride 🚂',jhula:'a jhoola ride 🎡','game:tag':'to play Tag','game:chase':'to play Chase Me','game:hide':'to play Hide and Seek'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

export function makeMultiplayer(G){
  let role=null,code=null,status='off',game=null,inviteT,replaying=false,sent=0,pending=null;
  const peer={online:false,x:0,z:50,y:0,ry:Math.PI,zone:'village',c:0,emote:null};
  const log=[];
  const them=()=>role==='adiii'?'avuu':'adiii';
  const net=makeNet(onMessage,s=>{status=s;
    if(s==='failed')ui.message('No connection','The game server did not answer. Check that the server is running, then try again.');
    if(s==='expired'){reset();ui.message('Room closed','That room has ended. Create a new one.');}
    if(s==='replaced'){reset();ui.caption('This seat was opened in another tab.',5000);}
    pill();});
  function reset(){role=code=null;game=null;peer.online=false;banner();pill();$('blind').classList.remove('on');$('invite').classList.remove('show');$('mp').hidden=true;}

  function lobby(prefill=''){
    ui.modal(`<h2>Play Together</h2><p>One of you creates a room and sends the link. The other one opens it.</p>
      <div class="row"><button class="btn" data-c="adiii">Create as Adiii</button><button class="btn" data-c="avuu">Create as Avuu</button></div>
      <p style="margin-top:18px">Got a code?</p><input id="code" maxlength="6" placeholder="ABC123" value="${esc(prefill)}" autocomplete="off"><div class="row"><button class="btn" id="join">Join room</button></div>`);
    $('card').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{G.begin();net.start({t:'create',role:b.dataset.c});ui.close();});
    $('join').onclick=()=>{const c=$('code').value.trim().toUpperCase();if(c.length!==6)return ui.caption('The code has 6 characters.');G.begin();net.start({t:'join',code:c});ui.close();};
  }
  const link=()=>`${location.origin}${location.pathname}?room=${code}`;
  function panel(){
    const w=game?.wins||wins;
    ui.modal(`<h2>Us, Together</h2><p>Room <b>${code}</b> · You are ${NAME[role]} · ${NAME[them()]} is ${peer.online?'online':'offline'}</p>
      <p class="link">${esc(link())}</p><div class="row"><button class="btn" id="copy">Copy invite link</button></div>
      <p><b>Games</b> · wins: Adiii ${w.adiii}, Avuu ${w.avuu}</p><div class="row">${Object.entries(GAME).map(([k,n])=>`<button class="btn" data-g="${k}" ${peer.online&&!game?'':'disabled'}>${n}</button>`).join('')}${game?'<button class="btn" id="stop">Stop game</button>':''}</div>
      <p style="margin-top:14px"><b>Say something</b></p><div class="places">${SAY.map((s,i)=>`<button data-s="${i}">${esc(s)}</button>`).join('')}</div>
      <div id="log">${log.slice(-8).map(l=>`<div>${esc(l)}</div>`).join('')}</div><form id="chat"><input id="msg" maxlength="200" placeholder="Type a message" autocomplete="off"><button class="btn">Send</button></form>`);
    $('copy').onclick=()=>navigator.clipboard?.writeText(link()).then(()=>ui.caption('Link copied'),()=>ui.caption('Long-press the link to copy it'))??ui.caption('Long-press the link to copy it');
    $('card').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{ui.close();invite('game:'+b.dataset.g);});
    $('card').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{say(SAY[+b.dataset.s]);ui.close();});
    if($('stop'))$('stop').onclick=()=>{net.send({t:'stop'});ui.close();};
    $('chat').onsubmit=e=>{e.preventDefault();const v=$('msg').value.trim();if(v){say(v);ui.close();}};
  }
  let wins={adiii:0,avuu:0};
  function say(text){if(!peer.online)return ui.caption(`${NAME[them()]} is not online yet.`);net.send({t:'chat',text});log.push(`You: ${text}`);ui.caption(`You: ${text}`,2500);}
  function invite(kind,data={}){
    if(!peer.online)return ui.caption(`${NAME[them()]} is not online yet.`);
    pending={kind,data};net.send({t:'invite',kind,data});ui.caption(`Asked ${NAME[them()]}…`,3000);
  }
  function asked(kind,data){
    clearTimeout(inviteT);$('invite').innerHTML=`<span>${NAME[them()]} wants ${WHAT[kind]||kind}</span><button class="btn" data-a="1">Yes</button><button class="btn" data-a="">Not now</button>`;
    $('invite').classList.add('show');audio.play('magic');
    $('invite').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('invite').classList.remove('show');
      if(b.dataset.a&&G.busy())return ui.caption('Finish what you are doing first.');net.send({t:'answer',ok:!!b.dataset.a});if(b.dataset.a)ui.close();});
    inviteT=setTimeout(()=>$('invite').classList.remove('show'),20000);
  }

  function banner(){
    const el=$('game');if(!game){el.classList.remove('show');el.innerHTML='';return;}
    const it=game.it===role,k=game.kind,count=game.phase==='count';
    const line=k==='tag'?(it?'You are it: catch them!':'Run! They are it.'):k==='chase'?(it?'Catch the runner!':'You are the runner!'):(it?'Find them!':'Hide!');
    el.innerHTML=`<b>${GAME[k]}</b> ${count?'starts in ':''}${game.left}s<br>${line}${k==='tag'?` · tags ${game.tags.adiii}-${game.tags.avuu}`:''}`;el.classList.add('show');
    $('blind').classList.toggle('on',k==='hide'&&count&&it);if(k==='hide'&&count&&it)$('blind').textContent=`No peeking! ${game.left}`;
  }
  function results(m){
    const kind=m.kind,mine=m.winner===role;game=null;banner();$('blind').classList.remove('on');
    if(mine)G.reward(5);audio.play(mine?'gift':'magic');G.emote(mine?'celebrate':'clap',false);
    ui.modal(`<h2>${mine?'You won!':NAME[m.winner]+' won!'}</h2><p>${GAME[kind]}${kind==='tag'?` · tags: Adiii ${m.tags.adiii}, Avuu ${m.tags.avuu}`:''}</p><p>Wins so far: Adiii ${m.wins.adiii}, Avuu ${m.wins.avuu}</p>${mine?'<p>+$5 in your wallet</p>':''}<div class="row"><button class="btn" id="replay">Play again (swap roles)</button></div>`);
    $('replay').onclick=()=>{ui.close();invite('game:'+kind);};
  }

  function onMessage(m){
    if(m.t==='welcome'){role=m.role;code=m.code;wins=m.wins;Object.assign(peer,{online:false},m.peer||{});game=null;banner();G.joined(m);$('mp').hidden=false;
      ui.caption(peer.online?`${NAME[them()]} is here ❤️`:'Room ready. Tap the top button to copy your invite link.',6000);}
    else if(m.t==='peer'){peer.online=m.online;audio.play(m.online?'magic':'click');ui.caption(`${NAME[them()]} ${m.online?'is online ❤️':'went offline'}`,3500);if(!m.online){$('invite').classList.remove('show');peer.emote=null;}}
    else if(m.t==='s'){if(Math.hypot(m.x-peer.x,m.z-peer.z)>.15)peer.emote=null;Object.assign(peer,m,{online:true});}
    else if(m.t==='throw'||m.t==='pillow')G.pillow(m);
    else if(m.t==='correct')G.correct(m);
    else if(m.t==='error'){ui.message('Oops',esc(m.text));}
    else if(m.t==='emote')peer.emote={id:m.id,at:performance.now()};
    else if(m.t==='chat'){log.push(`${NAME[them()]}: ${m.text}`);ui.caption(`${NAME[them()]}: ${m.text}`,5000);audio.play('click');}
    else if(m.t==='invite')asked(m.kind,m.data);
    else if(m.t==='answer')ui.caption(`${NAME[them()]} said not now.`,3000);
    else if(m.t==='moment'){const mine=pending&&pending.kind===m.kind;pending=null;G.moment(m.kind,m.data,mine);}
    else if(m.t==='key'){const b=$('mbar').querySelector(`[data-k="${m.k}"]`);if(b){replaying=true;b.click();replaying=false;}}
    else if(m.t==='game'){
      if(m.phase==='over')return results(m);
      if(m.phase==='stopped'){game=null;banner();$('blind').classList.remove('on');return ui.caption('Game stopped.',3000);}
      if(!game){ui.close();G.gameStart();}
      game=m;wins=m.wins;banner();
      if(m.tagged){audio.play('boom');ui.caption(m.it===role?'Tagged! You are it now.':'You tagged them!',2500);G.emote(m.it===role?'angry':'celebrate',false);}
    }
    pill();
  }
  function pill(){
    const el=$('mpstatus');if(!role)return;
    let t=`${NAME[them()]}: offline`;
    if(status!=='online')t='Reconnecting…';
    else if(peer.online){const d=Math.hypot(peer.x-G.pos.x,peer.z-G.pos.z)|0;t=`${NAME[them()]}: ${peer.zone!==G.zone()?'in '+PLACE[peer.zone]:game?.kind==='hide'?'hiding game':d+' m'}`;}
    el.textContent=`❤ ${t}`;
  }
  $('mbar').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.k;if(role&&k&&!replaying)net.send({t:'key',k});},true);
  $('mpstatus').onclick=panel;$('talk').onclick=()=>role?panel():ui.caption('Start "Play Together" from the first screen to chat.');

  if(!canPlayOnline())$('talk').hidden=true;
  else{
    $('together').hidden=false;$('together').onclick=()=>lobby();
    const q=new URLSearchParams(location.search).get('room');
    const saved=net.saved;
    if(saved&&(!q||q.toUpperCase()===saved.code)){$('together').textContent='REJOIN OUR ROOM';$('together').onclick=()=>{G.begin();net.resume();};}
    else if(q){$('together').textContent='JOIN OUR ROOM';$('together').onclick=()=>lobby(q.slice(0,6));}
  }
  return{
    get role(){return role;},get code(){return code;},peer,get game(){return game;},invite,
    frozen:()=>!!game&&game.phase==='count'&&game.kind!=='tag'&&game.it===role,
    hidePartner:()=>game?.kind==='hide'&&game.it===role,
    emote:id=>net.send({t:'emote',id}),
    throwPillow:d=>net.send({t:'throw',...d}),
    tick(now){if(role&&now-sent>66){sent=now;const s=G.state();if(s)net.send({t:'s',...s});pill();}},
  };
}
