var LEAF='<svg width="30" height="30" viewBox="0 0 64 64"><path d="M52 8C26 8 10 22 10 42c0 4 1 8 3 11 3-14 12-24 25-30-9 8-15 17-17 30 3 1 6 2 9 2 20 0 22-26 22-47z" fill="#7ed957"/><path d="M13 53C20 38 32 27 46 20" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
var F={Electricity:0.82,Diesel:2.68,Petrol:2.31,"Natural Gas":2.0},U={Electricity:"kWh",Diesel:"L",Petrol:"L","Natural Gas":"m³"};
/* ---- Backend connection (Django REST API) ---- */
var API="http://127.0.0.1:8000/api",SES="ecosphere_session";
function me(){try{return JSON.parse(sessionStorage.getItem(SES))}catch(e){return null}}
function setMe(u){try{u?sessionStorage.setItem(SES,JSON.stringify(u)):sessionStorage.removeItem(SES)}catch(e){}}
function api(path,method,body,pub){
  var h={"Content-Type":"application/json"},u=me();
  if(u&&u.token&&!pub)h.Authorization="Token "+u.token;
  return fetch(API+path,{method:method||"GET",headers:h,body:body?JSON.stringify(body):undefined}).then(function(r){
    if(r.status==204)return{ok:true,status:204,data:null};
    return r.json().catch(function(){return{}}).then(function(d){return{ok:r.ok,status:r.status,data:d}});
  },function(){return{ok:false,status:0,data:{error:"Cannot reach the server. Start the backend with: python manage.py runserver"}}});
}
function errMsg(r){var d=r.data||{};if(d.error)return d.error;if(d.detail)return d.detail;var k=Object.keys(d)[0];return k?k+": "+[].concat(d[k]).join(" "):"Something went wrong."}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function $(i){return document.getElementById(i)}
function modal(t,p){$("mt").textContent=t;$("mp").textContent=p;$("modal").classList.add("show")}
function closeM(){$("modal").classList.remove("show")}
var pages=["home","about","features","technology","dashboard","contact"],editId=null;
function nav(p){var u=me();$("nav").innerHTML='<a class="logo" href="#home">'+LEAF+'Ecosphere</a>'+pages.map(function(x){return'<a class="l'+(p==x?' on':'')+'" href="#'+x+'">'+x[0].toUpperCase()+x.slice(1)+'</a>'}).join("")+(u?'<span class="pill">'+esc(u.name)+' · '+u.role+'</span><button class="btn s o" onclick="logout()">Logout</button>':'<a class="btn s o" href="#login">Login</a><a class="btn s" href="#signup">Sign Up</a>')}
function logout(){api("/logout/","POST").then(function(){setMe(null);location.hash="#home";route()})}
function route(){var p=(location.hash||"#home").slice(1);if(pages.concat(["login","signup"]).indexOf(p)<0)p="home";nav(p);var pg=V[p](),sl=slider(p);$("app").innerHTML=p=="home"?pg.replace('<div class="grid">',sl+'<div class="grid">'):sl+pg;initSlider();window.scrollTo(0,0);if(A[p])A[p]()}
var V={
home:function(){return'<div class="hero">'+LEAF.replace('width="30" height="30"','class="big"')+'<h1>Welcome to <span style="color:var(--gd)">Ecosphere</span></h1><p>Monitor energy use, calculate carbon emissions and track your sustainability goals in one simple, green platform.</p><a class="btn" href="#signup">Sign Up</a> <a class="btn o" href="#login">Login</a></div><div class="grid"><div class="card"><h3>Track</h3><p class="mu">Record electricity, fuel and gas use.</p></div><div class="card"><h3>Calculate</h3><p class="mu">CO₂ is worked out automatically.</p></div><div class="card"><h3>Reduce</h3><p class="mu">See where to cut emissions.</p></div></div>'},
about:function(){return'<h2>About Ecosphere</h2><p>Ecosphere is an Enterprise Energy &amp; Carbon Footprint Management System. It helps organizations monitor how much energy they use, understand the carbon emissions that result, and work toward cleaner operations.</p><p>Admins manage the data, while regular users can safely view results in read-only mode. Our goal is simple: make sustainability easy to measure and easy to improve.</p>'},
features:function(){var f=[["Energy Monitoring","Record electricity, diesel, petrol and gas usage by department."],["Carbon Calculator","Automatic CO₂ calculation using emission factors."],["Department Analytics","Compare emissions across departments with live charts."],["Sustainability Score","A single score showing environmental performance."],["Role-based Access","Admins have full CRUD; users have read-only access."],["Smart Reduction","Spot the biggest emitters and cut them first."]];return'<h2>What we do to reduce carbon</h2><div class="grid">'+f.map(function(x){return'<div class="card"><h3>'+x[0]+'</h3><p class="mu">'+x[1]+'</p></div>'}).join("")+'</div>'},
technology:function(){var t=[["Frontend","React.js, TypeScript, Tailwind CSS"],["Backend","Python, Django, Django REST Framework"],["Database","PostgreSQL / MySQL"],["Security","JWT authentication, role-based access"],["Tools","Git and GitHub"],["This demo","HTML, CSS, JavaScript with browser storage as database"]];return'<h2>Technology stack</h2><div class="grid">'+t.map(function(x){return'<div class="card"><h3>'+x[0]+'</h3><p class="mu">'+x[1]+'</p></div>'}).join("")+'</div>'},
login:function(){return authForm(false)},signup:function(){return authForm(true)},
contact:function(){return'<h2>Contact us</h2><div class="grid"><div class="card"><h3>Vaisale</h3><p>Email: VAISALE@GAMIL.COM<br>Phone: 9876543210<br>Address: Eachnari, Coimbatore</p></div><form class="card" id="cf"><label>Name</label><input id="cn" required><label>Email</label><input id="ce" type="email" required><label>Message</label><textarea id="cm" rows="4" required></textarea><button class="btn">Send message</button></form></div><h2>Terms &amp; Conditions</h2><ol class="mu"><li>Use Ecosphere only for lawful, environmental-tracking purposes.</li><li>Keep your login details private.</li><li>Only admins may add, edit or delete data; users have read-only access.</li><li>We respect your privacy and do not share your data with others.</li><li>Emission values are estimates based on standard factors.</li></ol>'},
dashboard:function(){var u=me();if(!u)return'<div class="form card"><h3>Please login</h3><p class="mu">Login to view the dashboard.</p><a class="btn" href="#login">Login</a></div>';return'<h2>Dashboard</h2><p class="mu">Loading data…</p>'}};
var A={contact:function(){$("cf").onsubmit=function(e){e.preventDefault();var f=e.target;api("/contact/","POST",{name:$("cn").value,email:$("ce").value,message:$("cm").value},true).then(function(r){if(!r.ok){modal("Could not send",errMsg(r));return}modal("Message sent!","Thank you. We will get back to you soon.");f.reset()})}},
login:authInit,signup:authInit,dashboard:dashInit};
function authForm(s){return'<form class="form card" id="af"><h2>'+(s?'Create account':'Login')+'</h2>'+(s?'<label>Name</label><input id="an" required>':'')+'<label>Email</label><input id="ae" type="email" required><label>Password'+(s?' (exactly 6 characters)':'')+'</label><input id="ap" type="password"'+(s?' minlength="6" maxlength="6" title="Exactly 6 characters"':'')+' required><button class="btn">'+(s?'Sign Up':'Login')+'</button><p class="mu" id="aerr"></p><p class="mu">'+(s?'Have an account? <a href="#login">Login</a>':'New here? <a href="#signup">Sign up</a>')+'</p>'+'</form>'}
function authInit(){var s=location.hash=="#signup";$("af").onsubmit=function(e){e.preventDefault();
  var em=$("ae").value.trim().toLowerCase(),pw=$("ap").value;
  if(s&&pw.length!=6){$("aerr").textContent="Password must be exactly 6 characters.";return}
  $("aerr").textContent="Please wait...";
  var p=s?api("/register/","POST",{name:$("an").value.trim(),email:em,password:pw},true):api("/login/","POST",{email:em,password:pw},true);
  p.then(function(r){if(!r.ok){$("aerr").textContent=errMsg(r);return}setMe(r.data);location.hash="#dashboard";route()})}}
function dashInit(){var u=me();if(!u)return;var ad=u.role=="admin";
  var req=[api("/records/"),api("/stats/")].concat(ad?[api("/users/"),api("/messages/")]:[]);
  Promise.all(req).then(function(R){
    if(R.some(function(r){return r.status==401})){setMe(null);location.hash="#login";route();return}
    var bad=R.filter(function(r){return!r.ok})[0];
    if(bad){$("app").innerHTML='<h2>Dashboard</h2><div class="note">'+esc(errMsg(bad))+'</div>';return}
    $("app").innerHTML=dash(u,R[0].data,R[1].data,ad?R[2].data:[],ad?R[3].data:[]);
    bindDash(ad,R[0].data)})}
function dash(u,recs,s,users,msgs){var ad=u.role=="admin",by=s.co2_by_department||{},keys=Object.keys(by),mx=Math.max.apply(null,keys.map(function(k){return by[k]}).concat([1]));
  var h='<h2>Dashboard</h2><div class="note">'+(ad?'Admin access: you can create, read, update and delete records.':'User access: read-only. Values show 0 until the admin adds data.')+'</div><div class="grid"><div class="card"><div class="mu">Records</div><div class="num">'+s.records+'</div></div><div class="card"><div class="mu">Electricity (kWh)</div><div class="num">'+Number(s.electricity_kwh).toFixed(0)+'</div></div><div class="card"><div class="mu">CO₂ emissions (kg)</div><div class="num">'+Number(s.co2_kg).toFixed(1)+'</div></div><div class="card"><div class="mu">Sustainability score</div><div class="num">'+s.score+'</div></div></div>';
  h+='<div class="card"><h3>CO₂ by department</h3>'+(keys.length?keys.map(function(k){return'<div class="bar"><span>'+esc(k)+'</span><i style="width:'+(by[k]/mx*60)+'%"></i><span>'+by[k].toFixed(1)+' kg</span></div>'}).join(""):'<p class="mu">0 kg. No data yet.</p>')+'</div>';
  if(ad)h+='<form class="card" id="rf" style="margin-top:16px"><h3 id="rt">Add energy record</h3><div class="row"><div><label>Department</label><input id="rd" required></div><div><label>Energy type</label><select id="ry">'+Object.keys(F).map(function(k){return'<option>'+k+'</option>'}).join("")+'</select></div><div><label>Quantity</label><input id="rq" type="number" min="0" step="any" required></div><div><label>Date</label><input id="rdt" type="date" required></div></div><button class="btn">Save record</button> <button type="button" class="btn o" id="rs">Load sample data</button> <button type="button" class="btn o" id="rc">Clear form</button></form>';
  h+='<div class="card wrap" style="margin-top:16px"><h3>Energy records</h3><table><tr><th>Date</th><th>Department</th><th>Type</th><th>Quantity</th><th>CO₂ (kg)</th>'+(ad?'<th>Actions</th>':'')+'</tr>'+(recs.length?recs.map(function(x){return'<tr><td>'+esc(x.date)+'</td><td>'+esc(x.department)+'</td><td>'+esc(x.energy_type)+'</td><td>'+x.quantity+' '+U[x.energy_type]+'</td><td>'+Number(x.co2_kg).toFixed(1)+'</td>'+(ad?'<td><button class="btn s" data-e="'+x.id+'">Edit</button> <button class="btn s r" data-d="'+x.id+'">Delete</button></td>':'')+'</tr>'}).join(""):'<tr><td colspan="6" class="mu">No records (0)</td></tr>')+'</table></div>';
  if(ad){h+='<div class="card wrap" style="margin-top:16px"><h3>Admin panel</h3><p class="mu">Registered users: '+users.length+' · Messages: '+msgs.length+'</p><table><tr><th>Name</th><th>Email</th><th>Role</th></tr>'+users.map(function(x){return'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.email)+'</td><td>'+esc(x.role)+'</td></tr>'}).join("")+'</table><h3>Contact messages</h3>'+(msgs.length?msgs.map(function(m){return'<div class="note"><b>'+esc(m.name)+'</b> ('+esc(m.email)+') · '+esc(new Date(m.created_at).toLocaleString())+'<br>'+esc(m.message)+'</div>'}).join(""):'<p class="mu">No messages yet.</p>')+'</div>'}
  return h}
function bindDash(ad,recs){if(!ad)return;
  $("rf").onsubmit=function(e){e.preventDefault();
    var b={department:$("rd").value.trim(),energy_type:$("ry").value,quantity:parseFloat($("rq").value),date:$("rdt").value};
    (editId?api("/records/"+editId+"/","PUT",b):api("/records/","POST",b)).then(function(r){
      if(!r.ok){modal("Could not save",errMsg(r));return}editId=null;dashInit()})};
  $("rc").onclick=function(){editId=null;dashInit()};
  $("rs").onclick=function(){
    var S=[["Operations","Electricity",1200],["IT","Electricity",800],["Logistics","Diesel",300],["Admin Office","Petrol",120],["Canteen","Natural Gas",150]];
    S.reduce(function(p,x,i){return p.then(function(){return api("/records/","POST",{department:x[0],energy_type:x[1],quantity:x[2],date:"2026-10-0"+(i+1)})})},Promise.resolve()).then(dashInit)};
  document.querySelectorAll("[data-d]").forEach(function(b){b.onclick=function(){
    if(confirm("Delete this record?"))api("/records/"+b.dataset.d+"/","DELETE").then(function(r){if(!r.ok){modal("Could not delete",errMsg(r));return}dashInit()})}});
  document.querySelectorAll("[data-e]").forEach(function(b){b.onclick=function(){
    var x=recs.filter(function(r){return r.id==b.dataset.e})[0];editId=x.id;
    $("rt").textContent="Edit record";$("rd").value=x.department;$("ry").value=x.energy_type;$("rq").value=x.quantity;$("rdt").value=x.date;$("rf").scrollIntoView({behavior:"smooth"})}})}
var dot=document.querySelector(".dot"),ring=document.querySelector(".ring"),mx=0,my=0,rx=0,ry=0;
document.addEventListener("mousemove",function(e){mx=e.clientX;my=e.clientY;dot.style.transform="translate("+mx+"px,"+my+"px)";ring.classList.toggle("h",!!e.target.closest("a,button,input,select,textarea"))});
(function loop(){rx+=(mx-rx)*.15;ry+=(my-ry)*.15;ring.style.transform="translate("+rx+"px,"+ry+"px)";requestAnimationFrame(loop)})();
var SL={
home:[["Track your energy","Record electricity, diesel, petrol and gas use in one place."],["Calculate carbon","CO₂ is worked out automatically for every record."],["See the dashboard","Clear numbers and charts show how each department performs."],["Reduce emissions","Find the biggest sources and cut them first."]],
about:[["Who we are","Ecosphere is an energy and carbon footprint management system."],["Our mission","Make sustainability easy to measure and easy to improve."],["For organizations","Manage departments and facilities from a single platform."],["Safe access","Admins manage the data, and users view it in read-only mode."]],
features:[["Energy monitoring","Log every unit of energy used by each department."],["Carbon calculator","Emission factors turn energy use into CO₂ values."],["Analytics","Compare departments and spot the highest emitters."],["Sustainability score","One score shows your overall environmental performance."],["Role-based access","Admin gets full control, users get read-only access."]],
technology:[["Frontend","React.js, TypeScript and Tailwind CSS for a modern interface."],["Backend","Python with Django and Django REST Framework."],["Database","PostgreSQL or MySQL keeps every record safe."],["Security","Token or JWT login with role-based permissions."],["Version control","Git and GitHub track every change."]],
contact:[["Get in touch","We would love to hear from you."],["Visit us","Eachnari, Coimbatore"],["Call us","9876543210"],["Email us","VAISALE@GAMIL.COM"]]};
function slider(p){var s=SL[p];if(!s)return"";return'<div class="sl"><div>'+s.map(function(x){return'<div class="sd"><h3>'+x[0]+'</h3><p>'+x[1]+'</p></div>'}).join("")+'</div><button class="pv" aria-label="Previous">‹</button><button class="nx" aria-label="Next">›</button><div class="dt">'+s.map(function(){return'<i></i>'}).join("")+'</div></div>'}
var slT;
function initSlider(){clearInterval(slT);var el=document.querySelector(".sl");if(!el)return;var ds=el.querySelectorAll(".sd"),dt=el.querySelectorAll(".dt i"),k=0;function go(n){k=(n+ds.length)%ds.length;for(var i=0;i<ds.length;i++){ds[i].classList.toggle("on",i==k);dt[i].classList.toggle("on",i==k)}}
el.querySelector(".pv").onclick=function(){go(k-1)};el.querySelector(".nx").onclick=function(){go(k+1)};for(var i=0;i<dt.length;i++){(function(n){dt[n].onclick=function(){go(n)}})(i)}go(0);slT=setInterval(function(){go(k+1)},4000)}
window.addEventListener("hashchange",route);route();
