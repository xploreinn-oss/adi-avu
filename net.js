// WebSocket connection with automatic reconnect. The seat token lives in this tab only.
const KEY='wonderland-seat';
const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY));}catch{return null;}};
export const canPlayOnline=()=>/^https?:$/.test(location.protocol)&&!window.claude;
export function makeNet(onMessage,onStatus){
  let ws,first,wait=1000,live=false,seat=read();
  function open(){
    onStatus('connecting');
    ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws`);
    ws.onopen=()=>{wait=1000;ws.send(JSON.stringify(seat?{t:'resume',code:seat.code,token:seat.token}:first));};
    ws.onmessage=e=>{const m=JSON.parse(e.data);
      if(m.t==='welcome'){live=true;seat={code:m.code,token:m.token};try{sessionStorage.setItem(KEY,JSON.stringify(seat));}catch{}onStatus('online');}
      if(m.t==='expired'){end();onStatus('expired');return;}
      if(m.t==='error'&&!live){end();}
      onMessage(m);};
    ws.onclose=e=>{if(!live&&!seat)return onStatus('failed');if(e.code===4000){live=false;return onStatus('replaced');}
      onStatus('reconnecting');setTimeout(open,wait);wait=Math.min(wait*2,10000);};
  }
  function end(){live=false;seat=null;try{sessionStorage.removeItem(KEY);}catch{}if(ws){ws.onclose=null;ws.close();}}
  return{start(msg){end();first=msg;open();},resume(){if(seat)open();return!!seat;},get saved(){return seat;},
    send(m){if(ws?.readyState===1&&live)ws.send(JSON.stringify(m));},end};
}
