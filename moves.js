/* Animated exercise figures. Each move returns hip, near/far ankle and torso for a time t (0..1); knees are solved from those. */
(function(){
var F=92,TH=22,SH=22,TO=26,calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function ease(t){return .5-.5*Math.cos(2*Math.PI*t);}
function mix(a,b,k){return a+(b-a)*k;}
function ik(h,a,s){var dx=a[0]-h[0],dy=a[1]-h[1],d=Math.min(Math.hypot(dx,dy),TH+SH-.05),b=Math.atan2(dy,dx),c=Math.acos(Math.max(-1,Math.min(1,(TH*TH+d*d-SH*SH)/(2*TH*d))));
  var k=b-c*(s||1);return [h[0]+TH*Math.cos(k),h[1]+TH*Math.sin(k)];}
function chair(x){return '<path class="prop" d="M'+(x-9)+' 40V'+F+'M'+(x-9)+' 71H'+(x+9)+'V'+F+'"/>';}
var table='<path class="prop" d="M74 56H100M96 56V'+F+'"/>';
function step(h){return '<path class="prop fillp" d="M62 '+F+'V'+(F-h)+'H102V'+F+'z"/>';}
function sit(hands){return function(t){var k=ease(t),lean=Math.sin(Math.PI*k)*34;return {hip:[mix(38,53,k),mix(67,46,k)],n:[57,89],f:[54,89],lean:mix(4,0,k)+lean,hand:hands?[mix(47,58,k),mix(66,60,k)]:[mix(58,58,k),mix(50,60,k)-Math.sin(Math.PI*k)*6],bg:chair(38)};};}
function walk(sp,x){return function(t){var a=2*Math.PI*t*sp,f=function(p){return [52+x*Math.cos(p),89-Math.max(0,Math.sin(p+Math.PI))*9];};
  return {hip:[52,47+Math.abs(Math.sin(a))*-1+1],n:f(a),f:f(a+Math.PI),lean:x>12?8:3,hand:[52+Math.cos(a+Math.PI)*x*.9+3,60-(x>12?6:0)],hand2:[52+Math.cos(a)*x*.9+3,60-(x>12?6:0)],bg:'<path class="prop dash" style="stroke-dashoffset:'+(t*sp*4*x)+'" d="M6 '+F+'H114"/>',nofloor:1};};}
function stepper(h){return function(t){var k=ease(t);return {hip:[mix(50,71,k),mix(48,46-h,k)],n:[72,89-h],f:[mix(46,68,k),mix(89,89-h,k)-Math.sin(Math.PI*k)*5],lean:mix(12,0,k)+6*Math.sin(Math.PI*k),hand:[mix(58,76,k),mix(60,60-h,k)],bg:step(h)};};}
function squat(depth,w){return function(t){var k=ease(t)*depth,h=[mix(56,40,k),mix(46,68,k)];return {hip:h,n:[57,89],f:[53,89],lean:42*k,hand:w?[mix(60,58,k),mix(58,66,k)]:[78,55],bg:w?'':table,wt:w};};}
function balance(c){return function(t){var s=Math.sin(2*Math.PI*t)*1.2,k=Math.min(1,ease(t)*1.8);return {hip:[54+s,(c?41:46)+0],n:[54,c?84:89],f:[mix(56,60,k),mix(c?84:89,70,k)],lean:s*1.5,hand:[74+s,48],hand2:[34+s,48],bg:c?'<rect class="prop fillp" x="40" y="87" width="32" height="6" rx="3"/>':''};};}
var MV={sit:sit(true),sitno:sit(false),walk:walk(1,11),brisk:walk(2,15),step:stepper(9),stephigh:stepper(17),squat:squat(.55),weight:squat(.9,true),balance:balance(false),cushion:balance(true),
 heel:function(t){var k=ease(t)*6;return {hip:[56,46-k],n:[56,89-k],f:[53,89-k],lean:0,hand:[78,55],bg:table,heel:k};},
 kneebend:function(t){var k=ease(t)*1.35,kn=[62,66];return {hip:[40,67],kn:kn,n:[62+SH*Math.sin(k),66+SH*Math.cos(k)],f:[60,89],lean:0,hand:[48,66],bg:chair(40)};},
 slr:function(t){var k=ease(t)*.72;return {hip:[52,86],kn:[52+TH*Math.cos(k),86-TH*Math.sin(k)],n:[52+(TH+SH)*Math.cos(k),86-(TH+SH)*Math.sin(k)],f:[82,88],kf:[66,70],lean:-90,hand:[50,89],bg:'',lie:1};}
};
function P(a){return a[0].toFixed(1)+" "+a[1].toFixed(1);}
function fig(o){
  var r=o.lean*Math.PI/180,u=[Math.sin(r),-Math.cos(r)],s=[o.hip[0]+u[0]*(TO-3),o.hip[1]+u[1]*(TO-3)],hd=[o.hip[0]+u[0]*(TO+8),o.hip[1]+u[1]*(TO+8)];
  var kn=o.kn||ik(o.hip,o.n),kf=o.kf||ik(o.hip,o.f);
  function arm(h){var m=[(s[0]+h[0])/2,(s[1]+h[1])/2],d=Math.hypot(h[0]-s[0],h[1]-s[1]),b=Math.sqrt(Math.max(0,13*13-d*d/4)),nx=-(h[1]-s[1])/(d||1),ny=(h[0]-s[0])/(d||1);return "M"+P(s)+"L"+P([m[0]+nx*b*.8,m[1]+ny*b*.8])+"L"+P(h);}
  function foot(a,k){var hl=o.heel||0;if(o.lie)return a===o.n?"M"+P(a)+"l"+(-(a[1]-86)*-.12).toFixed(1)+" -7":"M"+P(a)+"l7 1";return "M"+P(a)+"L"+P([a[0]+8,a[1]+2+hl]);}
  return o.bg+(o.nofloor?'':'<path class="prop" d="M6 '+F+'H114"/>')
   +'<g class="far"><path d="M'+P(o.hip)+'L'+P(kf)+'L'+P(o.f)+'"/><path d="'+foot(o.f)+'"/>'+(o.hand2?'<path class="arm" d="'+arm(o.hand2)+'"/>':'')+'</g>'
   +'<path class="torso" d="M'+P(o.hip)+'L'+P(s)+'"/><circle class="head" cx="'+hd[0].toFixed(1)+'" cy="'+hd[1].toFixed(1)+'" r="6.5"/>'
   +'<g class="near"><path d="M'+P(o.hip)+'L'+P(kn)+'L'+P(o.n)+'"/><path d="'+foot(o.n)+'"/></g><path class="arm" d="'+arm(o.hand)+'"/>'
   +(o.wt?'<path class="wt" d="M'+P([o.hand[0]-6,o.hand[1]])+'h12"/>':'')+'<circle class="knee" cx="'+kn[0].toFixed(1)+'" cy="'+kn[1].toFixed(1)+'" r="3.6"/>';
}
function draw(el,t){var m=el.dataset.move,g=el.firstChild;
  if(m==="group"){var a=fig(MV.squat(t)),w=MV.weight;var f=function(d){return fig((function(o){o.bg="";o.wt=0;o.hand=[o.hip[0]+22,o.hip[1]-16];o.nofloor=1;return o;})(w(t+d)));};
    g.innerHTML='<path class="prop" d="M6 92H114"/><g transform="translate(-26 23) scale(.75)">'+f(0)+'</g><g transform="translate(8 23) scale(.75)">'+f(.06)+'</g><g transform="translate(42 23) scale(.75)">'+f(.12)+'</g>';return;}
  g.innerHTML=fig(MV[m](t));}
var live=[];
function frame(now){live=live.filter(function(e){return e.isConnected;});
  live.forEach(function(e){if(e.offsetParent)draw(e,(now/3600)%1);});if(live.length)requestAnimationFrame(frame);}
window.MOVES={fig:fig,ik:ik,mount:function(root){var was=live.length;root.querySelectorAll("[data-move]").forEach(function(e){e.innerHTML='<svg viewBox="0 0 120 100"></svg>';draw(e,.3);if(!calm)live.push(e);});if(!was&&live.length)requestAnimationFrame(frame);}};
})();
