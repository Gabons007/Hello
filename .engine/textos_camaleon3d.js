'use strict';
// Rotulos del camaleon 3D (fondo transparente)
const A=require('./art.js'),P=require('./props.js');const {OUT}=A;
const pop=v=>{v=Math.max(0,Math.min(1,v));return 1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2);};
function tit(ctx,ls,y,size,col,k){if(k!=null&&k<=0)return;ctx.save();ctx.translate(360,y);if(k!=null){const e=Math.max(.01,pop(k));ctx.scale(e,e);}ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font=`700 ${size}px Poppins`;
 ls.forEach((l,i)=>{const yy=i*size*1.06;ctx.lineWidth=size*.28;ctx.strokeStyle=OUT;ctx.strokeText(l,0,yy);ctx.fillStyle=Array.isArray(col)?col[i]:col;ctx.fillText(l,0,yy);});ctx.restore();}
const ch=P.labelChip,no=()=>{},V='#8be84a',N='#ff9a3c',Y='#ffd84d',W='#ffffff';
const L=[[0,(c,t,l)=>tit(c,['NO SE','ESTÁ PINTANDO'],208,78,[W,Y])],[2.25,(c,t,l)=>tit(c,['MUEVE','CRISTALES'],208,86,[W,Y],(l-.45)/.2)],[4.10,(c,t,l)=>tit(c,['¿CÓMO?'],225,112,Y,l/.18)],[5.25,(c,t,l)=>{if(l>.7)ch(c,'DENTRO DE SU PIEL',360,205,{size:42,bg:'#1f7a3a'});}],[7.35,no],[9.58,(c,t,l)=>tit(c,['JUNTOS','= VERDE'],208,86,[W,V],(l-.5)/.2)],[11.45,no],[12.85,(c,t,l)=>tit(c,['SEPARADOS','= NARANJA'],208,80,[W,N],(l-.75)/.2)],[14.40,no],[15.75,(c,t,l)=>tit(c,['NO SE ESCONDE'],222,74,W,l/.2)],[17.05,(c,t,l)=>tit(c,['¡UN RIVAL!'],222,96,N,(l-.8)/.2)],[18.70,(c,t,l)=>tit(c,['TRANQUILO'],222,92,V,l/.2)],[20.72,no],[22.65,(c,t,l)=>{tit(c,['MÁNDASELO'],222,92,Y,l/.2);if(l>1)ch(c,'SÍGUEME: UN DATO CADA DÍA',360,1120,{size:32,bg:'rgba(255,216,77,0.97)',fg:'#1c1030'});}]];
module.exports={W:720,H:1280,SHOTS:L.map(([a,f],i)=>({a,b:i+1<L.length?L[i+1][0]:99,f,corte:true}))};
