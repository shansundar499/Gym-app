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
 names:{sale:'Tax Invoice',estimate:'Estimate',proforma:'Proforma Invoice',saleorder:'Sale Order',challan:'Delivery Challan',salereturn:'Credit Note',purchase:'Purchase Bill',purchaseorder:'Purchase Order',purchasereturn:'Debit Note',payin:'Payment Receipt',payout:'Payment Voucher',expense:'Expense'}});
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
 svcOn:true,svcDays:7,svcMsg:'Hi {name}, your {plan} membership at {firm} expires on {date}. Renew now to keep training!',svcDue:true,
 acct:true,journal:true,gstrErr:true,multiCur:false,
 msgVia:'wa',msgParty:true,msgUpdate:false,msgSelf:false,msgLink:true,msgBal:false,msgPay:false,msgHead:'Thanks for your purchase with us!!',msgFoot:'',autoMsg:{sale:true,purchase:true,salereturn:true,purchasereturn:true,payin:true,payout:true,saleorder:true,purchaseorder:false,estimate:false,proforma:false,challan:false,cancel:true},
 print:defPrint(),widgets:{expiring:true,checkin:true,low:false},billing:'Cash'}}
const TAXES=()=>[['None',0],['GST@0%',0],['GST@0.25%',.25],['GST@3%',3],['GST@5%',5],['GST@12%',12],['GST@18%',18],['GST@28%',28],['IGST@18%',18]].map(([name,rate])=>({id:uid(),name,rate}));
function seed(){
 const fid=uid(),tx=TAXES(),g=tx.find(t=>t.name=='GST@18%'),mk=(n,d,p)=>({id:uid(),type:'service',name:n,planDays:d,sale:p,saleTax:'without',buy:0,taxId:g.id,gst:18,unit:'MONTHS',cat:'Memberships',code:'',stock:0,min:0,hsn:'999723'});
 return{v:2,firmId:fid,firms:[{id:fid,name:'My Gym',phone:'',email:'',address:'',gstin:'',state:'',logo:'',sign:'',upi:'',terms:'Membership fees are non-refundable and non-transferable.'}],settings:defSettings(),
 parties:[],items:[mk('Monthly Membership',30,1500),mk('Quarterly Membership',90,4000),mk('Half-yearly Membership',180,7000),mk('Annual Membership',365,12000),
  {id:uid(),type:'service',name:'Personal Training Session',planDays:0,sale:500,saleTax:'without',buy:0,taxId:g.id,gst:18,unit:'SESSION',cat:'Training',code:'',stock:0,min:0,hsn:'999723'},
  {id:uid(),type:'product',name:'Protein Powder 1kg',planDays:0,sale:5000,saleTax:'with',buy:4500,buyTax:'without',taxId:g.id,gst:18,unit:'NUMBERS',cat:'Supplements',code:'38650585118',stock:10,openQty:10,min:3,atPrice:4500,hsn:'2106'},
  {id:uid(),type:'product',name:'Shaker Bottle',planDays:0,sale:350,saleTax:'without',buy:200,taxId:g.id,gst:18,unit:'NUMBERS',cat:'Accessories',code:'10020030040',stock:25,openQty:25,min:5,atPrice:200,hsn:'3924'}],
 cats:['Memberships','Training','Supplements','Accessories'],units:['NUMBERS|Nos','KILOGRAMS|Kg','GRAMS|Gm','LITRE|Ltr','PACKS|Pac','BOTTLES|Btl','BOX|Box','MONTHS|Mth','DAYS|Day','SESSION|Ses'].map(s=>({id:uid(),name:s.split('|')[0],short:s.split('|')[1]})),unitConv:[],
 taxes:tx,txns:[],banks:[],bankTx:[],payTypes:['Cash','UPI','Card','Cheque'],expCats:['Rent','Electricity','Salaries','Equipment','Maintenance','Marketing','Water','Other'],memberships:[],attendance:[],stockLog:[],seq:{},audit:[],cheques:{},groups:['Regular','Premium','Corporate']}}
let db;try{db=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
if(!db||db.v!=2)db=seed();
if(!db.settings.prefMig){const D=PREFIXES(),P=db.settings.prefix;for(const k in D)if(!P[k])P[k]=D[k];db.settings.prefMig=true}
const S=()=>db.settings;
let _FM=null;const save=()=>{_FM=null;try{localStorage.setItem(LS,JSON.stringify(db))}catch(e){}};
const log=m=>{if(S().audit){db.audit.push({t:new Date().toISOString(),m});if(db.audit.length>500)db.audit.shift()}};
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
function mStatus(p){const t=today(),ms=db.memberships.filter(x=>x.partyId==p.id);if(!ms.length)return{k:'none',t:'No plan'};
 const last=ms.reduce((a,b)=>b.end>a.end?b:a);if(last.end<t)return{k:'expired',t:'Expired',end:last.end,plan:last.plan};
 const d=daysBetween(t,last.end);return d<=S().svcDays?{k:'soon',t:d?`Expires in ${d}d`:'Expires today',end:last.end,plan:last.plan}:{k:'active',t:'Active',end:last.end,plan:last.plan}}
const badge=s=>`<span class="badge b-${s.k}">${s.t}</span>`;
const wa=(p,text)=>{let d=(p.phone||'').replace(/\D/g,'');if(d.length<=10)d='91'+d;return`https://wa.me/${d}?text=${encodeURIComponent(text)}`};
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]??m);
function modeBalance(name){let b=0,mv=[];
 if(name=='Cash'){}
 const bk=db.banks.find(x=>x.name==name);if(bk){b+=num(bk.opening)}
 db.txns.forEach(t=>{if((t.mode||'Cash')!=name)return;const m=moneyOf(t);if(!m)return;const s=MONEYIN[t.type]||0;if(s)b+=s*m});
 db.bankTx.forEach(x=>{if(x.acct==name)b+=x.in-x.out});return b}

/* ================= ui state / helpers ================= */
const UI={per:'month',from:'',to:'',firm:'all',q:'',f:{},fshow:{},open:{},tab:{},rep:'sale',zoom:1};
const CB=[];const cb=f=>'CB['+(CB.push(f)-1)+'](event)';
const xls=(n,h,r)=>`<span class="xls" onclick="${cb(()=>csvOut(n,h,typeof r=='function'?r():r))}">xls</span>`;
function setPer(v){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=(a,b,c)=>iso(new Date(a,b,c));
 const map={today:[today(),today()],week:[addDays(today(),-6),today()],month:[d(y,m,1),d(y,m+1,0)],last:[d(y,m-1,1),d(y,m,0)],quarter:[d(y,Math.floor(m/3)*3,1),d(y,Math.floor(m/3)*3+3,0)],year:[d(y,0,1),d(y,11,31)],all:['2000-01-01','2999-12-31']};
 if(map[v])[UI.from,UI.to]=map[v];UI.per=v}
setPer('month');
const inRange=d=>d>=UI.from&&d<=UI.to;
function filterBar(extra=''){const o=(v,t)=>`<option value="${v}" ${UI.per==v?'selected':''}>${t}</option>`;
 return`<div class="fbar"><b>Filter by :</b><span class="sel"><select onchange="setPer(this.value);render()">${o('today','Today')}${o('week','This Week')}${o('month','This Month')}${o('last','Last Month')}${o('quarter','This Quarter')}${o('year','This Year')}${o('all','All Time')}${o('custom','Custom')}</select>${I('chevD',16)}<span style="border-left:1px solid #b9cdea;height:24px"></span>${I('cal',18)}<input id="df" type="date" value="${UI.from}" onchange="UI.from=this.value;UI.per='custom';render()"> To <input id="dt" type="date" value="${UI.to}" onchange="UI.to=this.value;UI.per='custom';render()"></span>
 <span class="sel"><select onchange="UI.firm=this.value;render()"><option value="all">All Firms</option>${db.firms.map(f=>`<option value="${f.id}" ${UI.firm==f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select>${I('chevD',16)}</span>${extra}</div>`}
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
function csvOut(name,head,rows){const q=v=>`"${String(v??'').replace(/<[^>]*>/g,'').replace(/"/g,'""')}"`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+[head,...rows].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name.replace(/\W+/g,'_')+'.csv';a.click()}
function csvParse(t){const out=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==','){r.push(c);c=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;r.push(c);c='';if(r.some(x=>x!==''))out.push(r);r=[]}else c+=ch}
 if(c!==''||r.length){r.push(c);out.push(r)}return out}
/* popups */
function dd(el,html,w){const r=el.getBoundingClientRect(),d=$('dd');d.innerHTML=html;d.style.cssText=`display:block;left:${Math.min(r.left,innerWidth-(w||280)-10)}px;top:${r.bottom+2}px;min-width:${Math.max(r.width,w||200)}px`;if(r.bottom+340>innerHeight)d.style.top=Math.max(4,r.top-Math.min(340,d.scrollHeight)-2)+'px'}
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
 {id:'parties',ic:'users',t:'Parties',sub:[['parties','Party Details','party'],['grow/wa','Whatsapp Connect']]},
 {id:'gym',ic:'dumb',t:'Gym',sub:[['memberships','Memberships'],['attendance','Check-in / Attendance'],['grow/renew','Renewals Due']]},
 {id:'items',ic:'bag',t:'Items',plus:'item',go:'items'},
 {id:'sale',ic:'file',t:'Sale',sub:[['sale','Sale Invoices','sale'],s.modEstimate&&['estimate','Estimate/ Quotation','estimate'],s.modProforma&&['proforma','Proforma Invoice','proforma'],['payin','Payment-In','payin'],s.modOrder&&['saleorder','Sale Order','saleorder'],s.modChallan&&['challan','Delivery Challan','challan'],['salereturn','Sale Return/ Credit Note','salereturn'],['pos','POS']].filter(Boolean)},
 {id:'purchase',ic:'cart',t:'Purchase & Expense',sub:[['purchase','Purchase Bills','purchase'],['payout','Payment-Out','payout'],['expense','Expenses','expense'],s.modOrder&&['purchaseorder','Purchase Order','purchaseorder'],['purchasereturn','Purchase Return/ Debit Note','purchasereturn']].filter(Boolean)},
 {id:'grow',ic:'trend',t:'Grow Your Business',sub:[['grow/offer','Send Offers (Bulk Message)'],['grow/due','Payment Reminders'],['grow/renew','Membership Renewals']]},
 {id:'cash',ic:'bank',t:'Cash & Bank',sub:[['banks','Bank Accounts'],['cashinhand','Cash In Hand'],['cheques','Cheques']]},
 {id:'reports',ic:'chart',t:'Reports',go:'reports'},
 {id:'sync',ic:'sync',t:'Sync, Share & Backup',sub:[['backup','Backup & Restore'],['backup/auto','Auto Backup'],['backup/audit','Audit Trail']]},
 {id:'util',ic:'tool',t:'Utilities',sub:[['utilities','Import Items'],['utilities/biz','Set Up My Business'],['utilities/barcode','Barcode Generator'],['utilities/bulk','Update Items In Bulk'],['utilities/parties','Import Parties']]},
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
 const pg=r.pg;const full=pg=='settings'||pg=='pos';
 shell(r);
 const fn=R[pg]||R.home;$('page').innerHTML=fn(r.a,r.b);
 if(R['after_'+pg])R['after_'+pg](r.a,r.b);
 if(KEEP){const e=$(KEEP.id);if(e){e.focus();try{e.setSelectionRange(KEEP.s,KEEP.e)}catch(x){}}}
 document.body.style.zoom=S().zoom/100;
 SC.forEach(([sel,y])=>{const e=document.querySelector(sel);if(e)e.scrollTop=y});
}
function shell(r){
 $('appbar').innerHTML=`<button id="burger" aria-label="Open menu">☰</button><span class="logo">${I('dumb',20)} GymDesk</span><span onclick="menu(this,[['Edit business profile','nav(\\'utilities/biz\\')'],['Switch / add firm','firmMenu(event)'],['Backup now','backupNow()'],['Lock app','lockApp()']])" data-dd>Company</span><span onclick="helpModal()">Help</span><span onclick="modal('Versions','<p><b>GymDesk 2.0</b></p><p>Billing, stock, memberships and attendance for your gym. Data is stored in this browser; use Backup regularly.</p>','','s')">Versions</span><span onclick="shortcuts()">Shortcuts</span><span onclick="location.reload()">${I('sync',16)}</span>`;
 const cur=r.pg=='sale'||r.pg=='purchase'?r.pg:r.pg;const N=NAV();
 let h=`<div class="omni" onclick="omni()">Open Anything (Ctrl+F)</div>`;
 N.forEach(n=>{
  if(n.sub){const open=UI.open[n.id]||n.sub.some(s=>s[0].split('/')[0]==r.pg&&(r.pg!='parties'||true)&&s[0]==r.full.split('/').slice(0,s[0].split('/').length).join('/'));
   h+=`<div class="nv grp ${open&&n.sub.some(s=>s[0]==r.pg)?'on':''}" onclick="UI.open['${n.id}']=!${open};render()">${I(n.ic,22)}<span>${n.t}</span><span class="sp"></span>${I(open?'chevU':'chevD',16)}</div>`;
   if(open)n.sub.forEach(s=>{const act=s[0]==r.pg||s[0]==r.pg+'/'+r.a;h+=`<div class="nv sub ${act?'on':''}" onclick="nav('${s[0]}')"><span>${s[1]}</span><span class="sp"></span>${s[2]?`<span class="pl" onclick="event.stopPropagation();PLUS['${s[2]}']()">${I('plus',18)}</span>`:''}</div>`});
  }else h+=`<div class="nv ${r.pg==n.id?'on':''}" onclick="nav('${n.go||n.id}')">${I(n.ic,22)}<span>${n.t}</span><span class="sp"></span>${n.plus?`<span class="pl" onclick="event.stopPropagation();PLUS['${n.plus}']()">${I('plus',18)}</span>`:''}</div>`});
 h+=`<div class="foot"><div class="firm" onclick="firmMenu(event)" data-dd><i>${esc(firm().name[0]||'G').toUpperCase()}</i><span style="flex:1">${esc(firm().name)}</span>${I('chevR',16)}</div></div>`;
 $('side').innerHTML=h;
 $('hdr').innerHTML=`<div class="biz"><b></b><input id="bizname" placeholder="Enter Business Name" value="${firm().name=='My Gym'?'':esc(firm().name)}" onchange="firm().name=this.value.trim()||'My Gym';save();render()"></div>
 <button class="pill p-red" onclick="newTxn('sale')">${I('plus',18)} Add Sale</button><button class="pill p-blue" onclick="newTxn('purchase')">${I('plus',18)} Add Purchase</button>
 <button class="round" data-dd onclick="menu(this,[['Add Party','partyForm()'],['Add Item','itemForm()'],['Payment-In','payForm(\\'payin\\')'],['Payment-Out','payForm(\\'payout\\')'],['Add Expense','payForm(\\'expense\\')'],['Check-in a member','nav(\\'attendance\\')'],['POS Bill','nav(\\'pos\\')']])">${I('plus',22)}</button><span style="border-left:1px solid #ddd;height:26px"></span>
 <button class="ib" data-dd onclick="menu(this,[['Settings','nav(\\'settings\\')'],['Backup now','backupNow()'],['Lock app','lockApp()']])">${I('dots',22)}</button>`;
}
function firmMenu(e){const el=e.currentTarget||e.target;dd(el,db.firms.map(f=>`<div class="di" onmousedown="ddClose();db.firmId='${f.id}';save();render()"><span>${f.id==db.firmId?'✓ ':''}${esc(f.name)}</span></div>`).join('')+`<div class="di" style="color:var(--blue)" onmousedown="ddClose();addFirm()">+ Add new firm</div>`,230)}
function addFirm(){modal('Add Firm',fld('fn_name','Firm name *'),`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn b" onclick="{const n=fv('fn_name').trim();if(!n)return toast('Enter firm name',1);const f={...firm(),id:uid(),name:n,logo:'',sign:''};db.firms.push(f);db.firmId=f.id;save();closeModal();render()}">Save</button>`,'s')}
function omni(){modal('Open Anything',`<input id="om" placeholder="Search parties, items, invoices, pages…" oninput="omniGo(this.value)" autofocus><div id="omr" style="margin-top:10px"></div>`,'');setTimeout(()=>$('om')&&$('om').focus(),50)}
function omniOpen(h){closeModal();const m=h.match(/^(payin|payout|expense|income)\/edit\/(.+)$/);if(m)payForm(m[1],m[2]);else nav(h)}
function omniGo(q){q=q.toLowerCase();if(!q){$('omr').innerHTML='';return}const res=[];
 [['Home','home'],['Parties','parties'],['Items','items'],['Sale Invoices','sale'],['POS','pos'],['Purchase Bills','purchase'],['Reports','reports'],['Settings','settings'],['Expenses','expense'],['Memberships','memberships'],['Attendance','attendance'],['Bank Accounts','banks']].forEach(([t,h])=>t.toLowerCase().includes(q)&&res.push([t,'Page',h]));
 db.parties.filter(p=>p.name.toLowerCase().includes(q)||(p.phone||'').includes(q)).slice(0,6).forEach(p=>res.push([p.name,'Party','parties/'+p.id]));
 db.items.filter(i=>i.name.toLowerCase().includes(q)||(i.code||'').includes(q)).slice(0,6).forEach(i=>res.push([i.name,'Item','items/'+i.id]));
 db.txns.filter(t=>(t.partyName||t.cat||'').toLowerCase().includes(q)||noOf(t).toLowerCase().includes(q)).slice(0,6).forEach(t=>res.push([`${TYPES[t.type].s} ${noOf(t)} – ${t.partyName||t.cat||''}`,'Txn',t.type+'/edit/'+t.id]));
 $('omr').innerHTML=res.map(([t,k,h])=>`<div class="di" style="padding:10px 4px;cursor:pointer;display:flex;justify-content:space-between;border-bottom:1px solid #eee" onclick="omniOpen('${h}')"><span>${esc(t)}</span><span class="mute">${k}</span></div>`).join('')||'<div class="empty">No results</div>'}
const SC=[['Ctrl+F','Open anything'],['Ctrl+T','New bill (POS)'],['Ctrl+W','Close bill tab'],['Ctrl+P','Save & print (POS)'],['Ctrl+M','Other / credit payments (POS)'],['Ctrl+F (POS)','Full breakup'],['F2','Change quantity'],['F3','Item discount'],['F4','Remove item'],['F6','Change unit'],['F8','Additional charges'],['F9','Bill discount'],['F11','Search customer'],['F12','Remarks'],['Esc','Close dialog']];
function shortcuts(){modal('Shortcuts',`<table class="tb">${SC.map(s=>`<tr><td><b>${s[0]}</b></td><td>${s[1]}</td></tr>`).join('')}</table>`,'','s')}
function helpModal(){modal('Help',`<p><b>Getting started</b></p><ol><li>Settings → set your gym name, GST and printing.</li><li>Items → edit membership plans and add products.</li><li>Parties → add members; Sale → bill a membership.</li><li>Gym → renewals due & check-in.</li></ol><p class="mute">Back up your data regularly from Sync, Share &amp; Backup.</p>`,'','s')}
/* lock */
function lockApp(){if(!S().passOn||!S().passcode)return toast('Enable a passcode in Settings → General first',1);showLock()}
function showLock(){const d=document.createElement('div');d.className='lock';d.id='lockscr';d.innerHTML=`<div>${I('lock',40)}<h3>Enter passcode</h3><input id="lkp" type="password" onkeydown="if(event.key=='Enter')unlock()"><br><br><button class="btn b" onclick="unlock()">Unlock</button></div>`;document.body.append(d);setTimeout(()=>$('lkp').focus(),50)}
function unlock(){if(fv('lkp')==S().passcode){$('lockscr').remove()}else toast('Wrong passcode',1)}
/* backup */
function backupNow(){db.settings.lastBackup=new Date().toLocaleString();db.settings.lastBackupDay=today();save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`gymdesk-backup-${today()}.json`;a.click();toast('Backup downloaded');if(route().pg=='backup'||route().pg=='settings')render()}
function boot(){
 if(!location.hash)location.hash='#/home';
 addEventListener('hashchange',render);
 /* phone menu: the button toggles it; picking a page or tapping outside closes it (groups just expand) */
 addEventListener('click',e=>{const side=$('side');if(e.target.closest('#burger'))side.classList.toggle('open');else if(!e.target.closest('#side')||e.target.closest('.nv:not(.grp),.omni,.firm'))side.classList.remove('open')},true);
 addEventListener('keydown',e=>{
  if(e.key=='Escape'){closeModal();ddClose();if($('prev').classList.contains('show'))closePrev()}
  if(e.ctrlKey&&e.key.toLowerCase()=='f'&&route().pg!='pos'){e.preventDefault();omni()}
  if(route().pg=='pos'&&R.posKey)R.posKey(e)});
 render();if(S().passOn&&S().passcode)showLock();
 if(S().autoBackup&&S().lastBackupDay!=today()){/* auto backup on first open each day */setTimeout(()=>{backupNow()},1500)}
}
