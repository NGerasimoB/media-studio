// Optional. Draw one lit prism on a Lens canvas with projected endpoints.
window.glassBar = function(director) {
 const {c,layer,glow,path,grad,dot}=director;
 const line=(x,y,X,Y,color,width=1)=>path([[x,y],[X,Y]],color,width);
 function bar(x,y,b,h,wide,pos,shine){
 const w=wide,d=wide*.74,e=wide*.38,top=Math.min(y,b),end=Math.max(y,b),u=pos?'#affcff':'#ffdbba',co=pos?'#159aff':'#ff7f37',cl=pos?'#105bf6':'#ed4c18';
 const shadow=pos?'#031238':'#41111d';
 layer(.32,()=>glow(x+w*.62,end,w*1.74,cl,.93));
 const left=[[x,top],[x+w,top+e],[x+w,end+e],[x,end]];
 const side=[[x+w,top+e],[x+w+d,top-e*.09],[x+w+d,end-e*.09],[x+w,end+e]];
 const cap=[[x,top],[x+d,top-e*1.11],[x+w+d,top-e*.09],[x+w,top+e]];
 path(left,u+'88',1.3,grad(x,top,x+w*.75,end,[co,cl,shadow,cl]));path(side,co,1.6,grad(x+w,top,x+w+d,top,[cl,shadow,cl]));
 path(cap,u,1.8,grad(x,top,x+w+d,top,[co,u,'#ffffff',co]));
 line(x+3,top+1,x+3,end,u+'9a',2.1);line(x+w-3,top+e,x+w-3,end+e,u+'47',1.8);
 line(x+w,top+e,x+w,end+e,u,1.7);line(x,top,x+w,top+e,'#fff',2.5);
 line(x,end,x+w,end+e,co,2);
 layer(.4,()=>{for(let j=1;j<6;j++){let xx=x+w*j/6;line(xx,top+e*j/6,xx,end+e*j/6,u+'54',.85)}});
 if(shine>0)layer(shine,()=>{glow(x+w,top+e,w*1.8,co,.68);glow(x+w,top+e,w*.9,u,.08);dot(x+w,top+e,3,'#fff')})
 }
 return (x,y,baseline,width,positive,shine=0)=>bar(x,y,baseline,0,width,positive,shine);
};
