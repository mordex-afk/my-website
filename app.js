"use strict";
// Uses PLANS and CRED from /js/config.js
const KEY='ironfactory_members';
const $=s=>document.querySelector(s);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const addM=(s,n)=>{const d=parse(s),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return iso(d)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const fmt=s=>parse(s).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let members=[];
function load(){try{const r=localStorage.getItem(KEY);if(r)members=JSON.parse(r)}catch(e){}
 if(!members.length){const t=iso(today());members=[
  {id:1,name:'Rahul Sharma',phone:'98300 11122',email:'rahul@mail.com',age:27,gender:'Male',plan:1,start:addM(t,-3).slice(0,8)+addD(t,0).slice(8),notes:'Muscle gain'},
  {id:2,name:'Priya Das',phone:'98310 22233',email:'priya@mail.com',age:24,gender:'Female',plan:0,start:addD(addM(t,-1),2),notes:'Weight loss'},
  {id:3,name:'Arjun Mehta',phone:'98740 33344',email:'',age:31,gender:'Male',plan:2,start:addM(t,-2),notes:'Strength'},
  {id:4,name:'Sneha Roy',phone:'90070 44455',email:'sneha@mail.com',age:22,gender:'Female',plan:0,start:addM(t,-2),notes:'Cardio'}];
  members[0].start=addD(addM(t,-3),-0)}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(members))}catch(e){}}
const expiry=m=>addD(addM(m.start,PLANS[m.plan].m),-1);
function info(m){const left=Math.round((parse(expiry(m))-today())/864e5);
 return {left,st:left<0?'Expired':left<=3?'Expiring':'Active'}}
function render(){
 const q=$('#q').value.toLowerCase(),fl=$('#flt').value;
 const all=members.map(m=>({m,...info(m)}));
 const soon=all.filter(x=>x.st==='Expiring');
 $('#stats').innerHTML=[['Total members',all.length],['Active',all.filter(x=>x.st==='Active').length],['Expiring in 3 days',soon.length],['Expired',all.filter(x=>x.st==='Expired').length]].map(a=>`<div class="stat"><b>${a[1]}</b><small>${a[0]}</small></div>`).join('');
 countUp();const ab=$('#alertBox');
 ab.hidden=!soon.length;
 ab.innerHTML='⏰ Reminder: '+soon.map(x=>`${esc(x.m.name)} (${x.left===0?'expires today':x.left+' day'+(x.left>1?'s':'')+' left'})`).join(', ');
 $('#tb').innerHTML=all.filter(x=>(!fl||x.st===fl)&&(x.m.name.toLowerCase().includes(q)||x.m.phone.includes(q))).map((x,i)=>{const m=x.m,c=x.st==='Active'?'ok':x.st==='Expiring'?'soon':'exp';
  return `<tr><td>${i+1}</td><td><b>${esc(m.name)}</b></td><td>${esc(m.phone)}<br><small>${esc(m.email)}</small></td><td>${esc(m.gender)}${m.age?', '+esc(m.age):''}<br><small>${esc(m.notes)}</small></td><td>${PLANS[m.plan].n}<br><small>₹${PLANS[m.plan].p}</small></td><td>${fmt(m.start)}</td><td>${fmt(expiry(m))}</td><td>${fmt(addD(expiry(m),1))}</td><td><span class="pill ${c}">${x.st}${x.st==='Expiring'?' · '+x.left+'d':''}</span></td><td style="white-space:nowrap"><button class="btn sm" data-act="renew" data-id="${m.id}">Renew</button> <button class="btn sm ghost" data-act="del" data-id="${m.id}">✕</button></td></tr>`}).join('')||'<tr><td colspan="10" style="text-align:center;color:var(--muted)">No members found</td></tr>';
}
function renew(id){const m=members.find(x=>x.id===id),e=expiry(m);
 m.start=parse(e)<today()?iso(today()):addD(e,1);save();render()}
function del(id){if(confirm('Remove this member?')){members=members.filter(x=>x.id!==id);save();render()}}
async function notify(){if(!('Notification' in window)||Notification.permission!=='granted')return;
 // Android browsers only allow notifications through a service worker
 let reg=null;try{if('serviceWorker' in navigator){await navigator.serviceWorker.register('/sw.js');reg=await navigator.serviceWorker.ready}}catch(e){}
 members.map(m=>({m,...info(m)})).filter(x=>x.st==='Expiring').forEach(x=>{const title='Iron Factory reminder',opt={body:`${x.m.name}'s membership expires ${x.left===0?'today':'in '+x.left+' day(s)'}`,tag:'if-'+x.m.id};
  try{reg?reg.showNotification(title,opt):new Notification(title,opt)}catch(e){}})}
$('#planGrid').innerHTML=PLANS.map((p,i)=>`<div class="plan rv ${p.pop?'pop':''}" style="--d:${i*.12}s">${p.pop?'<span class="tag">MOST POPULAR</span>':''}<h3>${p.n}</h3><div class="price">₹${p.p.toLocaleString('en-IN')}</div><ul>${p.f.map(f=>`<li>${f}</li>`).join('')}</ul><a class="btn sm" href="tel:+916290716125">Enquire now</a></div>`).join('');
$('#planSel').innerHTML=PLANS.map((p,i)=>`<option value="${i}">${p.n} – ₹${p.p}</option>`).join('');
$('#f').start.value=iso(today());
$('#f').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
 members.push({id:Date.now(),...d,plan:+d.plan});save();e.target.reset();e.target.start.value=iso(today());render()};
$('#tb').addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;const id=+b.dataset.id;b.dataset.act==='renew'?renew(id):del(id)});
$('#q').oninput=render;$('#flt').onchange=render;
$('#notif').onclick=async()=>{if(!('Notification' in window))return alert('Alerts not supported in this browser. The on-page reminder still works.');
 const p=await Notification.requestPermission();if(p==='granted'){notify();$('#notif').textContent='🔔 Alerts on'}};
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function openDesk(){$('#loginOv').hidden=true;$('#members').hidden=false;$('#navLogin').textContent='Member Desk';load();render();notify();$('#members').scrollIntoView()}
function closeDesk(){try{sessionStorage.removeItem('if_staff')}catch(e){}members=[];lastK='';$('#tb').innerHTML='';$('#members').hidden=true;$('#navLogin').textContent='Staff Login';window.scrollTo(0,0)}
$('#navLogin').onclick=e=>{e.preventDefault();let ok=false;try{ok=sessionStorage.getItem('if_staff')==='1'}catch(x){}ok?openDesk():($('#loginOv').hidden=false,$('#lu').focus())};
document.documentElement.classList.add('js');
document.querySelectorAll('section h2,.stats,.wrap,#f').forEach(e=>e.classList.add('rv'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
 // Plan cards: drop the reveal classes once shown, so their hover effect works
 if(el.classList.contains('plan'))el.addEventListener('transitionend',function done(ev){if(ev.target!==el||ev.propertyName!=='transform')return;el.classList.remove('rv','in');el.removeEventListener('transitionend',done)});
 el.classList.add('in')}),{threshold:0,rootMargin:'0px 0px -40px 0px'});
// Lets iOS apply :active (tap) styles
document.addEventListener('touchstart',()=>{},{passive:true});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
addEventListener('scroll',()=>document.querySelector('nav').classList.toggle('sc',scrollY>40),{passive:true});
let lastK='';
function countUp(){const bs=[...document.querySelectorAll('#stats b')],k=bs.map(b=>b.textContent).join();if(k===lastK)return;lastK=k;bs.forEach(b=>{const v=+b.textContent,t0=performance.now();(function f(t){const p=Math.min((t-t0)/900,1);b.textContent=Math.round(v*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)})}
$('#lc').onclick=()=>$('#loginOv').hidden=true;
$('#logout').onclick=closeDesk;
$('#lf').onsubmit=async e=>{e.preventDefault();let h='';try{h=await sha($('#lu').value.trim().toLowerCase()+':'+$('#lp').value)}catch(x){}
 if(h===CRED){try{sessionStorage.setItem('if_staff','1')}catch(x){}$('#lp').value='';$('#le').textContent='';openDesk()}else $('#le').textContent='Incorrect username or password.'};
