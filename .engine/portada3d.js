'use strict';
// node portada3d.js fotograma.jpg salida.jpg "LINEA 1" "LINEA 2" "CHIP AMARILLO"  (portada sobre un fotograma 3D)
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf','Poppins');
const P=require('./props.js'),A=require('./art.js');
(async()=>{const [,,f,o,l1,l2,ch,dy]=process.argv,c=createCanvas(1080,1920),x=c.getContext('2d'),im=await loadImage(f);const d=+(dy||0);
x.drawImage(im,0,0,1080,2,0,0,1080,d+2);x.drawImage(im,0,d,1080,1920);x.scale(1.5,1.5);
const g=x.createLinearGradient(0,280,0,820);g.addColorStop(0,'rgba(12,6,26,0.50)');g.addColorStop(.75,'rgba(12,6,26,0.30)');g.addColorStop(1,'rgba(12,6,26,0)');x.fillStyle=g;x.fillRect(0,0,720,1280);
P.labelChip(x,'DATO REAL',360,430,{size:30,bg:'rgba(109,51,214,0.97)',border:'rgba(205,180,255,0.9)'});x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
[l1,l2].forEach((l,i)=>{let s=88;x.font=`700 ${s}px Poppins`;while(x.measureText(l).width>640)x.font=`700 ${--s}px Poppins`;x.lineWidth=24;x.strokeStyle=A.OUT;x.strokeText(l,360,518+i*92);x.fillStyle=i?'#ffd84d':'#fff';x.fillText(l,360,518+i*92);});
if(ch)P.labelChip(x,ch,360,703,{size:30,bg:'rgba(255,216,77,0.97)',fg:'#1c1030'});fs.writeFileSync(o,c.toBuffer('image/jpeg',92));})();
