'use strict';
/* ================= utils ================= */
const LS='gymdesk.v2',$=id=>document.getElementById(id);
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
const daysBetween=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
const dmy=s=>s?s.split('-').reverse().join('/'):'';
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const num=v=>+v||0;
const STATES=['Andaman & Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra & Nagar Haveli and Daman & Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu & Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Other Territory'];
const P={home:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
bag:'<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',trend:'<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
bank:'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7"/>',chart:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
sync:'<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',tool:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',chevD:'<polyline points="6 9 12 15 18 9"/>',chevR:'<polyline points="9 18 15 12 9 6"/>',chevU:'<polyline points="18 15 12 9 6 15"/>',chevL:'<polyline points="15 18 9 12 15 6"/>',
x:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',print:'<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
share:'<polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/>',filter:'<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',cal:'<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
dots:'<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 0V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2"/>',down:'<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',up:'<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
msg:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
check:'<polyline points="20 6 9 17 4 12"/>',info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',clip:'<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',list:'<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',mail:'<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22 6 12 13 2 6"/>',tag:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
rcpt:'<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/>'};
const I=(n,s=20,c='')=>`<svg class="ic ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]||''}</svg>`;

/* ================= defaults ================= */
const partItems=()=>({sno:true,hsn:true,uom:true,mrp:true,desc:true,batch:true,exp:true,mfg:true,size:true,model:true,serial:true});
const partTot=()=>({qty:true,dec:true,recv:true,bal:true,curBal:false,tax:true,saved:true,group:true});
const defPrint=()=>({
 regular:{layout:'tally',color:'#8e8ae6',def:true,rep:true,name:true,logo:true,addr:true,email:true,phone:true,gstin:true,paper:'A4',orient:'Portrait',nameSize:'Large',textSize:'Medium',dup:false,top:0,it:partItems(),tot:partTot(),words:'Indian',fd:true,ft:true,bank:true,sig:true},
 thermal:{theme:1,def:false,size:3,chars:48,type:'Text Printing',bold:true,cut:false,drawer:false,extra:0,copies:1,name:true,logo:true,addr:true,email:true,phone:true,gstin:true,it:partItems(),tot:partTot(),words:'Indian',fd:true,ft:true},
 names:{sale:'Tax Invoice',estimate:'Estimate',proforma:'Proforma Invoice',saleorder:'Sale Order',challan:'Delivery Challan',salereturn:'Credit Note',purchase:'Purchase Order',purchaseorder:'Purchase Order',purchasereturn:'Debit Note',payin:'Payment Receipt',payout:'Payment Voucher',expense:'Expense'}});
const PREFIXES=()=>({sale:'INV-',purchase:'PRC-',estimate:'EST-',proforma:'PRF-',saleorder:'SO-',challan:'DC-',salereturn:'CN-',purchaseorder:'PO-',purchasereturn:'DN-',payin:'REC-',payout:'PAY-',expense:'EXP-',income:'INC-'});
function defSettings(){return{
 passOn:false,passcode:'',cur:'₹',dec:2,gstinOn:true,negStock:false,blockItems:false,blockParties:false,
 modEstimate:true,modProforma:true,modOrder:true,modIncome:false,modAssets:false,modChallan:true,godown:false,autoBackup:false,lastBackup:'',audit:true,zoom:100,
 fInvNo:true,fTime:false,cashDefault:false,billingName:false,custPO:false,
 inclTaxRate:true,showBuy:true,last5Sale:false,last5Buy:false,freeQty:false,countCol:false,countText:'Count',
 txnTax:false,txnDisc:false,roundOn:true,roundMode:'Nearest',roundTo:1,
 ewayBill:false,quickEntry:false,noPreview:false,repeatInv:false,passEdit:false,discPay:false,linkPay:false,dueDates:false,
 prefix:PREFIXES(),billType:'full',
 gst:true,hsn:true,reverse:false,pos:true,composite:false,tcs:false,tds:false,
 grouping:false,shipping:false,partyStatus:false,payRemind:true,remindDays:1,remindMsg:'Dear {party}, your payment of {amount} is due. Please pay at the earliest. - {firm}',
 af:[{on:false,name:'',print:true},{on:false,name:'',print:true},{on:false,name:'',print:true},{on:false,name:'',print:true,fmt:'dd/mm/yy'}],loyalty:false,
 itemOn:true,sells:'Product/Service',barcode:false,stockMaint:true,manufacturing:false,lowDialog:true,itemUnit:true,defUnit:false,itemCat:true,partyRate:false,itemDesc:false,itemTax:true,itemDisc:true,updSale:false,qtyDec:2,wholesale:false,
 mrp:false,mrpTax:false,mrpName:'MRP',serial:false,serialName:'Serial No.',batch:false,batchName:'Batch No.',exp:false,expName:'Exp. Date',expFmt:'mm/yy',mfg:false,mfgName:'Mfg. Date',mfgFmt:'dd/mm/yy',model:false,modelName:'Model No.',size:false,sizeName:'Size',custom:[],
 acct:true,journal:true,gstrErr:true,multiCur:false,
 msgVia:'wa',msgParty:true,msgUpdate:false,msgSelf:false,msgLink:true,msgBal:false,msgPay:false,msgHead:'Thanks for your purchase with us!!',msgFoot:'',autoMsg:{sale:true,purchase:true,salereturn:true,purchasereturn:true,payin:true,payout:true,saleorder:true,purchaseorder:false,estimate:false,proforma:false,challan:false,cancel:true},
 print:defPrint(),widgets:{low:true},billing:'Cash'}}
const TAXES=()=>[['None',0],['GST@0%',0],['GST@0.25%',.25],['GST@3%',3],['GST@5%',5],['GST@12%',12],['GST@18%',18],['GST@28%',28],['IGST@18%',18]].map(([name,rate])=>({id:uid(),name,rate}));
function seed(){
 const fid=uid(),tx=TAXES(),g=tx.find(t=>t.name=='GST@18%'),mk=(name,cat,sale,buy,stock,code,hsn)=>({id:uid(),type:'product',name,sale,saleTax:'with',buy,buyTax:'without',taxId:g.id,gst:18,unit:'NUMBERS',cat,code,stock,openQty:stock,min:5,atPrice:buy,hsn});
 return{v:2,firmId:fid,firms:[{id:fid,name:'My Store',phone:'',email:'',address:'',gstin:'',state:'',logo:'',sign:'',upi:'',terms:'Thank you for doing business with us!'}],settings:defSettings(),
 parties:[],items:[mk('Protein Powder 1kg','Supplements',5000,4500,10,'38650585118','2106'),mk('Shaker Bottle','Accessories',350,200,25,'10020030040','3924')],
 cats:['Supplements','Accessories','Equipment','Apparel'],units:['NUMBERS|Nos','KILOGRAMS|Kg','GRAMS|Gm','LITRE|Ltr','PACKS|Pac','BOTTLES|Btl','BOX|Box','PAIRS|Pr'].map(s=>({id:uid(),name:s.split('|')[0],short:s.split('|')[1]})),unitConv:[],
 taxes:tx,txns:[],banks:[],bankTx:[],payTypes:['Cash','UPI','Card','Cheque'],expCats:['Rent','Electricity','Salaries','Equipment','Maintenance','Marketing','Water','Other'],stockLog:[],seq:{},audit:[],cheques:{},groups:['Regular','Premium','Corporate']}}
let db;try{db=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
if(!db||db.v!=2)db=seed();
if(!db.settings.prefMig){const D=PREFIXES(),P=db.settings.prefix;for(const k in D)if(!P[k])P[k]=D[k];db.settings.prefMig=true}
if(!db.settings.storeMig){const used=new Set(db.txns.flatMap(t=>(t.lines||[]).map(l=>l.itemId)));db.items=db.items.filter(i=>used.has(i.id)||!(i.planDays>0||i.name=='Personal Training Session'));db.parties.forEach(p=>{if(p.type=='member')p.type='customer'});db.firms.forEach(f=>{if(f.name=='My Gym')f.name='My Store';if(f.terms=='Membership fees are non-refundable and non-transferable.')f.terms='Thank you for doing business with us!'});db.cats=db.cats.filter(c=>!['Memberships','Training'].includes(c)||db.items.some(i=>i.cat==c));db.settings.widgets={low:true};delete db.offer;db.settings.storeMig=true}
/* a shop sells no memberships or gym services: drop those items (bills keep their own copy of name and price) */
if(!db.settings.noGymItems){const gym=['Personal Training Session','Day Pass','Admission Fee'];db.items=db.items.filter(i=>!(i.planDays>0||(i.type=='service'&&gym.includes(i.name))));db.cats=db.cats.filter(c=>!['Memberships','Training'].includes(c)||db.items.some(i=>i.cat==c));delete db.memberships;delete db.attendance;db.settings.noGymItems=true}
if(db.settings.print?.names?.purchase=='Purchase Bill')db.settings.print.names.purchase='Purchase Order';
const S=()=>db.settings;
let _FM=null,save=()=>{_FM=null;try{localStorage.setItem(LS,JSON.stringify(db))}catch(e){}};
const log=m=>{if(S().audit){const by=me(),op=opr();db.audit.push({t:new Date().toISOString(),m:op&&by&&op.id!=by.id?op.name+' (on '+by.name+' login): '+m:by?by.name+': '+m:m});if(db.audit.length>5000)db.audit.shift()}};
const firm=()=>db.firms.find(f=>f.id==db.firmId)||db.firms[0];
const party=id=>db.parties.find(p=>p.id==id);
const item=id=>db.items.find(i=>i.id==id);
const txn=id=>db.txns.find(t=>t.id==id);
const taxOf=id=>db.taxes.find(t=>t.id==id)||db.taxes[0];
const fm=(n,sym=true)=>(sym?S().cur+' ':'')+(+n||0).toLocaleString('en-IN',{minimumFractionDigits:S().dec,maximumFractionDigits:S().dec});
const fq=n=>(+(+n||0).toFixed(S().qtyDec)).toString();
const SIGN={sale:1,salereturn:-1,purchase:-1,purchasereturn:1};
const STK={sale:-1,purchase:1,salereturn:1,purchasereturn:-1};
const MONEYIN={sale:1,purchasereturn:1,payin:1,income:1,salereturn:-1,purchase:-1,payout:-1,expense:-1};
const isDoc=t=>t.type in SIGN;
const moneyOf=t=>isDoc(t)?num(t.paid):['payin','payout','expense','income'].includes(t.type)?num(t.total):0;
/* per-invoice balance for DISPLAY only: payments not linked to an invoice are applied FIFO to the party's oldest open invoices (stored data unchanged) */
const fifo=()=>{if(_FM)return _FM;_FM={};for(const[it,pt]of[['sale','payin'],['purchase','payout']]){const pays={};db.txns.filter(t=>t.type==pt&&t.partyId).forEach(p=>{pays[p.partyId]=(pays[p.partyId]||0)+num(p.total)-sum(p.linked||[],l=>l.amt)});
  for(const pid in pays){let un=pays[pid];if(un<=.005)continue;db.txns.filter(t=>t.type==it&&t.partyId==pid).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:num(a.no)-num(b.no)).forEach(d=>{const out=num(d.total)-recvd(d);if(un>.005&&out>.005){const a=Math.min(out,un);_FM[d.id]=a;un-=a}})}}return _FM};
const recvdD=t=>recvd(t)+(fifo()[t.id]||0);
const recvd=t=>num(t.paid)+sum(db.txns.filter(x=>x.linked&&x.linked.some(l=>l.id==t.id)),x=>x.linked.filter(l=>l.id==t.id).reduce((s,l)=>s+num(l.amt),0));
function pbal(p){let b=(p.openType=='pay'?-1:1)*num(p.opening);
 for(const t of db.txns){if(t.partyId!=p.id)continue;if(isDoc(t))b+=SIGN[t.type]*(num(t.total)-num(t.paid));else if(t.type=='payin')b-=num(t.total);else if(t.type=='payout')b+=num(t.total)}return b}
const wa=(p,text)=>{let d=(p.phone||'').replace(/\D/g,'');if(d.length<=10)d='91'+d;return`https://wa.me/${d}?text=${encodeURIComponent(text)}`};
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]??m);
function modeBalance(name){let b=0,mv=[];
 if(name=='Cash'){}
 const bk=db.banks.find(x=>x.name==name);if(bk){b+=num(bk.opening)}
 db.txns.forEach(t=>{if((t.mode||'Cash')!=name)return;const m=moneyOf(t);if(!m)return;const s=MONEYIN[t.type]||0;if(s)b+=s*m});
 db.bankTx.forEach(x=>{if(x.acct==name)b+=x.in-x.out});return b}

/* ================= ui state / helpers ================= */
const UI={per:'month',from:'',to:'',firm:'all',q:'',f:{},fshow:{},open:{},tab:{},rep:'sale',zoom:1};
const CB=[];const cb=f=>typeof f=='string'?f:'CB['+(CB.push(f)-1)+'](event)';/* menu items pass code as text, buttons pass functions */
const xls=(n,h,r)=>`<span class="xls" onclick="${cb(()=>xlsxOut(n,h,typeof r=='function'?r():r))}">xls</span>`;
function setPer(v){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=(a,b,c)=>iso(new Date(a,b,c));
 const map={today:[today(),today()],week:[addDays(today(),-6),today()],month:[d(y,m,1),d(y,m+1,0)],last:[d(y,m-1,1),d(y,m,0)],quarter:[d(y,Math.floor(m/3)*3,1),d(y,Math.floor(m/3)*3+3,0)],year:[d(y,0,1),d(y,11,31)],all:['2000-01-01','2999-12-31']};
 if(map[v])[UI.from,UI.to]=map[v];UI.per=v}
setPer('month');
const inRange=d=>d>=UI.from&&d<=UI.to;
function filterBar(extra=''){const o=(v,t)=>`<option value="${v}" ${UI.per==v?'selected':''}>${t}</option>`;
 return`<div class="fbar"><b>Filter by :</b><span class="sel"><select onchange="setPer(this.value);render()">${o('today','Today')}${o('week','This Week')}${o('month','This Month')}${o('last','Last Month')}${o('quarter','This Quarter')}${o('year','This Year')}${o('all','All Time')}${o('custom','Custom')}</select>${I('chevD',16)}<span style="border-left:1px solid #b9cdea;height:24px"></span>${I('cal',18)}<input id="df" type="date" value="${UI.from}" onchange="UI.from=this.value;UI.per='custom';render()"> To <input id="dt" type="date" value="${UI.to}" onchange="UI.to=this.value;UI.per='custom';render()"></span>${extra}</div>`}
const inFirm=t=>UI.firm=='all'||!t.firmId||t.firmId==UI.firm;
/* generic table with per-column filters */
function dtable(id,cols,rows,opt={}){
 const F=UI.f[id]||(UI.f[id]={});const show=UI.fshow[id];
 let data=rows.filter(r=>cols.every((c,i)=>!F[i]||String(r.v[i]).toLowerCase().includes(F[i].toLowerCase())));
 if(!data.length&&!opt.keepHead)return`<div class="empty">${opt.empty||'No transactions to show'}</div>`;
 return`<div style="overflow:auto"><table class="tb"><thead><tr>${cols.map((c,i)=>`<th class="${c.r?'r':''}">${c.h}${c.nf?'':` <span onclick="UI.fshow[${js(id)}]=!UI.fshow[${js(id)}];render()">${I('filter',14,F[i]?'act':'')}</span>`}</th>`).join('')}</tr>
 ${show?`<tr class="fr">${cols.map((c,i)=>`<td>${c.nf?'':`<input id="${esc('flt_'+id+'_'+i)}" value="${esc(F[i]||'')}" oninput="UI.f[${js(id)}][${i}]=this.value;render()" placeholder="Filter">`}</td>`).join('')}</tr>`:''}</thead>
 <tbody>${data.map(r=>`<tr ${r.click?`style="cursor:pointer" onclick="${r.click}"`:''} class="${r.cls||''}">${r.h.map((h,i)=>`<td class="${cols[i].r?'r':''}">${h}</td>`).join('')}</tr>`).join('')}</tbody>
 ${opt.foot?`<tfoot><tr>${opt.foot.map((h,i)=>`<td class="${cols[i].r?'r':''}" style="font-weight:600">${h}</td>`).join('')}</tr></tfoot>`:''}</table></div>`}
const row=(v,h,extra={})=>({v,h:h||v.map(x=>esc(x)),...extra});
/* ================= Excel (.xlsx) files: a zip of XML parts, written and read without libraries ================= */
const CRC=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
function zipStore(files){const enc=new TextEncoder(),out=[],dir=[];let off=0;
 const le=(...f)=>{const b=[];for(let i=0;i<f.length;i+=2)for(let k=0;k<f[i];k++)b.push(f[i+1]>>>(8*k)&255);return new Uint8Array(b)};
 for(const [name,text] of files){const n=enc.encode(name),d=enc.encode(text);let c=-1;for(const x of d)c=CRC[(c^x)&255]^(c>>>8);c=(c^-1)>>>0;
  const common=[2,20,2,0x800,2,0,2,0,2,0x21,4,c,4,d.length,4,d.length,2,n.length,2,0];
  out.push(le(4,0x04034b50,...common),n,d);dir.push(le(4,0x02014b50,2,20,...common,2,0,2,0,2,0,4,0,4,off),n);off+=30+n.length+d.length}
 const size=dir.reduce((s,a)=>s+a.length,0);return[...out,...dir,le(4,0x06054b50,2,0,2,0,2,files.length,2,files.length,4,size,4,off,2,0)]}
const xEsc=s=>s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const colName=i=>(i>25?colName((i/26|0)-1):'')+String.fromCharCode(65+i%26);
function xlsxParts(name,head,rows){const all=[head,...rows],clean=v=>String(v??'').replace(/<[^>]*>/g,'');
 const cell=(v,r,c)=>{const ref=colName(c)+(r+1),s=clean(v);
  if(r&&typeof v=='number'&&isFinite(v))return`<c r="${ref}"><v>${v}</v></c>`;
  if(r&&/^\d{4}-\d\d-\d\d$/.test(s))return`<c r="${ref}" s="2"><v>${Date.parse(s)/864e5+25569}</v></c>`;
  return`<c r="${ref}" t="inlineStr"${r?'':' s="1"'}><is><t xml:space="preserve">${xEsc(s)}</t></is></c>`};
 const widths=head.map((_,c)=>Math.min(50,Math.max(10,...all.map(r=>clean(r[c]).length+3))));
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/',T='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const rel=(id,type,to)=>`<Relationship Id="${id}" Type="${R}/${type}" Target="${to}"/>`;
 return[['[Content_Types].xml',`${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`],
 ['_rels/.rels',`${X}<Relationships xmlns="${P}relationships">${rel('rId1','officeDocument','xl/workbook.xml')}</Relationships>`],
 ['xl/workbook.xml',`${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${xEsc(name.replace(/[\[\]:*?\/\\]/g,' ').slice(0,31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',`${X}<Relationships xmlns="${P}relationships">${rel('rId1','worksheet','worksheets/sheet1.xml')}${rel('rId2','styles','styles.xml')}</Relationships>`],
 ['xl/styles.xml',`${X}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" applyFont="1"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>`],
 ['xl/worksheets/sheet1.xml',`${X}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${all.map((r,i)=>`<row r="${i+1}">${r.map((v,c)=>cell(v,i,c)).join('')}</row>`).join('')}</sheetData></worksheet>`]]}
function xlsxOut(name,head,rows){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(zipStore(xlsxParts(name,head,rows)),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name.replace(/\W+/g,'_')+'.xlsx';a.click()}
/* first sheet of an .xlsx file as rows of text */
async function xlsxRows(buf){const v=new DataView(buf),parts={};let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw new Error('not a zip');
 for(let n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);n--;){const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),local=v.getUint32(p+42,true),name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl));
  const start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),data=new Blob([new Uint8Array(buf,start,size)]);
  parts[name]=()=>method?new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():data.text();p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 const xml=async n=>new DOMParser().parseFromString(await parts[n](),'application/xml'),tags=(el,t)=>[...el.getElementsByTagName(t)],text=el=>tags(el,'t').map(t=>t.textContent).join('');
 const shared=parts['xl/sharedStrings.xml']?tags(await xml('xl/sharedStrings.xml'),'si').map(text):[];
 const sheet=Object.keys(parts).filter(n=>/^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort()[0];
 return tags(await xml(sheet),'row').map(r=>{const out=[];tags(r,'c').forEach((c,i)=>{const col=(c.getAttribute('r')||'').replace(/\d/g,''),at=col?[...col].reduce((s,ch)=>s*26+ch.charCodeAt(0)-64,0)-1:i,t=c.getAttribute('t'),val=c.getElementsByTagName('v')[0]?.textContent??'';
   out[at]=t=='s'?shared[+val]:t=='inlineStr'?text(c):t||val===''?val:String(Number(val))});return Array.from(out,x=>x??'')}).filter(r=>r.some(x=>x!==''))}
function csvParse(t){const out=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==','){r.push(c);c=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;r.push(c);c='';if(r.some(x=>x!==''))out.push(r);r=[]}else c+=ch}
 if(c!==''||r.length){r.push(c);out.push(r)}return out}
/* popups */
function dd(el,html,w){const z=+document.body.style.zoom||1,b=el.getBoundingClientRect(),r={left:b.left/z,top:b.top/z,bottom:b.bottom/z,width:b.width/z},vw=innerWidth/z,vh=innerHeight/z,d=$('dd');d.innerHTML=html;d.style.cssText=`display:block;left:${Math.min(r.left,vw-(w||280)-10)}px;top:${r.bottom+2}px;min-width:${Math.max(r.width,w||200)}px`;if(r.bottom+340>vh)d.style.top=Math.max(4,r.top-Math.min(340,d.scrollHeight)-2)+'px'}
const ddClose=()=>{$('dd').style.display='none'};
document.addEventListener('mousedown',e=>{if(!e.target.closest('#dd')&&!e.target.closest('[data-dd]'))ddClose()});
function menu(el,items){dd(el,items.filter(Boolean).map(([t,f])=>`<div class="di" onmousedown="ddClose();${cb(f)}">${t}</div>`).join(''),190)}
function modal(title,body,foot,cls=''){$('modal').innerHTML=`<div class="mbox ${cls}"><div class="mh"><span>${title}</span><span class="sp"></span><button class="ib" onclick="closeModal()">${I('x',22)}</button></div><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div>`;$('modal').classList.add('show')}
const closeModal=()=>{$('modal').classList.remove('show');$('modal').innerHTML=''};
function toast(m,err){const d=document.createElement('div');if(err){d.className='err';d.innerHTML=I('info',24)+`<span>${esc(m)}</span>`}else d.textContent=m;$('toast').append(d);setTimeout(()=>d.remove(),3400)}
const ask=(msg,fn)=>modal('Confirm',`<p style="font-size:16px">${msg}</p>`,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn r" onclick="closeModal();${cb(fn)}">Yes, continue</button>`,'s');
const printPage=()=>{$("printArea").innerHTML="<div class=\"pv\" style=\"padding:6mm\">"+$("page").innerHTML+"</div>";window.print()};
const js=s=>esc(JSON.stringify(String(s??'')));
const fv=id=>{const e=$(id);return e?e.value:''};
const fc=id=>{const e=$(id);return e?e.checked:false};
const fld=(id,label,val='',type='text',x='')=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(val)}" ${x}></div>`;
const sel=(id,label,opts,val,x='')=>`<div class="fld"><label for="${id}">${label}</label><select id="${id}" ${x}>${opts.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${esc(v)}" ${v==val?'selected':''}>${esc(t)}</option>`}).join('')}</select></div>`;
const opts=(arr,val)=>arr.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${esc(v)}" ${v==val?'selected':''}>${esc(t)}</option>`}).join('');
function fileData(accept,cb2){const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>cb2(r.result,f.name);r.readAsDataURL(f)};i.click()}
function fileText(accept,cb2){const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>cb2(r.result,f.name);r.readAsText(f)};i.click()}
function getPath(o,p){return p.split('.').reduce((a,k)=>a&&a[k],o)}
function setPath(o,p,v){const k=p.split('.');const l=k.pop();const t=k.reduce((a,x)=>a[x],o);t[l]=v}

/* ================= navigation / shell ================= */
const NAV=()=>{const s=S();return[
 {id:'home',ic:'home',t:'Home'},
 {id:'items',ic:'bag',t:'Items',plus:'item',go:'items'},
 {id:'sale',ic:'file',t:'Sale',sub:[['sale','Sale Invoices','sale'],s.modEstimate&&['estimate','Estimate/ Quotation','estimate'],['payin','Payment-In','payin'],['salereturn','Sale Return/ Credit Note','salereturn'],['pos','POS']].filter(Boolean)},
 {id:'purchase',ic:'cart',t:'Purchase & Expense',sub:[['purchase','Purchase Order','purchase'],['payout','Payment-Out','payout'],['expense','Expenses','expense'],/* orders saved before purchase orders added stock: kept until each is received */db.txns.some(t=>t.type=='purchaseorder'&&t.status!='converted')&&['purchaseorder','Old Orders (not received)'],['purchasereturn','Purchase Return/ Debit Note','purchasereturn']].filter(Boolean)},
 {id:'cash',ic:'bank',t:'Cash & Bank',sub:[['banks','Bank Accounts'],['cashinhand','Cash In Hand'],['cheques','Cheques']]},
 {id:'reports',ic:'chart',t:'Reports',go:'reports'},
 {id:'sync',ic:'sync',t:'Sync, Share & Backup',sub:[['backup','Backup & Restore'],['backup/auto','Auto Backup'],['backup/audit','Audit Trail']]},
 {id:'util',ic:'tool',t:'Utilities',sub:[['utilities','Import Items'],['utilities/barcode','Barcode Generator'],['utilities/bulk','Update Items In Bulk'],['utilities/parties','Import Parties']]},
 {id:'users',ic:'user',t:'Users'},
 {id:'settings',ic:'gear',t:'Settings',go:'settings'}]};
const route=()=>{const [,pg='home',a,b]=location.hash.slice(1).split('/');return{pg,a,b,full:location.hash.slice(2)}};
const PLUS={party:()=>partyForm(),item:()=>itemForm(),sale:()=>newTxn('sale'),estimate:()=>newTxn('estimate'),proforma:()=>newTxn('proforma'),payin:()=>payForm('payin'),saleorder:()=>newTxn('saleorder'),challan:()=>newTxn('challan'),salereturn:()=>newTxn('salereturn'),purchase:()=>newTxn('purchase'),payout:()=>payForm('payout'),expense:()=>payForm('expense'),purchaseorder:()=>newTxn('purchaseorder'),purchasereturn:()=>newTxn('purchasereturn')};
function nav(h){if(location.hash=='#/'+h)render();else location.hash='#/'+h}
const R={};
let KEEP=null,LASTR={key:'',pg:''};
function render(){
 const ae=document.activeElement;KEEP=ae&&ae.id&&ae.tagName=='INPUT'?{id:ae.id,s:ae.selectionStart,e:ae.selectionEnd}:null;
 CB.length=0;_FM=null;const r=route();
 /* keep scroll position when the same screen is redrawn */
 const key=r.pg+'/'+(r.a||''),keep=(sel,same)=>{const e=document.querySelector(sel);return same&&e?[sel,e.scrollTop]:null};
 const SC=[keep('#page',key==LASTR.key),keep('.set .sc',key==LASTR.key),keep('.lp',r.pg==LASTR.pg),keep('.rl',r.pg==LASTR.pg),keep('.set .sn',r.pg==LASTR.pg),keep('#side',true)].filter(Boolean);LASTR={key,pg:r.pg};
 superMig();applyZoom();
 if(!me()||needStaff()){['appbar','side','hdr','page'].forEach(i=>$(i).innerHTML='');showLogin();return}
 $('lockscr')?.remove();document.body.classList.toggle('staff',!isAdmin());
 if(r.pg!='home'&&!allowed(r.pg,r.a)){nav('home');return}
 const pg=r.pg;const full=pg=='settings'||pg=='pos';
 shell(r);
 const fn=R[pg]||R.home;$('page').innerHTML=fn(r.a,r.b);
 if(R['after_'+pg])R['after_'+pg](r.a,r.b);
 if(KEEP){const e=$(KEEP.id);if(e){e.focus();try{e.setSelectionRange(KEEP.s,KEEP.e)}catch(x){}}}
 SC.forEach(([sel,y])=>{const e=document.querySelector(sel);if(e)e.scrollTop=y});
}
function shell(r){
 $('appbar').innerHTML=`<button id="burger" aria-label="Open menu">☰</button><span class="logo">${I('dumb',20)} GymDesk</span>${isAdmin()?`<span onclick="menu(this,[['Edit business profile','nav(\\'settings\\')'],['Backup now','backupNow()']])" data-dd>Company</span>`:''}<span onclick="helpModal()">Help</span><span onclick="modal('Versions','<p><b>GymDesk 2.0</b></p><p>Billing and stock for your store. Data is stored in this browser; use Backup regularly.</p>','','s')">Versions</span><span onclick="shortcuts()">Shortcuts</span><span onclick="location.reload()">${I('sync',16)}</span><span class="sp"></span><span class="barout" onclick="logout()">${esc(me().name)} · <b>Log out</b></span>`;
 const cur=r.pg=='sale'||r.pg=='purchase'?r.pg:r.pg;const adm=isAdmin(),N=NAV().map(n=>adm||!n.sub?n:{...n,sub:n.sub.filter(s=>allowed(...s[0].split('/')))}).filter(n=>adm||(n.sub?n.sub.length:allowed(n.go||n.id)));
 let h=`<div class="omni" onclick="omni()">Open Anything (Ctrl+F)</div>`;
 N.forEach(n=>{
  if(n.sub){const open=UI.open[n.id]||n.sub.some(s=>s[0].split('/')[0]==r.pg&&(r.pg!='parties'||true)&&s[0]==r.full.split('/').slice(0,s[0].split('/').length).join('/'));
   h+=`<div class="nv grp ${open&&n.sub.some(s=>s[0]==r.pg)?'on':''}" onclick="UI.open['${n.id}']=!${open};render()">${I(n.ic,22)}<span>${n.t}</span><span class="sp"></span>${I(open?'chevU':'chevD',16)}</div>`;
   if(open)n.sub.forEach(s=>{const act=s[0]==r.pg||s[0]==r.pg+'/'+r.a;h+=`<div class="nv sub ${act?'on':''}" onclick="nav('${s[0]}')"><span>${s[1]}</span><span class="sp"></span>${s[2]?`<span class="pl" onclick="event.stopPropagation();PLUS['${s[2]}']()">${I('plus',18)}</span>`:''}</div>`});
  }else h+=`<div class="nv ${r.pg==n.id?'on':''}" onclick="nav('${n.go||n.id}')">${I(n.ic,22)}<span>${n.t}</span><span class="sp"></span>${n.plus&&can('stock')?`<span class="pl" onclick="event.stopPropagation();PLUS['${n.plus}']()">${I('plus',18)}</span>`:''}</div>`});
 h+=`<div class="foot"><div class="firm"><i>${esc(firm().name[0]||'G').toUpperCase()}</i><span style="flex:1">${esc(firm().name)}</span></div><div class="who">${I('user',16)}<span>${esc(me().name)}${opr()?' · '+esc(opr().name):''}</span></div><div class="who">${me().role=='admin'&&db.users.some(u=>u.role=='staff')?'<a onclick="changeStaff()">Change staff</a>':''}<a onclick="nav('account')">My Account</a><a onclick="logout()">Log out</a></div></div>`;
 $('side').innerHTML=h;
 $('hdr').innerHTML=`<div class="biz"><b></b><input id="bizname" ${isAdmin()?'':'readonly'} placeholder="Enter Business Name" value="${firm().name=='My Store'?'':esc(firm().name)}" onchange="firm().name=this.value.trim()||'My Store';save();render()"></div>
 <button class="pill p-red" onclick="newTxn('sale')">${I('plus',18)} Add Sale</button><button class="pill p-blue ${can('purchase')?'':'adm'}" onclick="newTxn('purchase')">${I('plus',18)} Add Purchase Order</button>
 <button class="round" data-dd onclick="menu(this,[can('stock')&&['Add Item','itemForm()'],['Payment-In','payForm(\\'payin\\')'],can('purchase')&&['Payment-Out','payForm(\\'payout\\')'],can('purchase')&&['Add Expense','payForm(\\'expense\\')'],['POS Bill','nav(\\'pos\\')']])">${I('plus',22)}</button><span style="border-left:1px solid #ddd;height:26px"></span>
 <button class="ib adm" data-dd onclick="menu(this,[['Settings','nav(\\'settings\\')'],['Backup now','backupNow()']])">${I('dots',22)}</button>`;
}
function omni(){modal('Open Anything',`<input id="om" placeholder="Search parties, items, invoices, pages…" oninput="omniGo(this.value)" autofocus><div id="omr" style="margin-top:10px"></div>`,'');setTimeout(()=>$('om')&&$('om').focus(),50)}
function omniOpen(h){closeModal();const m=h.match(/^(payin|payout|expense|income)\/edit\/(.+)$/);if(m)payForm(m[1],m[2]);else nav(h)}
function omniGo(q){q=q.toLowerCase();if(!q){$('omr').innerHTML='';return}const res=[];
 [['Home','home'],['Items','items'],['Sale Invoices','sale'],['POS','pos'],['Purchase Order','purchase'],['Reports','reports'],['Settings','settings'],['Expenses','expense'],['Bank Accounts','banks']].forEach(([t,h])=>t.toLowerCase().includes(q)&&res.push([t,'Page',h]));
 db.parties.filter(p=>p.name.toLowerCase().includes(q)||(p.phone||'').includes(q)).slice(0,6).forEach(p=>res.push([p.name,'Party','parties/'+p.id]));
 db.items.filter(i=>i.name.toLowerCase().includes(q)||(i.code||'').includes(q)).slice(0,6).forEach(i=>res.push([i.name,'Item','items/'+i.id]));
 db.txns.filter(t=>(t.partyName||t.cat||'').toLowerCase().includes(q)||noOf(t).toLowerCase().includes(q)).slice(0,6).forEach(t=>res.push([`${TYPES[t.type].s} ${noOf(t)} – ${t.partyName||t.cat||''}`,'Txn',t.type+'/edit/'+t.id]));
 $('omr').innerHTML=res.map(([t,k,h])=>`<div class="di" style="padding:10px 4px;cursor:pointer;display:flex;justify-content:space-between;border-bottom:1px solid #eee" onclick="omniOpen('${h}')"><span>${esc(t)}</span><span class="mute">${k}</span></div>`).join('')||'<div class="empty">No results</div>'}
const SC=[['Ctrl+F','Open anything'],['Alt+N','New bill (POS)'],['Alt+W','Close bill tab'],['Ctrl+P','Save & print (POS)'],['Ctrl+M','Other / credit payments (POS)'],['Ctrl+F (POS)','Full breakup'],['F2','Change quantity'],['F3','Item discount'],['F4','Remove item'],['F6','Change unit'],['F8','Additional charges'],['F9','Bill discount'],['F10','Loyalty points'],['F11','Search customer'],['F12','Remarks'],['Esc','Close dialog']];
function shortcuts(){modal('Shortcuts',`<table class="tb">${SC.map(s=>`<tr><td><b>${s[0]}</b></td><td>${s[1]}</td></tr>`).join('')}</table>`,'','s')}
function helpModal(){modal('Help',`<p><b>Getting started</b></p><ol><li>Settings → set your store name, GST and printing.</li><li>Items → add your products and opening stock.</li><li>Sale or POS → make a bill; add a new customer from the customer box.</li><li>Purchase → add stock; add a new supplier from the party box.</li></ol><p class="mute">Back up your data regularly from Sync, Share &amp; Backup.</p>`,'','s')}
/* ================= users and login ================= */
/* ponytail: logins are checked in the browser, so they keep honest staff to their screens but do not protect the data from someone with access to the computer; a server with a database is needed for that */
const me=()=>(db.users||[]).find(u=>u.id==sessionStorage.getItem('gd.uid'));
const isSuper=()=>me()?.role=='super';
const isAdmin=()=>isSuper()||me()?.role=='admin';
/* the staff member working under the shared admin login, for the audit trail ('?' = still to sign in) */
const opr=()=>(db.users||[]).find(u=>u.id==sessionStorage.getItem('gd.op'));
const needStaff=()=>me()?.role=='admin'&&sessionStorage.getItem('gd.op')=='?';
const ROLE={super:'Super Admin',admin:'Admin',staff:'Staff'};
/* accounts made before there was a super admin: the first admin becomes it */
const superMig=()=>{const L=db.users||[];if(L.length&&!L.some(u=>u.role=='super')){const a=L.find(u=>u.role=='admin');if(a){a.role='super';save()}}};
const STAFF=['home','items','parties','sale','estimate','proforma','payin','saleorder','challan','salereturn','pos','account'];
/* extra roles the admin can tick for a staff member, each opening more screens; settings, users, backup and audit stay admin only */
const PERMS={purchase:['Purchases & expenses',['purchase','purchaseorder','purchasereturn','payout','expense']],stock:['Add & change items and stock',[]],cash:['Cash & bank',['banks','cashinhand','cheques']],reports:['Reports',['reports']],delete:['Delete bills, items & customers',[]],tools:['Utilities (import, barcodes, bulk update)',['utilities']]};
const can=k=>isAdmin()||!!me()?.perms?.includes(k);
const allowed=(pg,a)=>isAdmin()||STAFF.includes(pg)||!(pg=='utilities'&&a=='biz')&&Object.keys(PERMS).some(k=>can(k)&&PERMS[k][1].includes(pg));
const pwHash=async(pw,salt)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+pw)))].map(b=>b.toString(16).padStart(2,'0')).join('');
function showLogin(){if($('lockscr'))return;const mode=!(db.users||[]).length?'first':needStaff()?'staff':'login',d=document.createElement('div');d.className='lock';d.id='lockscr';
 const inp=(id,label,type='text')=>`<input id="${id}" type="${type}" placeholder="${label}" aria-label="${label}" autocomplete="off" required>`;
 const title={first:'Create super admin',staff:'Staff sign-in',login:'Log in'}[mode],go={first:'Create account',staff:'Continue',login:'Log in'}[mode],fn={first:'firstAdmin()',staff:'staffSignIn()',login:'login()'}[mode];
 d.innerHTML=`<div>${I('lock',40)}<h3>${title}</h3>${mode=='staff'?'<p class="mute">Admin is logged in. Enter your own staff username and password.</p>':''}<form onsubmit="event.preventDefault();${fn}">${mode=='first'?inp('lg_name','Your name'):''}${inp('lg_user','Username')}${inp('lg_pw','Password','password')}${mode=='first'?inp('lg_pw2','Repeat password','password'):''}<button class="btn b" type="submit">${go}</button></form>${mode=='staff'?'<p><a onclick="logout()" style="cursor:pointer">Log out</a></p>':''}</div>`;
 document.body.append(d);setTimeout(()=>d.querySelector('input').focus(),50)}
function signIn(u){sessionStorage.setItem('gd.uid',u.id);$('lockscr')?.remove();
 if(u.role=='admin'&&db.users.some(x=>x.role=='staff')){sessionStorage.setItem('gd.op','?');return render()}
 sessionStorage.removeItem('gd.op');log('Logged in');save();nav('home');autoBackup()}
async function firstAdmin(){const name=fv('lg_name').trim(),user=fv('lg_user').trim(),pw=fv('lg_pw');
 if(!name||!user)return toast('Enter your name and a username',1);if(pw.length<4)return toast('Password needs at least 4 characters',1);if(pw!=fv('lg_pw2'))return toast('The two passwords do not match',1);
 const salt=uid(),u={id:uid(),name,user,role:'super',salt,hash:await pwHash(pw,salt)};db.users=[u];signIn(u)}
async function checkLogin(){const user=fv('lg_user').trim().toLowerCase(),u=(db.users||[]).find(u=>u.user.toLowerCase()==user);
 return u&&u.hash==await pwHash(fv('lg_pw'),u.salt)?u:null}
async function login(){const u=await checkLogin();if(!u)return toast('Wrong username or password',1);signIn(u)}
async function staffSignIn(){const u=await checkLogin();if(!u||u.role!='staff')return toast('Wrong staff username or password',1);
 sessionStorage.setItem('gd.op',u.id);$('lockscr')?.remove();log('Staff signed in');save();nav('home');autoBackup()}
function changeStaff(){closeModal();ddClose();sessionStorage.setItem('gd.op','?');render()}
function logout(){sessionStorage.removeItem('gd.uid');sessionStorage.removeItem('gd.op');localStorage.setItem('gd.logout',Date.now());location.hash='#/home';location.reload()}
const canEdit=u=>isSuper()||u.role=='staff'||u.id==me().id;
/* roles the logged-in person may give this account */
const rolesFor=u=>u&&u.role!='staff'?[u.role]:isSuper()&&!db.users.some(x=>x.role=='admin')?['staff','admin']:['staff'];
R.users=()=>`<div class="box" style="margin-top:6px"><div class="toolbar"><h2>Users</h2><button class="btn o" onclick="userForm()">${I('plus',16)} Add User</button></div><table class="tb"><thead><tr><th>Name</th><th>Username</th><th>Role</th><th></th></tr></thead><tbody>${(db.users||[]).filter(u=>isSuper()||u.role!='super').map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.user)}</td><td>${ROLE[u.role]}${u.perms?.length?`<div class="mute">+ ${u.perms.map(k=>PERMS[k]?.[0]).join(', ')}</div>`:''}</td><td class="r">${canEdit(u)?`<button class="btn sm" onclick="userForm('${u.id}')">Edit</button> `:''}${canEdit(u)&&u.role!='super'&&u.id!=me().id?`<button class="btn sm dn" onclick="delUser('${u.id}')">Delete</button>`:''}</td></tr>`).join('')}</tbody></table><p class="mute">${isSuper()?'There is one Super Admin and one Admin.':'There is one Admin.'} After the Admin logs in, a staff member signs in so the audit trail shows who did what. Staff can make sales, take payments and look up items and customers; edit a staff user to give extra roles.</p></div>`;
function userForm(id){const u=(db.users||[]).find(u=>u.id==id);if(u&&!canEdit(u))return toast('Only the Super Admin can edit this user',1);
 modal(id?'Edit User':'Add User',`<div class="fg">${fld('us_name','Name *',u?.name||'')}${fld('us_user','Username *',u?.user||'','text','autocomplete="off"')}${fld('us_pw',id?'New password (blank keeps the old one)':'Password *','','password','autocomplete="new-password"')}${sel('us_role','Role',rolesFor(u).map(r=>[r,ROLE[r]]),u?.role||'staff')}${!u||u.role=='staff'?`<div class="full"><label>Extra roles for staff (sales and POS are always included)</label>${Object.entries(PERMS).map(([k,[n]])=>`<label class="chk"><input type="checkbox" class="us_perm" value="${k}" ${u?.perms?.includes(k)?'checked':''}> ${n}</label>`).join('')}</div>`:''}</div>`,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn b" onclick="saveUser('${id||''}')">Save</button>`,'s')}
async function saveUser(id){const old=(db.users||[]).find(u=>u.id==id),name=fv('us_name').trim(),user=fv('us_user').trim(),pw=fv('us_pw'),role=fv('us_role');
 if(!isAdmin()||old&&!canEdit(old)||!rolesFor(old).includes(role))return toast('You are not allowed to make this change',1);
 if(!name||!user)return toast('Enter a name and a username',1);
 if(db.users.some(u=>u.id!=id&&u.user.toLowerCase()==user.toLowerCase()))return toast('That username is already used',1);
 if((!old||pw)&&pw.length<4)return toast('Password needs at least 4 characters',1);
 const u={...(old||{id:uid()}),name,user,role,perms:role=='staff'?[...document.querySelectorAll('.us_perm:checked')].map(e=>e.value):[]};if(pw){u.salt=uid();u.hash=await pwHash(pw,u.salt)}
 if(old)Object.assign(db.users.find(x=>x.id==id),u);else db.users.push(u);log((old?'Edited':'Added')+' user '+user);save();closeModal();render();toast('User saved')}
function delUser(id){const u=db.users.find(u=>u.id==id);if(!u||u.id==me().id||u.role=='super'||!canEdit(u))return;ask('Delete the user "'+esc(u.name)+'"? They will no longer be able to log in.',()=>{db.users=db.users.filter(x=>x.id!=id);log('Deleted user '+u.user);save();render()})}
/* my account: screen zoom and password of the person working */
const who=()=>opr()||me();
const applyZoom=()=>{const z=me()&&!needStaff()&&innerWidth>1000?(who().zoom||75)/100:1;document.body.style.zoom=z;document.documentElement.style.setProperty('--z',z)};
function setZoom(v){who().zoom=+v;save();render()}
R.account=()=>`<div class="box" style="margin-top:6px;max-width:520px"><h2 style="margin-top:0">My Account</h2><p><b>${esc(who().name)}</b> <span class="mute">(${esc(who().user)} · ${ROLE[who().role]})</span></p>
 <div class="fld"><label for="ac_zoom">Screen zoom (computer screens)</label><select id="ac_zoom" onchange="setZoom(this.value)">${[50,60,70,75,80,90,100,110,125].map(z=>`<option value="${z}" ${z==(who().zoom||75)?'selected':''}>${z}%</option>`).join('')}</select></div>
 <h3>Change password</h3><form onsubmit="event.preventDefault();changePw()" style="display:grid;gap:10px">${fld('ac_old','Current password','','password','autocomplete="current-password" required')}${fld('ac_new','New password','','password','autocomplete="new-password" required')}${fld('ac_new2','Repeat new password','','password','autocomplete="new-password" required')}<button class="btn b" type="submit">Change password</button></form></div>`;
async function changePw(){const u=who(),pw=fv('ac_new');
 if(u.hash!=await pwHash(fv('ac_old'),u.salt))return toast('Current password is wrong',1);if(pw.length<4)return toast('Password needs at least 4 characters',1);if(pw!=fv('ac_new2'))return toast('The two new passwords do not match',1);
 u.salt=uid();u.hash=await pwHash(pw,u.salt);log('Changed own password');save();render();toast('Password changed')}
/* admin-only actions: staff get a message instead */
function guardStaff(){const no=()=>toast('You do not have permission for this. Ask the admin.',1);
 const need={stock:['itemForm','adjustForm','setActive','catForm','unitForm','unitConv','delUnit'],delete:['delTxn','delParty','delItem'],admin:['delTax','backupNow','userForm','delUser']};
 for(const k in need)need[k].forEach(n=>{const f=window[n];if(f)window[n]=(...a)=>can(k)?f(...a):no()});
 const pf=window.payForm;window.payForm=(type,...a)=>type=='payin'||can(type=='payout'||type=='expense'?'purchase':'admin')?pf(type,...a):no()}
const autoBackup=()=>{if(isAdmin()&&S().autoBackup&&S().lastBackupDay!=today())setTimeout(()=>backupNow(),1500)};
/* backup */
function backupNow(){db.settings.lastBackup=new Date().toLocaleString();db.settings.lastBackupDay=today();save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`gymdesk-backup-${today()}.json`;a.click();toast('Backup downloaded');if(route().pg=='backup'||route().pg=='settings')render()}
function boot(){
 if(!location.hash)location.hash='#/home';
 addEventListener('hashchange',render);
 /* phone menu: the button toggles it; picking a page or tapping outside closes it (groups just expand) */
 addEventListener('click',e=>{const side=$('side');if(e.target.closest('#burger,#bmenu'))side.classList.toggle('open');else if(!e.target.closest('#side')||e.target.closest('.nv:not(.grp),.omni,.firm'))side.classList.remove('open')},true);
 addEventListener('keydown',e=>{
  if($('lockscr'))return;/* no shortcuts behind the passcode screen */
  if(e.key=='Escape'){closeModal();ddClose();if($('prev').classList.contains('show'))closePrev()}
  if(e.ctrlKey&&e.key.toLowerCase()=='f'&&route().pg!='pos'){e.preventDefault();if(!$('modal').classList.contains('show'))omni()}/* never replace an open form */
  if(route().pg=='pos'&&R.posKey)R.posKey(e)});
 addEventListener('resize',applyZoom);
 /* other open windows: pick up their saved data so none overwrites another; logging out logs out all */
 addEventListener('storage',e=>{if(e.key=='gd.logout'){sessionStorage.removeItem('gd.uid');sessionStorage.removeItem('gd.op');location.reload()}else if(e.key==LS&&e.newValue){db=JSON.parse(e.newValue);_FM=null;render()}});
 /* browsers allow full screen only after a click or key press, so ask on the first one (and again after Esc) */
 addEventListener('click',e=>{if(!phone()&&!document.fullscreenElement&&!e.target.closest('input,select,label,[onclick*="hare"]'))document.documentElement.requestFullscreen?.().catch(()=>{})});
 guardStaff();render();autoBackup()
}

/* ---------- phone layout: bottom bar, and tables shown as cards ---------- */
const phone=()=>innerWidth<=700;
function phoneUI(){
 let nb=$('bnav');if(!nb){nb=document.createElement('nav');nb.id='bnav';document.body.append(nb)}
 const pg=route().pg;document.body.dataset.pg=pg;
 $('appbar').dataset.t={home:'GymDesk',items:'Items',sale:'Sales',pos:'New Bill',purchase:'Purchases',expense:'Expenses',reports:'Reports',users:'Users',settings:'Settings',banks:'Bank Accounts'}[pg]||'GymDesk';
 const h=$('side').innerHTML?[['home','home','Home'],['sale','rcpt','Bills'],['pos','plus','New Bill'],['items',NAV().find(n=>n.id=='items').ic,'Items']].filter(x=>x[0]=='home'||allowed(x[0])).map(([p,ic,t])=>`<button class="${p==pg?'on':''} ${p=='pos'?'main':''}" onclick="nav('${p}')">${I(ic,22)}<span>${t}</span></button>`).join('')+`<button id="bmenu"><b>☰</b><span>Menu</span></button>`:'';
 if(nb.dataset.h!==h){nb.dataset.h=h;nb.innerHTML=h}
 if(!phone())return;
 /* each cell is labelled with its column heading so a row can be read as a card */
 for(const t of document.querySelectorAll('table.tb,table.ftb')){const head=t.tHead&&t.tHead.rows;if(!head)continue;
  const names=[];for(const th of head[0].cells){const n=th.innerText.split('\n')[0].trim();if(th.colSpan==2)names.push(n+' %',n+' amount');else names.push(n)}
  if(t.classList.contains('tb')){if(names.length<4)continue;t.classList.add('cards')}
  for(const tr of t.tBodies[0]?t.tBodies[0].rows:[])[...tr.cells].forEach((td,i)=>{if(tr.cells.length>1&&!td.dataset.l)td.dataset.l=names[i]||''})}
 if(pg=='pos')for(const b of document.querySelectorAll('#page *'))for(const n of b.childNodes)if(n.nodeType==3&&/\[(F\d+|(Alt|Ctrl)\+\w)\]|^Alt\+W$/.test(n.textContent))n.textContent=n.textContent.replace(/\s*\[(F\d+|(Alt|Ctrl)\+\w)\]|^Alt\+W$/g,'')
}
new MutationObserver(()=>{if($('side'))phoneUI()}).observe(document.body,{childList:true,subtree:true});
