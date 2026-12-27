// guide arrow targets and the wonderland map
import * as ui from './ui.js';
const {$}=ui;
export const PLACES=[
  ['🏠','Our Home',-38,52.2],['🧸','Toy Shop',-10.2,8],['☕','Cocoa Corner',10.2,4],['🏛','Museum of Us',-23.6,-8],['🎅',"Santa's Workshop",24.5,-8],['🎫','Train tickets',34.4,-33.4],['🎡','Jhoola tickets',25.1,21.9],
  ['🧃','Juice Corner',-7.4,23],['🍲','Veg Kitchen',7.4,23],['🍨','Ice Cream',8.4,-17],['🥤','Cold Drinks',-8.4,-17],
  ['🌿','Mistletoe (kiss)',27,48],['💗','Heart lantern (hug)',-30,-31.3],['🌸','Flower ring (godi)',20,-47.5],['💍','Proposal bridge',-30,30],
  ['⛄','Snowman',19,34.6],['🎄','Great tree (finale)',0,-54],['🚪','Entrance',0,50]];
export function showMap(pos,pick){
  ui.modal(`<h2>Our Wonderland</h2><canvas id="map" width="600" height="600"></canvas><p>Tap a place and the arrow will take you there.</p><div class="places">${PLACES.map(([i,n],k)=>`<button data-k="${k}">${i} ${n}</button>`).join('')}</div>`);
  const g=$('map').getContext('2d'),P=(x,z)=>[300+x*3.9,300+z*3.9];
  g.fillStyle='#1b2c5c';g.beginPath();g.arc(300,300,296,0,7);g.fill();
  g.strokeStyle='#8b6a45';g.lineWidth=5;g.setLineDash([9,6]);g.beginPath();g.arc(300,300,72*3.9,0,7);g.stroke();g.setLineDash([]);
  g.strokeStyle='#a9b6d1';g.lineWidth=14;g.lineCap='round';
  for(const[a,b,c,d]of[[0,62,0,-54],[0,8,-22,-8],[0,8,22,-8],[0,12,34,24],[0,12,-16,28]]){g.beginPath();g.moveTo(...P(a,b));g.lineTo(...P(c,d));g.stroke();}
  g.fillStyle='#6fa8d6';g.beginPath();g.arc(...P(-30,30),47,0,7);g.fill();g.fillStyle='#8a5a32';g.fillRect(...P(-43,28.4),102,13);
  g.textAlign='center';g.textBaseline='middle';g.font='30px serif';
  PLACES.forEach(([i,,x,z])=>g.fillText(i,...P(x,z)));
  g.fillStyle='#ff4d6d';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(...P(pos.x,pos.z),11,0,7);g.fill();g.stroke();
  $('card').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ui.close();pick(PLACES[+b.dataset.k]);});
}
