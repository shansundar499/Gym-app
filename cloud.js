'use strict';
/* ================= online database (Supabase) =================
   Loaded only by cloud.html. It replaces the app's local save and login with the shared database.
   The publishable key is meant to be public: the rules in setup.sql decide who may read or write. */
const SB=window.SB_CONFIG||{url:'https://chgghmkzhomtjvorsijt.supabase.co',key:'sb_publishable_XBTRvkA6Qh_MTVrg2tyRvg_6bwRPXJZ'};
const LISTS=['parties','items','txns','banks','bankTx','stockLog','units','taxes','unitConv','audit'];
const METAS=['settings','firms','firmId','cats','payTypes','expCats','incCats','seq','cheques','groups'];
/* this computer's offline data, offered for copying the first time; this page never writes over it */
const LOCAL=localStorage.getItem(LS)?JSON.parse(JSON.stringify(db)):null;
let ses=JSON.parse(sessionStorage.getItem('gd.ses')||'null'),snap=new Map(),rev=0,pending=0,queue=Promise.resolve(),broken=false,people=[],stale=false,live=false;

async function api(path,body,method,token){
 if(token===undefined&&ses&&Date.now()>ses.exp-60000)await refresh();
 const r=await fetch(SB.url+path,{method:method||(body?'POST':'GET'),headers:{apikey:SB.key,'Content-Type':'application/json',...((token||(token===undefined&&ses))?{Authorization:'Bearer '+(token||ses.access)}:{})},body:body&&JSON.stringify(body)});
 const t=await r.text(),j=t?JSON.parse(t):null;
 if(!r.ok)throw new Error(j&&(j.message||j.msg||j.error_description||j.error)||'Server error '+r.status);
 return j}
const rpc=(n,a={})=>api('/rest/v1/rpc/'+n,a);
const email=u=>u.trim().toLowerCase()+'@users.gymdesk.app';
const keep=j=>({access:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000,uid:j.user.id});
const signin=(u,pw)=>api('/auth/v1/token?grant_type=password',{email:email(u),password:pw},'POST',null);
const signup=(u,pw)=>api('/auth/v1/signup',{email:email(u),password:pw},'POST',null);
function setSes(s){ses=s;if(s)sessionStorage.setItem('gd.ses',JSON.stringify(s));else sessionStorage.removeItem('gd.ses')}
async function refresh(){try{setSes(keep(await api('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.refresh},'POST',null)))}catch(e){if(!/fetch/i.test(e.message)){setSes(null);sessionStorage.removeItem('gd.uid');location.reload()}throw e}}

/* ---------- reading ---------- */
const blank0=()=>{const s=seed();for(const k of LISTS)s[k]=[];s.users=[];return s};
function put(row){const {kind,id,data,deleted}=row,key=kind+'|'+id;
 if(deleted)snap.delete(key);else snap.set(key,JSON.stringify(data));
 if(kind=='meta'){if(!deleted)db[id]=data;return}
 const L=db[kind]||(db[kind]=[]),i=L.findIndex(x=>x.id==id);
 if(deleted){if(i>=0)L.splice(i,1)}else if(i>=0)L[i]=data;else L.push(data)}
/* bill numbers continue from the highest one anyone has saved */
function bumpSeq(){for(const t of db.txns)if(typeof t.no=='number'&&t.no>(db.seq[t.type]||0))db.seq[t.type]=t.no}
async function loadPeople(){const rows=await api('/rest/v1/profiles?select=id,name,username,role,perms');
 const z=JSON.parse(localStorage.getItem('gd.zoom')||'{}');people=rows.map(p=>({id:p.id,name:p.name,user:p.username,role:p.role,perms:p.perms,zoom:z[p.id]}));
 const changed=JSON.stringify(people)!=JSON.stringify(db.users);db.users=people;return changed}
const born=new Map();
async function fetchRows(){let n=0;for(;;){const rows=await api(`/rest/v1/rec?select=kind,id,data,deleted,rev,born&rev=gt.${rev}&order=rev&limit=1000`);
  rows.forEach(r=>{born.set(r.id,r.born);put(r);rev=r.rev});n+=rows.length;if(rows.length<1000)break}
 if(n)bumpSeq();return n}
async function loadAll(){db=blank0();snap=new Map();rev=0;await fetchRows();for(const k of LISTS)db[k].sort((a,b)=>born.get(a.id)-born.get(b.id));await loadPeople();broken=false;live=true}
async function pull(){await queue;if(broken){await loadAll();return true}
 const n=await fetchRows(),p=await loadPeople();return n>0||p}
/* redraw when others changed something, but not under someone's typing */
function redraw(){const a=document.activeElement;if(document.querySelector('#modal.show')||a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.value){stale=true;return}stale=false;render()}
setInterval(async()=>{if(!live||!ses||pending||document.hidden)return;try{if(await pull()||stale)redraw()}catch(e){}},5000);

/* ---------- writing ---------- */
function changes(){const ops=[],seen=new Set();
 const one=(k,i,d)=>{const key=k+'|'+i,now=JSON.stringify(d),was=snap.get(key);seen.add(key);if(now===was)return;
  const op={k,i,d};if(k=='items'&&was)op.base=num(JSON.parse(was).stock);ops.push(op);snap.set(key,now)};
 for(const k of LISTS)for(const x of db[k]||[]){if(!x.id)x.id=uid();one(k,x.id,x)}
 for(const k of METAS)if(db[k]!==undefined)one('meta',k,db[k]);
 for(const key of [...snap.keys()])if(!seen.has(key)){const [k,i]=key.split('|');snap.delete(key);if(k!='audit'&&k!='meta')ops.push({k,i,del:true})}
 return ops}
save=()=>{_FM=null;if(!live||!ses)return;db.users=people;const ops=changes();if(!ops.length)return;pending++;
 queue=queue.then(async()=>{if(broken)return;
  for(let i=0;i<ops.length;i+=300){const r=await rpc('push',{ops:ops.slice(i,i+300)});
   for(const x of r.renumber){const t=txn(x.id);if(t){t.no=x.no;snap.set('txns|'+x.id,JSON.stringify(t));toast('Another counter used that number. This bill is now '+noOf(t),1)}}}
  bumpSeq()}).catch(async e=>{broken=true;toast('Not saved: '+e.message+'. Showing the saved data again.',1);
   try{await loadAll();redraw()}catch(x){toast('No connection to the database. Check the internet.',1)}})
  .finally(()=>pending--)};

/* a new bill first fetches the latest stock and numbers, and is refused when offline */
let fresh=false,busy=false;
function onlineFirst(name,skip){const f=window[name];window[name]=async(...a)=>{
 if(fresh||skip&&skip())return f(...a);if(busy)return;busy=true;
 try{await pull()}catch(e){busy=false;return toast('No connection. Nothing was saved.',1)}
 fresh=true;try{return f(...a)}finally{fresh=false;busy=false}}}
onlineFirst('saveDraft',()=>curDraft()&&curDraft().editId);
onlineFirst('posSave');
onlineFirst('savePay');

/* ---------- accounts ---------- */
const badName=u=>!/^[a-z0-9._-]+$/i.test(u);
async function enter(j){setSes(keep(j));await loadAll();const u=db.users.find(u=>u.id==ses.uid);
 if(!u){setSes(null);throw new Error('This account has not been given access')}return u}
login=async()=>{try{const u=await enter(await signin(fv('lg_user'),fv('lg_pw')));await firstData(u);signIn(u)}catch(e){toast(/invalid/i.test(e.message)?'Wrong username or password':e.message,1)}};
checkLogin=async()=>{try{const j=await signin(fv('lg_user'),fv('lg_pw'));return db.users.find(u=>u.id==j.user.id)||null}catch(e){return null}};
firstAdmin=async()=>{const name=fv('lg_name').trim(),user=fv('lg_user').trim(),pw=fv('lg_pw');
 if(!name||badName(user))return toast('Enter your name, and a username of letters and numbers only',1);
 if(pw.length<6)return toast('Password needs at least 6 characters',1);if(pw!=fv('lg_pw2'))return toast('The two passwords do not match',1);
 try{let j;try{j=await signup(user,pw)}catch(e){if(!/already/i.test(e.message))throw e;j=await signin(user,pw)}
  if(!j.access_token)throw new Error('In Supabase, turn off "Confirm email", delete this user there, then try again');
  setSes(keep(j));await rpc('bootstrap',{p_name:name,p_user:user.toLowerCase()});const u=await enter(j);await firstData(u);signIn(u)}
 catch(e){toast(e.message,1)}};
/* an empty database is filled from this computer's data, or with the starter items */
async function firstData(u){if(u.role=='staff'||snap.has('meta|settings'))return;
 const has=LOCAL&&LOCAL.items&&confirm(`Copy this computer's data to the online database?\n\n${LOCAL.items.length} items, ${LOCAL.txns.length} bills, ${LOCAL.parties.length} customers and suppliers.\n\nOK copies it. Cancel starts fresh.`);
 db=has?JSON.parse(JSON.stringify(LOCAL)):seed();db.users=people;sessionStorage.setItem('gd.uid',u.id);save();await queue}
logout=()=>{setSes(null);sessionStorage.removeItem('gd.uid');sessionStorage.removeItem('gd.op');location.hash='#/home';location.reload()};
saveUser=async id=>{const old=db.users.find(u=>u.id==id),name=fv('us_name').trim(),user=fv('us_user').trim().toLowerCase(),pw=fv('us_pw'),role=fv('us_role');
 if(!isAdmin()||old&&!canEdit(old)||!rolesFor(old).includes(role))return toast('You are not allowed to make this change',1);
 if(!name||badName(user))return toast('Enter a name, and a username of letters and numbers only',1);
 if(old&&user!=old.user)return toast('A username cannot be changed. Add a new user instead.',1);
 if((!old||pw)&&pw.length<6)return toast('Password needs at least 6 characters',1);
 const perms=role=='staff'?[...document.querySelectorAll('.us_perm:checked')].map(e=>e.value):[];
 try{if(old)await rpc('edit_user',{p_id:id,p_name:name,p_role:role,p_perms:perms,p_pw:pw});
  else{let j;try{j=await signup(user,pw)}catch(e){if(!/already/i.test(e.message))throw e;j=await signin(user,pw)}
   await rpc('add_user',{p_id:j.user.id,p_name:name,p_user:user,p_role:role,p_perms:perms})}
  await loadPeople();log((old?'Edited':'Added')+' user '+user);save();closeModal();render();toast('User saved')}
 catch(e){toast(/duplicate/i.test(e.message)?'That username or role is already taken':e.message,1)}};
delUser=id=>{const u=db.users.find(u=>u.id==id);if(!u||u.id==me().id||u.role=='super'||!canEdit(u))return;
 ask('Delete the user "'+esc(u.name)+'"? They will no longer be able to log in.',async()=>{try{await rpc('del_user',{p_id:id});await loadPeople();log('Deleted user '+u.user);save();render()}catch(e){toast(e.message,1)}})};
changePw=async()=>{const u=who(),pw=fv('ac_new');
 if(pw.length<6)return toast('Password needs at least 6 characters',1);if(pw!=fv('ac_new2'))return toast('The two new passwords do not match',1);
 let j;try{j=await signin(u.user,fv('ac_old'))}catch(e){return toast('Current password is wrong',1)}
 try{await api('/auth/v1/user',{password:pw},'PUT',j.access_token);log('Changed own password');save();render();toast('Password changed')}catch(e){toast(e.message,1)}};
setZoom=v=>{const z=JSON.parse(localStorage.getItem('gd.zoom')||'{}');z[who().id]=+v;localStorage.setItem('gd.zoom',JSON.stringify(z));who().zoom=+v;render()};

/* another tab of the offline app must not replace the online data */
addEventListener('storage',e=>{if(e.key==LS)e.stopImmediatePropagation()});

async function startCloud(){
 try{if(ses){await loadAll();if(!db.users.some(u=>u.id==ses.uid))setSes(null)}
  if(!ses){sessionStorage.removeItem('gd.uid');db=blank0();db.users=await rpc('has_users')?[{id:'-',role:'super'}]:[]}}
 catch(e){document.getElementById('page').innerHTML=`<div class="box" style="margin:20px"><h2>Cannot reach the database</h2><p>${esc(e.message)}</p><p>Check the internet connection, and that the setup script has been run in Supabase. Then reload this page.</p></div>`;return}
 boot()}
