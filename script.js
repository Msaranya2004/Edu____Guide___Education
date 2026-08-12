function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
function get(k,d){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}}
function show(id,t){var e=document.getElementById(id);if(e)e.textContent=t}

function users(){
  var u=get("eduUsers",[]);
  if(!Array.isArray(u)) u=[];
  var old=get("student",null);
  if(old && !u.some(x=>x.email===old.email)) { u.push(old); save("eduUsers",u); }
  return u;
}
function currentUser(){
  var email=localStorage.getItem("eduCurrentEmail");
  if(!email) return null;
  return users().find(x=>x.email===email)||null;
}
function logout(){
  localStorage.removeItem("eduCurrentEmail");
  localStorage.removeItem("eduLogged");
  location.href="login.html";
}
function requireLogin(){
  var protectedPages=["dashboard.html","attendance.html","results.html","profile.html","leave.html","courses.html","orientation.html"];
  var page=location.pathname.split("/").pop();
  if(protectedPages.includes(page) && !currentUser()){
    location.href="login.html";
  }
}

var rf=document.getElementById("regForm");
if(rf) rf.onsubmit=function(e){
  e.preventDefault();
  var name=document.getElementById("rname").value.trim();
  var id=document.getElementById("rid").value.trim();
  var email=document.getElementById("remail").value.trim().toLowerCase();
  var pass=document.getElementById("rpass").value;
  var u=users();
  if(u.some(x=>x.email===email)){
    show("msg","This email is already registered. Please login.");
    return;
  }
  if(u.some(x=>x.id===id)){
    show("msg","This Student ID is already registered.");
    return;
  }
  u.push({name:name,id:id,email:email,pass:pass});
  save("eduUsers",u);
  save("student",{name:name,id:id,email:email,pass:pass});
  show("msg","Registration successful. Please login.");
  setTimeout(()=>location.href="login.html",700);
};

var lf=document.getElementById("loginForm");
if(lf) lf.onsubmit=function(e){
  e.preventDefault();
  var email=document.getElementById("lemail").value.trim().toLowerCase();
  var pass=document.getElementById("lpass").value;
  var s=users().find(x=>x.email===email && x.pass===pass);
  if(!s){show("msg","Invalid email or password.");return}
  localStorage.setItem("eduCurrentEmail",s.email);
  localStorage.setItem("eduLogged","yes");
  localStorage.setItem("student",JSON.stringify(s));
  location.href="dashboard.html";
};

var st=currentUser();
if(st && document.getElementById("welcome")){
  show("welcome","Welcome, "+st.name+" (Student ID: "+st.id+")");
}
if(st && document.getElementById("studentIdDisplay")){
  show("studentIdDisplay","Student ID: "+st.id);
}

var af=document.getElementById("attForm");
if(af) af.onsubmit=function(e){
  e.preventDefault();
  var st=currentUser(); if(!st){location.href="login.html";return}
  var s=subject.value.trim(),t=+total.value,p=+present.value,a=+absent.value;
  if(p+a!==t||p>t){show("attMsg","Present + Absent must equal Total Classes.");return}
  var arr=get("attendance",[]);
  arr.push({student:st.id,subject:s,total:t,present:p,absent:a,percent:(p/t*100).toFixed(1)});
  save("attendance",arr);
  show("attMsg","Attendance submitted successfully.");
  af.reset(); renderAtt();
};
function renderAtt(){
  var b=document.getElementById("attList"); if(!b)return;
  var st=currentUser(); if(!st)return;
  var a=get("attendance",[]).filter(x=>x.student===st.id);
  b.innerHTML=a.length?'<table class="data"><tr><th>Subject</th><th>Total</th><th>Present</th><th>Absent</th><th>%</th></tr>'+a.map(x=>`<tr><td>${x.subject}</td><td>${x.total}</td><td>${x.present}</td><td>${x.absent}</td><td>${x.percent}%</td></tr>`).join("")+"</table>":"<p>No attendance submitted yet.</p>"
}

var resf=document.getElementById("resultForm");
if(resf) resf.onsubmit=function(e){
  e.preventDefault();
  var st=currentUser(); if(!st){location.href="login.html";return}
  var arr=get("results",[]),i=+internal.value,x=+external.value;
  arr.push({student:st.id,semester:semester.value,subject:resSubject.value,internal:i,external:x,total:i+x});
  save("results",arr); show("resMsg","Result submitted successfully."); resf.reset(); renderRes();
};
function renderRes(){
  var b=document.getElementById("resList");if(!b)return;
  var st=currentUser();if(!st)return;
  var a=get("results",[]).filter(x=>x.student===st.id);
  b.innerHTML=a.length?'<table class="data"><tr><th>Semester</th><th>Subject</th><th>Internal</th><th>External</th><th>Total</th></tr>'+a.map(x=>`<tr><td>${x.semester}</td><td>${x.subject}</td><td>${x.internal}</td><td>${x.external}</td><td>${x.total}</td></tr>`).join("")+"</table>":"<p>No result submitted yet."
}

var pf=document.getElementById("profileForm");
if(pf){
  var st=currentUser();
  if(st){
    pname.value=st.name||"";pid.value=st.id||"";pemail.value=st.email||"";
  }
  pf.onsubmit=function(e){
    e.preventDefault();
    var old=currentUser(); if(!old)return;
    var u=users();
    var idx=u.findIndex(x=>x.email===old.email);
    if(idx<0)return;
    u[idx].name=pname.value.trim(); u[idx].id=pid.value.trim(); u[idx].email=pemail.value.trim().toLowerCase();
    save("eduUsers",u); save("student",u[idx]); localStorage.setItem("eduCurrentEmail",u[idx].email);
    show("profileMsg","Profile saved successfully.");
  }
}

var lv=document.getElementById("leaveForm");
if(lv) lv.onsubmit=function(e){
  e.preventDefault();
  var st=currentUser(); if(!st){location.href="login.html";return}
  var arr=get("leaveLetters",[]);
  arr.push({student:st.id,name:lname.value,id:lid.value,from:from.value,to:to.value,reason:reason.value,file:doc.files[0]?doc.files[0].name:"",status:"Pending"});
  save("leaveLetters",arr);
  show("leaveMsg","Leave letter submitted successfully. Status: Pending");
};

requireLogin();renderAtt();renderRes();