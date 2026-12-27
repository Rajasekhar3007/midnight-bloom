// Render a 2x keepsake from the same artwork used for the reveal. The private
// text and selected memory never enter this canvas or the download filename.
export async function renderCard(run,card) {
  const image=new Image();
  image.src='assets/deck.webp';
  await Promise.all([image.decode(),document.fonts.ready]);
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=1440;
  const g=canvas.getContext('2d');
  const bg=g.createLinearGradient(0,0,0,1440);
  bg.addColorStop(0,'#16254b');bg.addColorStop(1,'#070c22');
  g.fillStyle=bg;g.fillRect(0,0,960,1440);
  const gold='#ffd58e';
  g.strokeStyle=gold;g.lineWidth=3;
  g.strokeRect(30,30,900,1380);
  g.lineWidth=1;g.strokeRect(44,44,872,1352);
  function line(text,y,size,face='Sans',color=gold) {
    g.font='700 '+size+'px '+face;
    g.fillStyle=color;
    g.textAlign='center';
    g.fillText(text,480,y,790);
  }
  line('MIDNIGHT  FORTUNES     ✦     2027',116,34);
  const s=image.width/4;
  g.drawImage(image,(card.art%4)*s+2,Math.floor(card.art/4)*s+2,s-4,s-4,160,172,640,640);
  g.strokeRect(158,170,644,644);
  line(card.rank.toUpperCase(),892,31);
  line(card.name,995,84,'Bloom','#fff6dc');
  const words=card.power.split(' ');
  let row='',y=1073;
  g.font='700 32px Sans';
  for (const word of words) {
    if (g.measureText(row+word).width>758) {line(row.trim(),y,32,'Sans','#fff1d8');y+=43;row='';}
    row+=word+' ';
  }
  line(row.trim(),y,32,'Sans','#fff1d8');
  // The constellation records the eight bytes of the player's individual seal.
  g.beginPath();
  for (let i=0;i<8;i++) {
    const x=228+i*72;
    const height=1220+parseInt(run.serial.slice(i*2,i*2+2),16)*.24;
    g.lineTo(x,height);
    g.fillStyle=gold;g.fillRect(x-4,height-4,8,8);
  }
  g.stroke();
  line('BOX '+run.number+'     ·     '+run.serial,1350,25);
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>{
      if (blob) resolve(blob);
      else reject(new Error('Cannot encode the card image'));
    },'image/png');
  });
}
