/* Local rendering primitives. All times are seconds. No clocks, I/O or synthetic observations. */
(function(root) {
const sat=x=>Math.min(1,Math.max(0,x)), mix=(a,b,v)=>a+(b-a)*v;
const phase=(t,l,r)=>sat((t-l)/(r-l)), smooth=x=>x*x*(3-2*x), cubic=x=>1-(1-x)**3;
const cue=(t,l,r)=>smooth(phase(t,l,r)), out=(t,l,r)=>cubic(phase(t,l,r)), expo=(t,l,r)=>{const p=phase(t,l,r);return p<.5?16*p**5:1-(-2*p+2)**5/2};
const fade=(t,a,b,c,d)=>cue(t,a,b)*(1-cue(t,c,d));
const seeded=(n)=>{let x=n|0;return ()=>{x=(Math.imul(x,1664525)+1013904223)|0;return (x>>>0)/4294967296}};
const PI=Math.PI,TAU=2*PI;
root.PF=root.PF||{};Object.assign(root.PF,{clamp01:sat,lerp:mix,progress:(t,s,d)=>phase(t,s,s+d)});
function director(canvas,w=canvas.width,h=canvas.height){
 const c=canvas.getContext('2d',{alpha:false});let W=w,H=h;
 const begin=(bg)=>{c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.globalAlpha=1;c.fillStyle=bg;c.fillRect(0,0,W,H);};
 function layer(alpha,fn){if(alpha<.0001)return;c.save();c.globalAlpha*=sat(alpha);fn();c.restore()}
 function path(pts,stroke,sw=1,fill=null){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke()}}
 function box(x,y,w,h,color,r=0){c.fillStyle=color;if(!r){c.fillRect(x,y,w,h);return}c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()}
 function grad(x,y,X,Y,colors){const g=c.createLinearGradient(x,y,X,Y);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
 function glow(x,y,r,color,squash=1){layer(1,()=>{c.translate(x,y);c.scale(1,squash);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');box(-r,-r,r*2,r*2,g)})}
 function clip(x,y,w,h,fn,r=0){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore()}
 function type(str,x,y,px,weight,ink,opts={}){
  const {align='left',font='Ink',track=px*(-.042),max=Infinity}=opts;
  c.save();c.translate(x,y);c.textBaseline='alphabetic';c.textAlign=align;c.font=weight+' '+px+'px "'+font+'",Arial,sans-serif';c.letterSpacing=track+'px';
  const width=c.measureText(str).width;
  c.scale(Math.min(1,max/Math.max(width,1)),1);c.fillStyle=ink;c.fillText(str,0,0);c.restore();return Math.min(width,max);
 }
 function reveal(t,start,txt,x,y,px,bold,col,opt={}){
  let p=out(t,start,start+(opt.dur||.65));if(p<=0)return;
  clip(-W*2,y-px*1.12,W*5,px*1.39,()=>layer(sat(p*2.4),()=>type(txt,x,y+(1-p)*px*1.32,px,bold,col,opt)));
 }
 function cursor(x,y,sz,press=0,tilt=0){layer(1,()=>{c.translate(x,y);c.rotate(tilt-.18);const z=sz*(1-press*.18)/70;c.scale(z,z);c.shadowColor='#09112b65';c.shadowBlur=12;c.shadowOffsetY=7;c.lineJoin='round';path([[0,0],[51,39],[31,41],[44,67],[31,73],[18,46],[2,62]],'#fff',5,'#151522')})}
 function focus(x,y,w,h,r,opacity,color='#000'){layer(opacity,()=>{c.beginPath();c.rect(-W,-H,W*3,H*3);c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill('evenodd')})}
 function camera(t,keys,fn,at=[W/2,H/2]){const v=root.PF.camera(t,keys,root.PF.critical(9));layer(1,()=>{c.translate(...at);c.scale(v.zoom,v.zoom);c.translate(-v.x,-v.y);fn(v)});return v}
 function circleMark(x,y,w,h,p,col,sw=5){layer(1,()=>{c.lineCap='round';let pts=[];for(let i=0;i<=Math.ceil(150*p);i++){let a=-1.9+i*.045;pts.push([x+(w/2+1.9*Math.sin(3*a))*Math.cos(a),y+h/2*Math.sin(a)-w*.027*Math.cos(a)+Math.sin(a*5)*1.3])}path(pts,col,sw)})}
 let texture;
 function grain(alpha=.045){if(!texture){let g=document.createElement('canvas');g.width=g.height=256;let tmp=g.getContext('2d'),im=tmp.createImageData(256,256),rng=seeded(912);for(let i=0;i<im.data.length;i+=4){let v=rng()*255;im.data.set([v,v,v,255],i)}tmp.putImageData(im,0,0);texture=c.createPattern(g,'repeat')}
 layer(alpha,()=>{c.globalCompositeOperation='overlay';box(0,0,W,H,texture)})}
 return {c,W,H,begin,path,layer,box,dot,grad,glow,clip,type,reveal,cursor,focus,camera,circleMark,grain};
}
function market(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error('Need source OHLC rows');
 rows.forEach(([date,o,h,l,c,v],i)=>{
 if(!date ||(i && date<=rows[i-1][0]) || ![o,h,l,c].every(Number.isFinite) || h<Math.max(o,c) || l>Math.min(o,c) || (v!=null&&(!Number.isFinite(v)||v<0))) throw Error('Bad OHLC at '+i);
 });
 return {frame:(n)=>rows.slice(0,Math.max(0,Math.min(rows.length,Math.floor(n)))),anchor:(index,part,visible)=>{let key={open:1,high:2,low:3,close:4}[part];if(!key||index<0||index>=Math.min(rows.length,visible))throw Error('Anchor outside visible data');return rows[index][key]}}
}
function freeRect(candidates,occupied,[x,y,w,h],pad=5){
 return candidates.find(([l,t,a,b])=>l>=x&&t>=y&&l+a<=x+w&&t+b<=y+h&&!occupied.some(([X,Y,A,B])=>l<X+A+pad&&l+a>X-pad&&t<Y+B+pad&&t+b>Y-pad))||null;
}
function clusters(points,span=.85,distance=120){const keys=[];for(const p of points){const prev=keys.at(-1);if(prev&&p.t-prev.end<span&&Math.hypot(p.x-prev.x,p.y-prev.y)<distance)prev.end=p.t;else keys.push({...p,end:p.t})}return keys}
root.Lens={sat,mix,phase,smooth,cubic,cue,out,expo,fade,seeded,PI,TAU,director,market,freeRect,clusters};
})(globalThis);
