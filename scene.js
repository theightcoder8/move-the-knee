/* Inside: a camera flight through a 3D knee (three.js). Scroll moves between the shots in SHOTS. */
(function(){
var cv=document.getElementById("gl"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:"high-performance"});}catch(e){document.body.classList.add("nogl");return;}
R.setClearColor(0,0);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;
var ratio=Math.min(1.75,devicePixelRatio||1),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(35,1,.1,200),G=new THREE.Group();S.add(G);
/* light: soft panels for reflections, one key, one rim */
(function(){var e=new THREE.Scene(),b=new THREE.BoxGeometry(1,1,1);function p(c,i,x,y,z,a,h,d){var m=new THREE.Mesh(b,new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);m.scale.set(a,h,d);e.add(m);}
 var room=new THREE.Mesh(new THREE.SphereGeometry(30,16,12),new THREE.MeshBasicMaterial({color:0x2c3634,side:THREE.BackSide}));e.add(room);p("#fff4e6",9,-9,12,12,9,2,7);p("#bfe4ff",5,16,3,-4,1,14,8);p("#ffd9c4",2.5,2,-14,8,12,1,8);p("#ffffff",6,-14,-2,-8,1,9,3);
 var g=new THREE.PMREMGenerator(R);S.environment=g.fromScene(e,.03).texture;})();
var key=new THREE.DirectionalLight("#fff0df",1.25);key.position.set(-9,13,14);S.add(key);var rim=new THREE.DirectionalLight("#a9dcff",1.3);rim.position.set(12,5,-10);S.add(rim);
var lamp=new THREE.PointLight("#ffe9d6",0,16,1.6);S.add(lamp);
/* shared uniforms */
var U={uBend:{value:0},uOpen:{value:0},uHole:{value:0},uX:{value:0},uHeat:{value:0},uSwell:{value:0},uT:{value:0},uBg:{value:new THREE.Color()}};
var NOISE="float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}";
/* kind: bend = how much a vertex follows the shin; tex = surface height; col = colour change */
var K={
 bone:{c:"#dcc394",r:.5,cc:.25,tex:"ns(p*vec3(5.,1.6,5.))*.5+ns(p*13.)*.28",k:.1,col:"c*=mix(vec3(.80,.66,.52),vec3(1.06),smoothstep(.25,.7,ns(p*vec3(1.4,.6,1.4))*.6+ns(p*7.)*.4));"},
 cart:{c:"#c6cdcb",r:.16,cc:1,tex:"ns(p*2.2)*.5",k:.05,col:"c=mix(c,vec3(.93,.80,.74),smoothstep(.45,.8,ns(p*1.1))*.45);"},
 men:{c:"#cfa58c",r:.22,cc:.9,tex:"ns(p*vec3(3.,9.,3.))*.5",k:.1,col:"c*=.82+.25*ns(p*4.);"},
 lig:{c:"#d3bd9b",r:.32,cc:.6,tex:"ns(p*vec3(11.,.8,11.))*.7",k:.13,col:"c*=mix(vec3(.80,.68,.58),vec3(1.05),ns(p*vec3(9.,.5,9.)));"},
 mus:{c:"#8e1712",r:.36,cc:.6,tex:"ns(p*vec3(8.,.55,8.)+ns(p*.7)*2.)*.8+ns(p*vec3(19.,1.2,19.))*.35",k:.15,col:"float q=ns(p*vec3(7.,.5,7.)+ns(p*.7)*2.);c*=mix(.5,1.35,q);float td=smoothstep(8.2,5.0,p.y)*smoothstep(-3.,0.,p.y);c=mix(c,vec3(.78,.62,.52)*(.75+.4*q),td*.75);c=mix(c,vec3(.80,.62,.50),smoothstep(.72,.86,ns(p*vec3(1.6,.35,1.6)+4.))*.35);"},
 skin:{c:"#bd7a59",r:.5,cc:.12,tex:"ns(p*9.)*.35+ns(p*vec3(21.,17.,21.))*.3+ns(p*vec3(1.5,5.,1.5))*.35*smoothstep(4.,1.,abs(p.y-3.))",k:.05,col:"c*=.86+.26*ns(p*1.2);c=mix(c,vec3(.72,.30,.22),smoothstep(3.8,1.,length(vec3(p.x*.8,p.y-3.4,p.z-4.6)))*.28);"},
 cave:{c:"#6a1511",r:.3,cc:.8,tex:"ns(p*1.6)*1.2+ns(p*5.)*.4",k:.22,col:"c*=mix(.45,1.35,ns(p*2.3));c=mix(c,vec3(.9,.55,.42),smoothstep(.6,.85,ns(p*vec3(3.,1.2,3.)))*.5);"}
};
var BEND={femur:"0.",tibia:"1.",patella:".58",soft:"smoothstep(7.,-5.,position.y)",cru:"clamp((1.6-position.y)/2.8,0.,1.)",cave:"0."};
function mat(k,b,o){
  o=o||{};var q=K[k],u={uCut:{value:0}},m=new THREE.MeshPhysicalMaterial({color:q.c,roughness:q.r,clearcoat:q.cc,clearcoatRoughness:.22,envMapIntensity:o.env||.4,side:o.side||THREE.FrontSide});
  m.userData.u=u;m.onBeforeCompile=function(s){Object.assign(s.uniforms,U,u);
   s.vertexShader="uniform float uBend,uOpen,uSwell;varying vec3 vP;\n"+s.vertexShader
    .replace("#include <beginnormal_vertex>","#include <beginnormal_vertex>\nfloat bw="+BEND[b]+";float ba=uBend*bw,bc=cos(ba),bs=sin(ba);objectNormal=vec3(objectNormal.x,objectNormal.y*bc-objectNormal.z*bs,objectNormal.z*bc+objectNormal.y*bs);")
    .replace("#include <begin_vertex>","vP=position;vec3 bp=position;"+(k==="mus"?"bp+=normal*uSwell*exp(-pow((position.y-11.)/6.,2.))*smoothstep(-1.,2.,position.z);":"")+"bp-=vec3(0.,1.9,-.9);bp=vec3(bp.x,bp.y*bc-bp.z*bs,bp.z*bc+bp.y*bs);bp+=vec3(0.,1.9,-.9);bp.y-=uOpen*bw;vec3 transformed=bp;");
   s.fragmentShader="uniform float uHole,uX,uHeat,uCut,uT;uniform vec3 uBg;varying vec3 vP;\n"+NOISE+"\nfloat HT(vec3 p){return "+q.tex+";}\n"+s.fragmentShader
    .replace("#include <color_fragment>","#include <color_fragment>\nvec3 p=vP;"+(k==="skin"?"float hr=length(vec2(p.x*.95,(p.y-4.)*.62))+(ns(p*1.7)-.5)*1.1;float hd=hr-uHole;if(uHole>0.&&p.z>-3.5&&hd<0.)discard;":"")
      +"float cn=ns(p*1.3)*.75+ns(p*5.)*.25;if(cn<uCut*1.05-.02)discard;vec3 c=diffuseColor.rgb;"+q.col
      +(k==="skin"?"if(uHole>0.&&p.z>-3.5){c=mix(vec3(.55,.06,.05),c,smoothstep(0.,.35,hd));}if(!gl_FrontFacing)c=vec3(.85,.60,.32)*(.7+.5*ns(p*3.));":"")
      +(k!=="cave"?"if(uCut>0.)c=mix(vec3(.5,.05,.04),c,smoothstep(0.,.07,cn-uCut*1.05+.02));":"")+"diffuseColor.rgb=c;")
    .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n{vec3 e=vec3(.03,0.,0.);float h0=HT(vP);vec3 g=vec3(HT(vP+e.xyy)-h0,HT(vP+e.yxy)-h0,HT(vP+e.yyx)-h0)/.03;g=(viewMatrix*vec4(g,0.)).xyz;float far=clamp(26./length(vViewPosition),.25,1.);normal=normalize(normal-"+q.k.toFixed(2)+"*far*(g-dot(g,normal)*normal));}")
    .replace("#include <clearcoat_normal_fragment_begin>","#include <clearcoat_normal_fragment_begin>\nclearcoatNormal=normalize(mix(clearcoatNormal,normal,.6));")
    .replace("#include <output_fragment>","float hot=exp(-pow((vP.y-.1)/1.9,2.))*uHeat;outgoingLight*=mix(vec3(1.),vec3(.95,.22,.13),clamp(hot*.85,0.,.9));outgoingLight+=vec3(1.,.16,.04)*hot*(.30+.2*sin(uT*2.6)*uHeat)*(.5+.8*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5));\n#include <output_fragment>")
    .replace("#include <dithering_fragment>","#include <dithering_fragment>\n"+(k==="cave"?"":"float ef=smoothstep(13.5,21.,abs(vP.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,uBg,max(ef,uX));"));
  };m.customProgramCacheKey=function(){return k+b;};return m;}
function xmat(b){return new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
  vertexShader:"uniform float uBend,uOpen;varying vec3 vN,vV,vP;void main(){vP=position;float bw="+BEND[b]+";float a=uBend*bw,c=cos(a),s=sin(a);vec3 q=position-vec3(0.,1.9,-.9),n=normal;q=vec3(q.x,q.y*c-q.z*s,q.z*c+q.y*s)+vec3(0.,1.9,-.9);q.y-=uOpen*bw;n=vec3(n.x,n.y*c-n.z*s,n.z*c+n.y*s);vec4 m=modelViewMatrix*vec4(q,1.);vV=-m.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*m;}",
  fragmentShader:"uniform float uX,uHeat;varying vec3 vN,vV,vP;uniform float amp;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float e=(.10+.75*pow(f,2.2))*(1.-smoothstep(13.5,21.,abs(vP.y)));vec3 c=mix(vec3(.62,.86,1.),vec3(1.,.38,.2),clamp(uHeat*exp(-pow((vP.y-.1)/1.9,2.)),0.,1.));gl_FragColor=vec4(c*e*uX*"+(b==="soft"?".16":".62")+",0.);}"});}
function dec(s,T){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer);}
var geo={};for(var n in KNEE_MESH){var d=KNEE_MESH[n],g=new THREE.BufferGeometry(),q=dec(d.p,Int16Array),fp=new Float32Array(q.length);for(var i=0;i<q.length;i++)fp[i]=q[i]/1000;g.setAttribute("position",new THREE.BufferAttribute(fp,3));g.setAttribute("normal",new THREE.BufferAttribute(dec(d.n,Int8Array),3,true));g.setIndex(new THREE.BufferAttribute(dec(d.i,d.big?Uint32Array:Uint16Array),1));geo[n]=g;}
var M={};function add(n,k,b,o){var m=new THREE.Mesh(geo[n],mat(k,b,o));m.frustumCulled=false;G.add(m);M[n]=m;return m;}
add("femur","bone","femur");add("tibia","bone","tibia");add("patella","bone","patella");add("cartF","cart","femur");add("cartT","cart","tibia");add("meniscus","men","tibia");add("cruciate","lig","cru");add("ligament","lig","soft");add("muscle","mus","soft");add("skin","skin","soft",{side:THREE.DoubleSide});
var cave=new THREE.Mesh(new THREE.SphereGeometry(1,72,48),mat("cave","cave",{side:THREE.BackSide,env:.16}));cave.scale.set(6.4,5.4,6.6);cave.position.set(0,.2,0);cave.frustumCulled=false;cave.visible=false;
geo.cave=new THREE.SphereGeometry(1,72,48);geo.cave.scale(6.4,5.4,6.6);cave.geometry=geo.cave;cave.scale.set(1,1,1);G.add(cave);
var XR=[["femur","femur"],["tibia","tibia"],["patella","patella"],["skin","soft"]].map(function(x){var m=new THREE.Mesh(geo[x[0]],xmat(x[1]));m.frustumCulled=false;m.renderOrder=5;m.visible=false;G.add(m);return m;});
/* shots: cam, look, fov, yaw, bend, hole, skin cut, muscle cut, ligament cut, patella cut, open, xray, heat, swell, lamp, background, screen shift */
function shot(o){return Object.assign({c:[0,2,46],l:[0,1.5,0],f:35,yaw:0,bend:0,hole:0,sk:0,mu:0,li:0,pa:0,open:0,x:0,heat:0,sw:0,lamp:0,cave:0,bg:[12,59,58],sx:0},o);}
var SHOTS=[
 shot({c:[-6,3,43],yaw:-.25,bend:.10,sx:.2}),
 shot({c:[4,8,30],l:[0,6,0],hole:9.5,yaw:.35,bend:.05,sw:.35,sx:-.2,bg:[14,50,50]}),
 shot({c:[15,3.5,21],l:[0,.6,.3],hole:24,sk:1,mu:1,yaw:.1,bend:.62,sx:.17,bg:[16,52,56]}),
 shot({c:[1.5,.35,6.3],l:[-.1,-.1,-2.2],f:66,hole:24,sk:1,mu:1,li:1,pa:1,open:.95,yaw:0,lamp:1.25,cave:1,bg:[38,8,8],sx:.2}),
 shot({c:[-10,2.5,34],l:[0,.8,0],f:35,hole:24,sk:1,mu:1,li:1,x:1,yaw:.5,bend:.12,heat:.25,sx:-.2,bg:[3,12,20]}),
 shot({c:[0,1.5,40],l:[0,.5,0],hole:24,sk:1,mu:1,yaw:.75,bend:.32,sx:.24,heat:.15})
];
var TAGS=[[1,"Thigh muscle (quadriceps)",[1.2,12,5]],[1,"Calf muscle",[3.6,-9,0]],[2,"Thigh bone (femur)",[1.2,9,1.2]],[2,"Kneecap",[1.3,3.6,4.6],.58],[2,"Shin bone (tibia)",[1.1,-8,1.2],1],[3,"Cartilage",[-1.5,.3,2.3]],[3,"Meniscus",[2.2,-.5,1.5],1],[3,"Cruciate ligament",[.25,-.1,-.3],.6]];
var tb=document.getElementById("tags");function tags(){tb.innerHTML=TAGS.map(function(t){return "<span><i>"+T(t[1])+"</i></span>";}).join("");}tags();document.addEventListener("langchange",function(){tags();ask();});
function sm(v){v=Math.max(0,Math.min(1,v));return v*v*v*(v*(v*6-15)+10);}
function mix(a,b,k){var o={};for(var q in a)o[q]=Array.isArray(a[q])?a[q].map(function(v,i){return v+(b[q][i]-v)*k;}):a[q]+(b[q]-a[q])*k;return o;}
var W,H,secs=[].slice.call(document.querySelectorAll("#page-home .shot")),cur=null,drag=0,vel=0,down=null,idx=0;
function size(){W=innerWidth;H=innerHeight;R.setPixelRatio(ratio);R.setSize(W,H,false);C.aspect=W/H;}
function goal(){
  var pg=document.body.dataset.page;
  if(pg==="home"){secs.forEach(function(e,j){var u=scrollY/secs[0].offsetHeight-j,o=Math.max(0,Math.min(1,u<0?(u+.26)/.16:(j===4?2:(.44-u)/.12))),q=e.firstElementChild;q.style.opacity=o;q.style.visibility=o<=0?"hidden":"";});var y=scrollY,s=0,L=secs[0].offsetHeight;s=y/L;var i=Math.min(4,Math.floor(s)),k=sm((s-i-.30)/.62);idx=s>=5?5:s-i>.72?i+1:s-i<.42?i:-1;return mix(SHOTS[i],SHOTS[i+1],s>=5?1:k);}
  idx=-1;var h=document.documentElement.scrollHeight-H,r=h>0?scrollY/h:0,m=window.__model,g=shot({hole:24,sk:1,mu:pg==="plan"||pg==="week"?0:1,c:[0,1.5,42],l:[0,.5,0],yaw:.7+Math.sin(r*6.28)*.6,bend:.15+.75*Math.sin(r*3.14),sx:W<1180?0:.345,sw:pg==="plan"?.35:0});
  if(pg==="predict"){g.heat=m?.15+m.pred/20*2.2:.1;g.x=.0;}return g;
}
function apply(s,t){
  U.uBend.value=s.bend;U.uOpen.value=s.open;U.uHole.value=s.hole;U.uX.value=s.x;U.uHeat.value=s.heat;U.uSwell.value=s.sw*(calm?.5:.5+.5*Math.sin(t*1.9));U.uT.value=calm?0:t;
  M.skin.visible=s.sk<.99;M.skin.material.userData.u.uCut.value=s.sk;M.muscle.visible=s.mu<.99;M.muscle.material.userData.u.uCut.value=s.mu;M.ligament.visible=s.li<.99;M.ligament.material.userData.u.uCut.value=s.li;M.patella.visible=s.pa<.99;M.patella.material.userData.u.uCut.value=s.pa;
  var solid=s.x<.985;["femur","tibia","cartF","cartT","meniscus","cruciate"].forEach(function(n){M[n].visible=solid;});if(!solid)M.patella.visible=false;
  XR.forEach(function(m){m.visible=s.x>.01;});XR[2].visible=s.x>.01&&s.pa<.5;
  cave.visible=s.cave>.35;cave.material.userData.u.uCut.value=1-sm((s.cave-.35)/.6);
  key.intensity=1.25*(1-.93*s.cave);rim.intensity=1.3*(1-.6*s.cave);lamp.intensity=s.lamp;
  var bg="rgb("+s.bg.map(Math.round).join(",")+")";cv.style.backgroundColor=bg;U.uBg.value.setRGB(s.bg[0]/255,s.bg[1]/255,s.bg[2]/255);
  G.rotation.y=s.yaw+drag*(1-.75*s.cave)+(calm?0:Math.sin(t*.45)*.06*(1-s.cave*.7));
  var nar=W<H,z=nar?1+.55*(1-s.cave):1;C.position.set(s.c[0]*z,s.c[1],s.c[2]*z);C.lookAt(s.l[0],s.l[1],s.l[2]);lamp.position.set(s.c[0]+1.6,s.c[1]+1.2,s.c[2]-1.2);
  C.fov=nar&&s.cave>.5?82:s.f;C.setViewOffset(W,H,nar?0:-s.sx*W,nar?H*.12:0,W,H);C.updateProjectionMatrix();
  cv.style.opacity=document.body.dataset.page!=="home"?(W<1180?.22:1):(W<760&&scrollY>secs[0].offsetHeight*4.55?.3:1);
}
var v3=new THREE.Vector3();
function place(){[].forEach.call(tb.children,function(e,i){var t=TAGS[i],on=t[0]===idx;e.classList.toggle("on",on);if(!on)return;var p=t[2],a=U.uBend.value*(t[3]||0),y=p[1]-1.9,z=p[2]+.9;v3.set(p[0],1.9+y*Math.cos(a)-z*Math.sin(a)-U.uOpen.value*(t[3]||0),-.9+z*Math.cos(a)+y*Math.sin(a)).applyMatrix4(G.matrixWorld).project(C);e.style.transform="translate("+Math.max(8,Math.min(W-e.offsetWidth-8,(v3.x*.5+.5)*W)).toFixed(1)+"px,"+((-v3.y*.5+.5)*H-15).toFixed(1)+"px)";});}
var last=0,slow=0,n0=0,vis=true;
function frame(now){
  var g=goal(),dt=now-last;last=now;cur=!cur||calm?g:mix(cur,g,1-Math.pow(.0022,Math.min(.05,dt/1000)));
  if(!down){drag+=vel;vel*=.94;drag*=.985;}
  apply(cur,now/1000);R.render(S,C);place();
  /* light mode: if frames are slow, draw fewer pixels */
  if(++n0>20&&dt<400){slow=slow*.93+dt*.07;if(slow>30&&ratio>.6){ratio=Math.max(.6,ratio*.8);slow=18;n0=0;size();}}
  if(!calm&&!document.hidden)requestAnimationFrame(frame);else vis=false;
}
function ask(){if(calm)requestAnimationFrame(frame);}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&!vis&&!calm){vis=true;last=performance.now();requestAnimationFrame(frame);}});
addEventListener("resize",function(){size();ask();});addEventListener("scroll",ask,{passive:true});document.addEventListener("pagechange",ask);document.addEventListener("predicted",ask);
addEventListener("pointerdown",function(e){if(!e.target.closest("a,button,input,select,label,p,li,h1,h2,h3,td,.box,.out")){down=e.clientX;vel=0;document.body.style.userSelect="none";}});
addEventListener("pointermove",function(e){if(down!==null){vel=(e.clientX-down)*.006;drag+=vel;down=e.clientX;ask();}});["pointerup","pointercancel"].forEach(function(n){addEventListener(n,function(){down=null;document.body.style.userSelect="";});});
window.__knee={get ratio(){return ratio;},get ms(){return slow;}};
size();requestAnimationFrame(frame);
})();
