const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const mb=$('.menu'),nl=$('#nav-list');
mb.addEventListener('click',()=>{const o=nl.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
if($('#app')){
const S={name:'',appts:[],reports:[],screens:[]};
const SLOTS=['9:00 AM','10:30 AM','1:30 PM','3:00 PM'];
let slot='',cat='Medical',nid=1;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const toast=(box,m)=>{box.replaceChildren(el('p','toast',m))};
function show(v){$$('.view').forEach(x=>x.hidden=x.id!=='v-'+v);$$('.side button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));
 const hd=$('#v-'+v+' h2');if(hd&&S.name){hd.tabIndex=-1;hd.focus({preventScroll:true})}
 if(v==='home')renderHome();if(v==='appointments')renderAppts();if(v==='nurse')renderNurse();}
$$('.side button').forEach(b=>b.onclick=()=>show(b.dataset.v));
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)show(g.dataset.go)});
$('#signin-form').onsubmit=e=>{e.preventDefault();S.name=$('#name').value.trim()||'IITian';$('#signin').hidden=true;$('#app').hidden=false;
 const h=new Date().getHours();$('#greet').textContent=(h<12?'Good morning, ':h<18?'Good afternoon, ':'Good evening, ')+S.name+'!';show('home')};
function renderHome(){const b=$('#reminders');b.replaceChildren();
 if(!S.appts.length)b.append(el('p','','No upcoming appointments yet. Book one in Appointments.'));
 S.appts.forEach(a=>b.append(el('p','',a.service+' on '+a.date+' at '+a.time)));
 $('#stat').textContent=S.appts.length+' appointment(s), '+S.reports.length+' alert(s), '+S.screens.length+' screening(s) this session'}
// appointments
const sl=$('#slots');SLOTS.forEach(t=>{const b=el('button','chip',t);b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>{slot=t;$$('.chip',sl).forEach(c=>c.setAttribute('aria-pressed',c===b))};sl.append(b)});
const d=$('#date');const td=new Date();d.min=td.getFullYear()+'-'+String(td.getMonth()+1).padStart(2,'0')+'-'+String(td.getDate()).padStart(2,'0');
$('#appt-form').onsubmit=e=>{e.preventDefault();const m=$('#appt-msg');
 if(!d.value||!slot){toast(m,'Please pick a date and a time slot first.');return}
 S.appts.push({id:nid++,service:$('#service').value,date:d.value,time:slot,status:'Requested'});toast(m,'Appointment requested! You will see it below and the nurse can see it too.');renderAppts()};
function renderAppts(){const l=$('#appt-list');l.replaceChildren();if(!S.appts.length)l.append(el('p','','Nothing booked yet.'));
 S.appts.forEach(a=>{const c=el('div','card');c.style.marginBottom='.6rem';c.append(el('strong','',a.service),el('p','',a.date+' at '+a.time+' ('+a.status+')'));
 const x=el('button','btn alt','Cancel');x.onclick=()=>{S.appts=S.appts.filter(z=>z!==a);renderAppts()};c.append(x);l.append(c)})}
// emergency
$$('#cats .chip').forEach(b=>b.onclick=()=>{cat=b.textContent;$$('#cats .chip').forEach(c=>c.setAttribute('aria-pressed',c===b))});
const ST=['Report received','Responder notified','Assistance in progress','Incident resolved'];
let sosT;$('#sos').onclick=()=>{clearInterval(sosT);const r={cat,loc:$('#loc').value,note:$('#note').value,step:0,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})};S.reports.push(r);drawSteps(r);
 sosT=setInterval(()=>{if(r.step<3){r.step++;drawSteps(r)}else clearInterval(sosT)},1800)};
function drawSteps(r){const b=$('#track');b.replaceChildren(el('p','toast','Demo alert sent: '+r.cat+' at '+r.loc+'. No real responders were contacted.'));
 const u=el('ul','steps');ST.forEach((s,i)=>u.append(el('li',i<=r.step?'on':'',s)));b.append(u)}
// screening
$('#scr-form').onsubmit=e=>{e.preventDefault();const v=id=>parseFloat($('#'+id).value),sy=v('sys'),di=v('dia'),tp=v('temp'),pu=v('pulse'),ox=v('spo2'),out=[];
 if([sy,di,tp,pu,ox].some(isNaN)){toast($('#scr-out'),'Please fill in all five readings.');return}
 const add=(c,m)=>out.push([c,m]);
 sy>=140||di>=90?add('refer','Blood pressure '+sy+'/'+di+' is high. Please see a nurse.'):sy<90||di<60?add('refer','Blood pressure '+sy+'/'+di+' is low. Please see a nurse.'):sy>=130||di>=85?add('warn','Blood pressure '+sy+'/'+di+' is a bit raised. Recheck after resting.'):add('ok','Blood pressure '+sy+'/'+di+' looks within the usual range.');
 tp>=38?add('refer','Temperature '+tp+' °C is high. Please see a nurse.'):tp>=37.5?add('warn','Temperature '+tp+' °C is slightly raised.'):tp<35.5?add('refer','Temperature '+tp+' °C is low. Please see a nurse.'):add('ok','Temperature '+tp+' °C looks usual.');
 pu>120||pu<50?add('refer','Pulse '+pu+' bpm is outside the usual range.'):pu>100||pu<60?add('warn','Pulse '+pu+' bpm is a little outside the resting range.'):add('ok','Pulse '+pu+' bpm looks usual.');
 ox<92?add('refer','Oxygen saturation '+ox+'% is low. Please get help right away.'):ox<95?add('warn','Oxygen saturation '+ox+'% is slightly low. Recheck.'):add('ok','Oxygen saturation '+ox+'% looks usual.');
 const b=$('#scr-out');b.replaceChildren();out.forEach(([c,m])=>b.append(el('p','res '+c,m)));
 const flag=out.some(o=>o[0]!=='ok');S.screens.push({flag});
 b.append(el('p','note',flag?'Some readings need a closer look. This is a screening, not a diagnosis. A nurse can check you properly.':'All readings look usual. Keep up your healthy habits! This is a screening, not a diagnosis.'));
 if(flag){const g=el('button','btn','Book a follow-up');g.dataset.go='appointments';b.append(g)}};
// nurse
function renderNurse(){const a=$('#n-appts'),r=$('#n-rep');a.replaceChildren();r.replaceChildren();
 if(!S.appts.length)a.append(el('p','','No requests yet.'));S.appts.forEach(x=>a.append(el('p','',S.name+' - '+x.service+', '+x.date+' '+x.time)));
 if(!S.reports.length)r.append(el('p','','No alerts yet.'));S.reports.forEach(x=>r.append(el('p','',x.time+' - '+x.cat+' at '+x.loc+' ['+ST[x.step]+']')));
 const f=S.screens.filter(s=>s.flag).length;$('#n-scr').textContent=S.screens.length+' screening(s) done, '+f+' flagged for referral (counts only, no personal details).'}
}

if($('#map')){const PINS=[["Institute Clinic",71.09,74.18,1],["Security Office",70.45,77.3,1],["Main Library",62.88,82.37],["Administration Building",59.19,92.96],["Institute Canteen",52.67,87.01],["Hostel",43.41,89.69],["Gymnasium",61.09,28.86],["Dept. of Health Science",66.46,55.18],["College of Engineering",52.25,45.68],["College of Education",40.04,33.5],["Science and Mathematics",67.93,48],["Graduate School Dormitory",17.83,29.59],["Open space (purple area)"]],
sel=$('#loc'),cap=$('#map-cap'),map=$('#map'),bs=[];
const sync=()=>{bs.forEach(b=>b.classList.toggle('on',b.dataset.n===sel.value));cap.textContent='Selected: '+sel.value};
PINS.forEach(([n,x,y,r])=>{const o=document.createElement('option');o.value=n;o.textContent=r?n+' (responder point)':n;sel.append(o);if(x===undefined)return;
const b=document.createElement('button');b.type='button';b.className='pin'+(r?' resp':'');b.style.left=x+'%';b.style.top=y+'%';b.title=n;b.dataset.n=n;b.setAttribute('aria-label',n+(r?', responder point':''));b.textContent=r?'+':'';b.onclick=()=>{sel.value=n;sync()};map.append(b);bs.push(b)});
sel.onchange=sync;sync()}
