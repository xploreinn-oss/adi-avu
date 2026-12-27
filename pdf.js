// Draws the letter on parchment and wraps the JPEG in a minimal one-page PDF (no library needed).
export function parchment(text){
  const c=document.createElement('canvas');c.width=1240;c.height=1754;const g=c.getContext('2d');
  const r=g.createRadialGradient(620,877,200,620,877,1100);r.addColorStop(0,'#f8ecc9');r.addColorStop(1,'#d9b97c');g.fillStyle=r;g.fillRect(0,0,1240,1754);
  g.strokeStyle='#8c1c22';g.lineWidth=6;g.strokeRect(45,45,1150,1664);g.lineWidth=2;g.strokeRect(62,62,1116,1630);g.fillStyle='#4a2410';
  let size=36,lines;
  do{g.font=`${size}px Kalam, cursive`;lines=[];for(const p of text.split('\n')){let l='';for(const w of p.split(' ')){if(g.measureText(l+w).width>1000){lines.push(l);l='';}l+=w+' ';}lines.push(l);}size--;}while(lines.length*(size+1)*1.42>1540);
  lines.forEach((l,i)=>g.fillText(l,115,150+i*(size+1)*1.42));
  g.fillStyle='#9d1b24';g.beginPath();g.arc(1040,1580,75,0,7);g.fill();g.fillStyle='#f6d98e';g.font='70px serif';g.textAlign='center';g.fillText('★',1040,1605);
  return c;
}
export function toPDF(canvas){
  const jpg=atob(canvas.toDataURL('image/jpeg',.9).split(',')[1]);
  const content='q 595 0 0 842 0 0 cm /I Do Q';
  const objs=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',
    `<</Type/XObject/Subtype/Image/Width ${canvas.width}/Height ${canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n${jpg}\nendstream`,
    `<</Length ${content.length}>>\nstream\n${content}\nendstream`];
  let out='%PDF-1.4\n';const off=objs.map((o,i)=>{const at=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return at;});
  const x=out.length;out+=`xref\n0 6\n0000000000 65535 f \n${off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new Blob([Uint8Array.from(out,ch=>ch.charCodeAt(0)&255)],{type:'application/pdf'});
}
