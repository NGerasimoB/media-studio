// Parametric milled coin, physical front/back planes + fluted cylindrical edge.
// The relief is a procedural height field. No bitmap image or network asset.
window.mint=function(){
 const tex=document.createElement('canvas');tex.width=tex.height=2048;
 let g=tex.getContext('2d'),rand=Lens.seeded(1182);g.translate(1024,1024);
 const tau=Math.PI*2;
 const ink=k=>'rgb('+[k,k,k].join(',')+')';
 g.fillStyle=ink(100);g.fillRect(-1024,-1024,2048,2048)
 function line(x,y,X,Y,w,k){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=ink(k);g.lineWidth=w;g.stroke()}
 function ring(r,w,k,a=0,b=tau){g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=ink(k);g.lineWidth=w;g.stroke()}
 for(let r=34;r<997;r+=7)ring(r,2,109);
 for(let i=0;i<176;i++){
  g.save();g.rotate(tau*i/176);
  const r=590+Math.floor(rand()*4)*40,l=740+Math.floor(rand()*4)*32;
  line(r,0,l,0,7,i%3?55:154);line(l,0,l+13,13,7,70);line(l+12,13,862,13,6,60);ring(870,7,192,.007,.023);
  if(i%4===0){g.translate(r,0);ring(10,5,201)}g.restore()
 }
 for(let i=0;i<300;i++){
  g.rotate(tau/300);line(903,0,966,0,i%5===0?10:6,i%5===0?193:151);
 }
 for(let i=0;i<9;i++)ring(884+i*3,2,i%2?80:128);
 [[995,35,220],[977,6,60],[969,4,170],[897,6,180],[875,9,172],[644,8,58],[627,5,187],[610,10,80],[588,10,170],[568,4,50]].forEach(v=>ring(...v));
 g.save();g.beginPath();g.arc(0,0,567,0,tau);g.clip();
 for(let i=-32;i<=32;i++){const y=i*18;let x=Math.sqrt(Math.max(0,570*570-y*y));let k=40+rand()*290;
  line(-x,y,-k,y,5,71);line(x,y,k,y,6,62);
  if(i%2){line(-x,y+7,-k-10,y+7,3,141);line(x,y+7,k+10,y+7,3,123)}
 }g.restore()
 g.save();g.rotate(.23);let sym=new Path2D('M-344 -365 L-170 -365 L-170 -486 L-111 -486 L-111 -365 L-35 -365 L-35 -486 L24 -486 L24 -362 C298 -362 339 -142 205 -49 C428 32 339 357 24 357 L24 476 L-35 476 L-35 361 L-111 361 L-111 476 L-170 476 L-170 361 L-350 361 L-325 265 L-261 265 Q-226 265 -226 221 V-226 Q-226 -269 -269 -269 H-344 Z M-70 -257 V-78 C175 -59 161 -284 -70 -257 Z M-70 23 V251 C218 285 235 0 -70 23 Z');
 g.lineJoin='round';for(let w=28;w>=2;w-=2){g.strokeStyle=ink(38+(28-w)*7.5);g.lineWidth=w;g.stroke(sym)}
 g.fillStyle=ink(238);g.fill(sym,'evenodd');g.strokeStyle=ink(250);g.lineWidth=4;g.stroke(sym);g.restore()
 let canvas=document.createElement('canvas');canvas.width=canvas.height=1200;
 let gl=canvas.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:true,antialias:false});
 if(!gl)throw Error('WebGL2 required for the medal');
 const pr=gl.createProgram();
 function shader(ty,src){let s=gl.createShader(ty);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(pr,s)}
 shader(gl.VERTEX_SHADER,'void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,[
 'precision highp float; uniform sampler2D relief; uniform vec4 pose; out vec4 frag;',
 'mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}',
 'vec3 rot(vec3 p){p.xy=r(pose.z)*p.xy;p.yz=r(pose.y)*p.yz;p.xz=r(pose.x)*p.xz;return p;}',
 'vec3 inv(vec3 p){p.xz=r(-pose.x)*p.xz;p.yz=r(-pose.y)*p.yz;p.xy=r(-pose.z)*p.xy;return p;}',
 'float h(vec2 uv){return textureLod(relief,uv,0.75).r;}',
 'float hash(vec2 s){vec3 p=fract(vec3(s.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}',
 'void main(){vec2 uv=(gl_FragCoord.xy/1200.-.5)*2.07;uv.y=-uv.y;',
 'vec3 ro=rot(vec3(uv,3.));vec3 rd=rot(vec3(0.,0.,-1.));float t=100.;float halfZ=.073;bool edge=false;',
 'float cap=(sign(-rd.z)*halfZ-ro.z)/rd.z;vec3 p=ro+rd*cap;if(length(p.xy)<1.) t=cap;',
 'float a=dot(rd.xy,rd.xy);float b=dot(ro.xy,rd.xy);float e=dot(ro.xy,ro.xy)-1.;float disc=b*b-a*e;',
 'if(disc>0.&&a>.000001){float t2=(-b-sqrt(disc))/a;if(t2<t&&abs(ro.z+rd.z*t2)<halfZ){edge=true;t=t2;}}',
 'if(t>50.){frag=vec4(0);return;} p=ro+rd*t;vec3 n;float ao=1.;float f=1.;',
 'vec2 map=p.xy*.5+.5;float len=length(p.xy);vec2 rad=normalize(p.xy);float grain=hash(floor(map*2100.));',
 'if(edge){float d=sin(atan(p.y,p.x)*242.);n=normalize(vec3(rad+r(1.571)*rad*d*.4,.4*smoothstep(.06,.072,abs(p.z))*sign(p.z)));ao=.67+d*.23;}',
 'else {float H=h(map);vec2 dir=vec2(.0014,0.);vec2 slope=vec2(h(map-dir)-h(map+dir),h(map-dir.yx)-h(map+dir.yx));',
 'slope+=rad*(.022*sin(len*1176.)+.58*smoothstep(.982,1.,len));n=normalize(vec3(slope*1.96+vec2(grain-.5,hash(p.xy*223.)-.5)*.055,sign(p.z)));',
 'ao=clamp(H*1.65+.28,.35,1.18); f=mix(.72,1.23,smoothstep(.56,.8,H));}',
 'n=inv(n);vec3 refl=reflect(vec3(0.,0.,-1.),n);float stage=pose.w;float u=dot(refl,vec3(.84,.48,.23))+.45*uv.x+.26*uv.y;',
 'float band=exp(-pow(abs(u+.86*sin(stage)),2.)*18.);float second=exp(-pow(abs(u-.65),2.)*52.);',
 'float key=max(0.,dot(n,normalize(vec3(-.45,-.75,.42))));float fill=max(0.,dot(n,normalize(vec3(.85,.4,.18))));',
 'float fres=pow(1.-abs(n.z),3.);float sweep=exp(-pow(abs(.71*uv.x-.39*uv.y-.3+1.5*sin(stage*.82)),2.)*18.);',
 'float l=(.058+.7*key+.28*fill+.75*second+band*1.32+fres*.4+.4*sweep)*ao*f;',
 'l*=clamp(.85-.23*uv.y-.19*uv.x+.07*grain,.42,1.3);',
 'vec3 color=mix(vec3(.047,.019,.007),vec3(.87,.44,.102),smoothstep(.02,.84,l));',
 'color=mix(color,vec3(1.,.815,.44),smoothstep(.64,1.38,l));color=mix(color,vec3(1.,.97,.83),smoothstep(1.26,2.25,l));',
 'color+=vec3(.085,.065,.038)*(grain-.5);color+=vec3(.3,.24,.12)*smoothstep(.993,1.,len)*(!edge?1.:0.);frag=vec4(color,1.);}'
 ].join('\n'));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 let pos=gl.getUniformLocation(pr,'pose');
 return (yaw,pitch,roll,light)=>{gl.uniform4f(pos,yaw,pitch,roll,light);gl.drawArrays(gl.TRIANGLES,0,3);return canvas}
};
