(function(){
var $=function(i){return document.getElementById(i);};

/* plan */
var STAGES=[
 {name:"Start",sub:"Weeks 1 to 2: learn the movements",
  ex:[["Sit to stand from a chair","2 sets of 8, use hands if needed","Thigh and hip strength for daily life","sit"],
      ["Straight leg raise, lying","2 sets of 10 each leg","Front thigh muscle without bending the knee","slr"],
      ["Heel raises holding a table","2 sets of 10","Calf strength and balance","heel"],
      ["Knee bend and straighten, sitting","2 sets of 15","Keeps the joint moving","kneebend"],
      ["Walking at a comfortable pace","10 to 15 min, most days","Starts your weekly activity","walk"]]},
 {name:"Build",sub:"Weeks 3 to 6: more load",
  ex:[["Sit to stand without hands","3 sets of 10, lower chair over time","Stronger thighs, easier stairs","sitno"],
      ["Step-ups on a low step","3 sets of 8 each leg","Stairs and balance","step"],
      ["Mini squats with support","3 sets of 10","Strength through a bigger range","squat"],
      ["Balance on one leg","3 x 20 to 30 s each leg","Knee control","balance"],
      ["Brisk walking or cycling","20 to 30 min, 4 to 5 days","Toward 150 min a week","brisk"]]},
 {name:"Keep going",sub:"Week 7 onward: make it a habit",
  ex:[["Squats or leg press with added weight","3 sets of 8 to 12","Keeps strength rising","weight"],
      ["Higher step-ups or lunges","3 sets of 8 each leg","Stairs and slopes","stephigh"],
      ["Balance on an unstable surface","3 x 30 s each leg","Knee control","cushion"],
      ["Brisk walking, cycling or swimming","150 min a week or more","WHO activity target","brisk"],
      ["Group class or club activity","Once a week or more","Helps you keep going","group"]]}
];
function stageOf(a){if(a.weeks<3||a.pain>=7||a.chair==="hard")return 0;if(a.weeks<6||a.walk==="no"||a.stairs==="hard")return 1;return 2;}
function read(){return {pain:+$("pain").value,chair:$("chair").value,stairs:$("stairs").value,walk:$("walk").value,mins:Math.max(0,+$("mins").value||0),weeks:+$("weeks").value};}
function plan(){
  var a=read(),out=$("planOut");
  var flags=[].slice.call(document.querySelectorAll(".fl:checked")).map(function(x){return x.value;});
  if(flags.length){LAST=function(){out.innerHTML='<div class="warnbox"><b>'+T("Please do not start this programme yet. See a doctor first.")+'</b><br>'+T("You reported: {0}. These can be signs of an infection, a blood clot or another problem that exercise will not fix.",flags.map(function(f){return T(f);}).join("; "))+'</div>';};LAST();window.__plan={stop:true};return;}
  var s=stageOf(a);window.__plan={stop:false,stage:s+1};renderPlan(a,s,s);
}
function renderPlan(a,s,v){
  var out=$("planOut"),S=STAGES[v];LAST=function(){renderPlan(a,s,v);};
  var h='<p class="small" style="margin:0 0 6px">'+T("Click a level to see its exercises.")+'</p><div class="stages">'+STAGES.map(function(x,i){return '<button type="button" class="stg'+(i===v?' view':'')+'" data-i="'+i+'">'+(i===s?'<em>'+T("Your level")+'</em>':'')+'<b>'+(i+1)+'. '+T(x.name)+'</b><span>'+T(x.sub)+'</span></button>';}).join("")+'</div>';
  h+=v===s?'<p style="font-size:19px;margin:0 0 6px">'+T("Your answers match level <b>{0}: {1}</b>.",s+1,T(STAGES[s].name))+'</p>':'<p style="font-size:19px;margin:0 0 6px">'+T("You are looking at level <b>{0}: {1}</b>. Your answers match level {2}.",v+1,T(S.name),s+1)+'</p>';
  var why=[];
  if(s===0){if(a.weeks<3)why.push(T("you have done fewer than 3 weeks of regular exercise"));if(a.pain>=7)why.push(T("walking pain is 7 out of 10 or more"));if(a.chair==="hard")why.push(T("getting up from a chair is very hard"));}
  if(s===1){if(a.weeks<6)why.push(T("you have done fewer than 6 weeks of regular exercise"));if(a.walk==="no")why.push(T("30 minutes of walking is not yet possible"));if(a.stairs==="hard")why.push(T("stairs are very hard"));}
  if(why.length&&v===s)h+='<p class="small">'+T("Why: {0}.",why.join(", "))+'</p>';
  h+='<ul class="moves">'+S.ex.map(function(e){return '<li><div class="mv" data-move="'+e[3]+'" aria-hidden="true"></div><h3>'+T(e[0])+'</h3><p class="much">'+T(e[1])+'</p><p class="small">'+T(e[2])+'</p></li>';}).join("")+'</ul>';
  h+='<p class="small">'+T("Strength exercises 2 to 3 times a week, with a rest day in between. These are general examples: show them to your physiotherapist before you start.")+'</p>';
  h+='<p><button type="button" class="btn printbtn" id="printPlan">'+T("Print my plan")+'</button></p>';
  var pct=Math.min(100,a.mins/300*100);
  h+='<h3>'+T("Your weekly activity")+'</h3><div class="bar"><i style="width:'+pct+'%"></i><u style="left:50%"></u></div><div class="small">'+T("{0} minutes a week. The red line is 150 minutes, the WHO target for adults.",a.mins)+'</div>';
  if(a.mins<150)h+='<p>'+T("Build up slowly: add about {0} minutes per active day over the coming weeks, not all at once.",Math.min(30,Math.ceil((150-a.mins)/5/5)*5))+' <a href="#week">'+T("Plan your week")+'</a>.</p>';
  out.innerHTML=h;if(window.MOVES)MOVES.mount(out);
  out.querySelectorAll(".stg").forEach(function(b){b.onclick=function(){renderPlan(a,s,+b.dataset.i);};});
  $("printPlan").onclick=function(){
    $("printHead").innerHTML='<h1>'+T("My knee exercise plan")+'</h1><p>'+T("Level {0}: {1} ({2}). Printed {3} from Move the Knee. General example for education only: discuss it with your physiotherapist.",v+1,T(S.name),T(S.sub),new Date().toLocaleDateString(LANG()==="fr"?"fr-FR":"en-GB"))+'</p>';
    document.body.classList.add("printing");window.print();
  };
}
$("pain").oninput=function(){$("painV").textContent=this.value;};
$("go").onclick=function(){plan();$("planH").scrollIntoView();};

window.addEventListener("afterprint",function(){document.body.classList.remove("printing");});

/* week */
var DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],LAST=null,ROWS=["Morning","Evening"],CYC=["","str","walk","rest"],LBL={"":"",str:"Strength",walk:"Walk 30",rest:"Rest"};
var WK={"0-0":"str","1-1":"walk","0-3":"str","1-5":"walk"};
function drawWeek(){
  var h='<div></div>'+DAYS.map(function(d){return '<div><b>'+T(d)+'</b></div>';}).join("");
  ROWS.forEach(function(r,ri){h+='<div style="text-align:left">'+T(r)+'</div>';DAYS.forEach(function(d,di){var k=ri+"-"+di,v=WK[k]||"";h+='<button type="button" class="cell '+v+'" data-k="'+k+'" aria-label="'+T(d)+', '+T(r)+': '+(LBL[v]?T(LBL[v]):T("empty"))+'">'+(LBL[v]?T(LBL[v]):'')+'</button>';});});
  $("weekGrid").innerHTML=h;
  var str=0,walk=0,strDays=[];Object.keys(WK).forEach(function(k){if(WK[k]==="str"){str++;strDays.push(+k.split("-")[1]);}if(WK[k]==="walk")walk++;});
  var mins=walk*30+str*20;strDays.sort();var back=false;for(var i=1;i<strDays.length;i++)if(strDays[i]-strDays[i-1]<=1)back=true;
  var msg=[T("<b>{0} minutes</b> planned. Target: 150.",mins)];
  msg.push(str<2?T("Add strength: aim for 2 to 3 sessions."):(str>3?T("More than 3 strength sessions: the knee may need more recovery."):T("Strength: {0} sessions. Good.",str)));
  if(back)msg.push(T("Two strength sessions on the same or next day: leave a day between them."));
  $("weekSum").innerHTML='<div class="bar"><i style="width:'+Math.min(100,mins/300*100)+'%"></i><u style="left:50%"></u></div>'+msg.map(function(m){return '<div>'+m+'</div>';}).join("");
  window.__week={mins:mins,str:str,back:back};
}
$("weekGrid").onclick=function(e){var c=e.target.closest(".cell");if(!c)return;var k=c.dataset.k,v=WK[k]||"";WK[k]=CYC[(CYC.indexOf(v)+1)%CYC.length];drawWeek();$("weekGrid").querySelector('[data-k="'+k+'"]').focus();};
drawWeek();

/* prediction model: linear regression trained on OAI data (train_model.py, model.json) */
/* Fallback copy of model.json, used only if the file cannot be loaded (for example when the page is opened from disk). */
var M={b0:0.4918,w:{age:-0.0138,female:0.1823,bmi:0.0355,pain:0.3648,fun:0.0718,act:0.0004},
 mean:{age:62.47,female:0.58,bmi:29.45,pain:3.59,fun:11.14,act:156.95},lo:-2.7,hi:3.53,src:"built-in copy",n:0};
var KEYS={age:"age",female:"female",bmi:"bmi",pain:"pain_now",fun:"function_now",act:"activity_PASE"};
function useModel(j){
  var w={},mean={};
  for(var k in KEYS){if(typeof j.coefficients[KEYS[k]]!=="number"||typeof j.means[KEYS[k]]!=="number")throw new Error("model.json is missing "+KEYS[k]);w[k]=j.coefficients[KEYS[k]];mean[k]=j.means[KEYS[k]];}
  M={b0:j.intercept,w:w,mean:mean,lo:j.error_range_80pct.low,hi:j.error_range_80pct.high,src:"model.json",n:j.trained_on};
}
if(window.fetch){fetch("model.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(useModel).catch(function(){});}
function scaleSvg(today,pr,lo,hi){
  var W=320,L=14,R=306,X=function(v){return L+(R-L)*v/20;},s='';
  s+='<line x1="'+L+'" y1="34" x2="'+R+'" y2="34" style="stroke:var(--line)" stroke-width="2"/>';
  for(var t=0;t<=20;t+=5)s+='<line x1="'+X(t)+'" y1="30" x2="'+X(t)+'" y2="38" style="stroke:var(--mut)"/><text x="'+X(t)+'" y="52" font-size="10" text-anchor="middle" style="fill:var(--mut)">'+t+'</text>';
  s+='<rect x="'+X(lo)+'" y="27" width="'+Math.max(2,X(hi)-X(lo))+'" height="14" rx="7" style="fill:var(--acc)" opacity=".18"/>';
  s+='<path d="M'+X(today)+' 22 l-5 -8 h10 z" style="fill:var(--warn)"/><text x="'+X(today)+'" y="10" font-size="10" text-anchor="middle" style="fill:var(--warn)">'+T("today")+'</text>';
  s+='<circle cx="'+X(pr)+'" cy="34" r="6" style="fill:var(--acc)"/><text x="'+X(pr)+'" y="66" font-size="10" text-anchor="middle" style="fill:var(--acc)">'+T("in 2 years")+'</text>';
  return '<div class="scale"><svg viewBox="0 0 '+W+' 72" role="img" aria-label="'+T("Pain scale from 0 to 20 showing today and the estimate in two years")+'">'+s+'</svg></div>';
}
$("mGo").onclick=function(){
  var g=function(i,d,a,b){var v=+$(i).value;if(isNaN(v)||$(i).value==="")v=d;return Math.max(a,Math.min(b,v));};
  var x={age:g("mAge",62,45,79),female:$("mSex").value==="Female"?1:0,bmi:g("mBmi",29,17,48),pain:g("mPain",4,0,20),fun:g("mFun",11,0,68),act:g("mAct",157,0,530)};
  var raw=M.b0,k;for(k in M.w)raw+=M.w[k]*x[k];
  var pr=Math.max(0,Math.min(20,raw)),lo=Math.max(0,raw+M.lo),hi=Math.min(20,raw+M.hi);
  var avg=M.b0;for(k in M.w)avg+=M.w[k]*M.mean[k];
  var nm={age:T("Age"),female:T("Sex"),bmi:T("BMI"),pain:T("Pain today"),fun:T("Function today"),act:T("Activity (PASE)")};
  var fac=Object.keys(M.w).map(function(k){return [nm[k],M.w[k]*(x[k]-M.mean[k])];}).sort(function(a,b){return Math.abs(b[1])-Math.abs(a[1]);});
  var mx=Math.max(0.3,Math.abs(fac[0][1]));
  var d=pr-x.pain,trend=Math.abs(d)<1?T("about the same as today"):(d<0?T("lower than today"):T("higher than today"));
  var nf=function(v){return LANG()==="fr"?v.toFixed(1).replace(".",","):v.toFixed(1);};
  $("mOut").innerHTML='<div class="small">'+T("Estimated WOMAC knee pain in 2 years")+'</div><div class="big">'+nf(pr)+'<span style="font-size:18px;color:var(--mut)"> / 20</span></div>'
   +'<p style="margin:4px 0 10px">'+T("Today you entered {0}. The estimate is {1}.",x.pain,trend)+'</p>'
   +scaleSvg(x.pain,pr,lo,hi)
   +'<div class="box" style="margin:0 0 12px;padding:12px 14px">'+T("In testing, 8 in 10 people with an estimate like this had a real score between <b>{0}</b> and <b>{1}</b>.",nf(lo),nf(hi))+'</div>'
   +'<div class="small" style="margin-bottom:4px">'+T("What moved your estimate, compared with an average person in the data ({0}). Right means higher pain, left means lower.",nf(avg))+'</div>'
   +fac.map(function(f){var w=Math.max(2,60*Math.abs(f[1])/mx);return '<div class="fbar"><span style="width:118px">'+f[0]+'</span><div style="width:60px;display:flex;justify-content:flex-end">'+(f[1]<0?'<div style="width:'+w+'px;height:10px;border-radius:5px;background:var(--acc)"></div>':'')+'</div><div style="width:1px;height:14px;background:var(--mut)"></div><div style="width:60px">'+(f[1]>0?'<div style="width:'+w+'px;height:10px;border-radius:5px;background:var(--warn)"></div>':'')+'</div><span style="width:44px;text-align:right">'+(f[1]>0?'+':'')+(LANG()==="fr"?f[1].toFixed(2).replace(".",","):f[1].toFixed(2))+'</span></div>';}).join("");
  $("mOut").innerHTML+='<p class="small" style="margin:10px 0 0">'+(M.n?T("Model loaded from: model.json (trained on {0} people).",M.n):T("Model loaded from: built-in copy."))+'</p>';
  window.__model={pred:pr,lo:lo,hi:hi,src:M.src,pain:x.pain};PREDICTED=true;document.dispatchEvent(new Event("predicted"));
};
var PREDICTED=false;

/* pages */
var ORDER=["home","learn","plan","week","predict","about"];
var NAMES={home:"Home",learn:"Learn",plan:"Your plan",week:"Your week",predict:"Predict",about:"About"};
function pageNav(){ORDER.forEach(function(k,i){var pg=$("page-"+k),dv=pg.querySelector(".pagenav");if(!dv){dv=document.createElement("div");dv.className="pagenav";pg.appendChild(dv);}
 dv.innerHTML=(i>0?'<a href="#'+ORDER[i-1]+'">&#8592; '+T(NAMES[ORDER[i-1]])+'</a>':'<span></span>')+(i<ORDER.length-1?'<a href="#'+ORDER[i+1]+'">'+T(NAMES[ORDER[i+1]])+' &#8594;</a>':'<span></span>');});}
pageNav();
function show(){
  var h=(location.hash||"#home").slice(1),k=h;
  if(ORDER.indexOf(k)<0){var el=$(h),p=el&&el.closest(".page");k=p?p.id.replace("page-",""):"home";}
  ORDER.forEach(function(x){$("page-"+x).classList.toggle("on",x===k);});
  document.querySelectorAll("nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+k);});
  if(k!==h&&$(h))$(h).scrollIntoView();else window.scrollTo({top:0,behavior:'instant'});
  document.body.dataset.page=k;document.dispatchEvent(new CustomEvent("pagechange",{detail:k}));
  document.title=(k==="home"?"":T(NAMES[k])+" | ")+"Move the Knee";
}
window.addEventListener("hashchange",show);show();

/* language switch: re-draw everything that the code writes */
document.addEventListener("langchange",function(){
  pageNav();drawWeek();if(LAST)LAST();if(PREDICTED)$("mGo").click();
  document.title=document.title.split(" | ").length>1?T(NAMES[(location.hash||"#home").slice(1)]||"Home")+" | Move the Knee":"Move the Knee";
});
})();
