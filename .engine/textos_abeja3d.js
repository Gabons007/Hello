'use strict';
// Solo textos (fondo transparente), mismos rotulos que el video 2D
const A=require('./art.js'),P=require('./props.js');const {OUT}=A;
const pop=v=>{v=Math.max(0,Math.min(1,v));return 1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2);};
function tit(ctx,ls,y,size,col,k){if(k!=null&&k<=0)return;ctx.save();ctx.translate(360,y);if(k!=null){const e=Math.max(.01,pop(k));ctx.scale(e,e);}ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font=`700 ${size}px Poppins`;
 ls.forEach((l,i)=>{const yy=i*size*1.06;ctx.lineWidth=size*.28;ctx.strokeStyle=OUT;ctx.strokeText(l,0,yy);ctx.fillStyle=Array.isArray(col)?col[i]:col;ctx.fillText(l,0,yy);});ctx.restore();}
const ch=P.labelChip,no=()=>{};
const L=[[0,(c,t,l)=>tit(c,['SE ARRANCA','LAS TRIPAS'],212,84,['#ffffff','#ffd84d'])],[1.55,no],[3.36,(c,t,l)=>tit(c,['MUERTA'],225,104,'#ff6a5a',(l-.34)/.2)],[4.25,(c,t,l)=>tit(c,['¿POR QUÉ?'],225,112,'#ffd84d',l/.18)],[4.92,(c,t,l)=>tit(c,['GANCHOS'],225,92,'#ff8a6a',(l-.95)/.2)],[6.62,(c,t,l)=>tit(c,['COMO UN ARPÓN'],220,72,'#ffffff',(l-.05)/.2)],[7.62,(c,t,l)=>{if(l>1.3)ch(c,'ATASCADO',545,560,{size:36,bg:'#d4493f'});}],[9.9,no],[12.35,no],[13.7,(c,t,l)=>tit(c,['NO SE PARA'],226,88,'#b6ec4a',(l-.85)/.2)],[15.45,(c,t,l)=>{if(l>.9)ch(c,'SACO DE VENENO',360,205,{size:42,bg:'#4f8f2c'});}],[17.42,no],[19.13,no],[20.52,(c,t,l)=>tit(c,['¡TE SIGUE','PICANDO!'],206,84,['#ffffff','#b6ec4a'],l/.2)],[22.02,(c,t,l)=>{tit(c,['MÁNDASELO'],222,92,'#ffd84d',l/.2);if(l>1)ch(c,'SÍGUEME: UN DATO CADA DÍA',360,1120,{size:32,bg:'rgba(255,216,77,0.97)',fg:'#1c1030'});}]];
module.exports={W:720,H:1280,SHOTS:L.map(([a,f],i)=>({a,b:i+1<L.length?L[i+1][0]:99,f,corte:true}))};
