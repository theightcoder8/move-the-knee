/* The three evaluation charts, drawn from the numbers in evaluation.json so they follow the theme and the language. */
(function(){
var ERR=[["Guess the average for everyone",2.79],["Pain today only",2.01],["All six inputs, linear regression (used here)",1.98],["All six inputs, random forest",1.98]];
var CAL=[[.58,.61],[.87,.57],[1.16,1.14],[1.55,1.61],[2.02,2.06],[2.6,2.51],[3.31,3.49],[4.19,4.57],[5.43,5.47],[7.87,7.59]];
var GR=[["Sex",[["Men",1.86],["Women",2.07]]],["Age",[["45-59",2.03],["60-69",2.04],["70-79",1.83]]],["Pain today",[["0-4",1.5],["5-9",2.82],["10-20",3.37]]],["BMI",[["under 25",1.56],["25-30",1.96],["over 30",2.18]]]];
function n(v,d){v=v.toFixed(d===undefined?2:d);return LANG()==="fr"?v.replace(".",","):v;}
function bar(l,v,max,c,ref){return '<div class="cb '+(c||"")+'"><span>'+l+'</span><div class="ct"><i style="width:'+(v/max*100)+'%"></i>'+(ref?'<u style="left:'+(ref/max*100)+'%"></u>':'')+'</div><b>'+n(v)+'</b></div>';}
function draw(){
  var a=document.getElementById("ch1");if(!a)return;
  a.innerHTML=ERR.map(function(r,i){return bar(T(r[0]),r[1],3.6,i===2?"hot":"");}).join("");
  var X=function(v){return 40+v/9*250;},Y=function(v){return 250-v/9*230;},s='<path class="ax" d="M40 20V250H290"/>';
  [0,3,6,9].forEach(function(t){s+='<text x="'+X(t)+'" y="267" text-anchor="middle">'+t+'</text><text x="32" y="'+(Y(t)+4)+'" text-anchor="end">'+t+'</text>';});
  s+='<path class="id" d="M'+X(0)+' '+Y(0)+'L'+X(9)+' '+Y(9)+'"/>'+CAL.map(function(p){return '<circle class="pt" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="5.5"/>';}).join("")
   +'<text x="165" y="287" text-anchor="middle">'+T("Average estimate")+'</text><text transform="translate(12 135) rotate(-90)" text-anchor="middle">'+T("Average real pain")+'</text>';
  document.getElementById("ch2").innerHTML='<svg viewBox="0 0 300 294">'+s+'</svg>';
  document.getElementById("ch3").innerHTML=GR.map(function(g){return '<h4>'+T(g[0])+'</h4>'+g[1].map(function(r){return bar(T(r[0]),r[1],3.8,r[1]>2.5?"hot":"",1.98);}).join("");}).join("");
}
draw();document.addEventListener("langchange",draw);
})();
