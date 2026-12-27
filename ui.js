import {T} from './config.js';
import * as audio from './audio.js';
import {parchment,toPDF} from './pdf.js';
export const $=id=>document.getElementById(id);
export function modal(html,cls=''){ $('modal').className='show '+cls; $('card').innerHTML='<button class="x" aria-label="Close">✕</button>'+html; $('card').querySelector('.x').onclick=close; $('card').scrollTop=0; }
export function close(){ $('modal').className=''; audio.play('click'); }
export const isOpen=()=>$('modal').className!=='';
export function message(title,body){modal(`<h2>${title}</h2><p class="hand">${body}</p><button class="btn ok">Keep walking</button>`);$('card').querySelector('.ok').onclick=close;}
export function photo(item,tex){
  if(item.note){modal(`<h2>A Note From Babu</h2><p class="hand">${T.note}</p>`,'paper');return;}
  const src=item.src||(tex?.image?.toDataURL?tex.image.toDataURL():'');
  modal(`<img src="${src}" alt=""><p class="hand cap">${item.caption||''}</p>${item.src?'':'<small>Add this photo in photos.js</small>'}`,'viewer');
}
export function santa(onRead){
  audio.play('santa');
  modal(`<h2>Santa Claus</h2><p class="hand">“${T.santa}”</p><button class="btn go">Receive the letter</button>`);
  $('card').querySelector('.go').onclick=()=>letter(onRead);
}
export function letter(onRead){
  modal(`<div class="env"><div class="flap"></div><div class="seal">★</div><span>For Avuu</span></div><p class="hint">Tap the wax seal</p>`,'bare');
  $('card').querySelector('.env').onclick=e=>{const el=e.currentTarget;if(el.classList.contains('open'))return;el.classList.add('open');audio.play('paper');audio.play('magic');setTimeout(read,1100);};
  function read(){
    modal(`<div class="sheet hand">${T.letter}</div><div class="row"><button class="btn pdf">${window.claude?'Keep as a picture':'Save as PDF'}</button><button class="btn again">Seal & reopen</button></div>`,'paper');
    $('card').querySelector('.again').onclick=()=>letter(onRead);
    $('card').querySelector('.pdf').onclick=()=>savePDF();
    onRead?.();
  }
}
async function savePDF(){
  await document.fonts.load('36px Kalam');
  const c=parchment(T.letter);
  if(window.claude){modal(`<p>Long-press the letter to save it, or take a screenshot.</p><img src="${c.toDataURL('image/jpeg',.85)}" alt="Santa's letter">`,'viewer');return;}
  const blob=toPDF(c),name='Santas letter for Avuu.pdf';
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  // fallback for phones / embedded viewers that ignore downloads
  modal(`<p>PDF saving started. If nothing downloaded, long-press the letter below to save it as an image.</p><img src="${c.toDataURL('image/jpeg',.85)}" alt="Santa's letter">`,'viewer');
}
let capT;
export function caption(text,ms=4200){const c=$('caption');c.textContent=text;c.classList.add('on');clearTimeout(capT);capT=setTimeout(()=>c.classList.remove('on'),ms);}
export async function fade(fn){$('fade').classList.add('on');await new Promise(r=>setTimeout(r,450));fn();await new Promise(r=>setTimeout(r,150));$('fade').classList.remove('on');}
