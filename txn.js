'use strict';
/* ================= transaction types ================= */
const TYPES={
 sale:{t:'Sale Invoices',s:'Sale',add:'Add Sale',pl:'Customer',sum:'Total Sales Amount',pay:1,side:'s'},
 estimate:{t:'Estimate/Quotation',s:'Estimate',add:'Add Estimate',pl:'Customer',sum:'Total Quotations',conv:'sale',side:'s'},
 proforma:{t:'Proforma Invoice',s:'Proforma',add:'Add Proforma',pl:'Customer',sum:'Total Proforma',conv:'sale',side:'s'},
 saleorder:{t:'Sale Order',s:'Sale Order',add:'Add Sale Order',pl:'Customer',sum:'Total Orders',conv:'sale',side:'s'},
 challan:{t:'Delivery Challan',s:'Challan',add:'Add Challan',pl:'Customer',sum:'Total Challans',conv:'sale',side:'s'},
 salereturn:{t:'Sale Return/ Credit Note',s:'Credit Note',add:'Add Sale Return',pl:'Customer',sum:'Total Returns',pay:1,side:'s'},
 purchase:{t:'Purchase Order',s:'Purchase Order',add:'Add Purchase Order',pl:'Party',sum:'Total Purchase Amount',pay:1,side:'p'},
 purchaseorder:{t:'Old Orders (not received)',s:'Old Order',add:'Add Old Order',pl:'Party',sum:'Total Orders',conv:'purchase',side:'p'},
 purchasereturn:{t:'Purchase Return/ Debit Note',s:'Debit Note',add:'Add Purchase Return',pl:'Party',sum:'Total Returns',pay:1,side:'p'},
 payin:{t:'Payment-In',s:'Payment-In',add:'Add Payment-In'},payout:{t:'Payment-Out',s:'Payment-Out',add:'Add Payment-Out'},
 expense:{t:'Expenses',s:'Expense',add:'Add Expense'},income:{t:'Other Income',s:'Income',add:'Add Income'}};
/* what each document can be turned into; returns leave the original bill as it is */
const CONV={estimate:['sale'],sale:['salereturn'],purchaseorder:['purchase'],purchase:['purchasereturn']};
const convs=t=>t.status=='converted'?[]:CONV[t.type]||[];
const pfx=t=>(S().prefix[t]||'');
const nextNo=t=>(db.seq[t]||0)+1;
const fmtNo=(type,n)=>{const p=pfx(type);return p&&!isNaN(+n)?p+String(n).padStart(4,'0'):p+n};
const noOf=t=>fmtNo(t.type,t.no);
const allModes=()=>[...db.payTypes,...db.banks.map(b=>b.name)].filter((v,i,a)=>a.indexOf(v)==i);
const unitShort=n=>{const u=db.units.find(u=>u.name==n);return u?u.short:(n||'')};
const secUnit=it=>it&&it.unit2?it.unit2:null;
/* ================= calculations ================= */
function lcalc(l,d){
 const rate=num(l.rate);let pr=num(l.price);if((l.pt||d.priceTax)=='with'&&rate)pr=pr/(1+rate/100);
 const gross=num(l.qty)*pr;const da=l.dm=='a'?num(l.da):gross*num(l.dp)/100;
 const taxable=gross-da,tax=taxable*rate/100;return{gross,da,dp:gross?da/gross*100:0,taxable,tax,amt:taxable+tax}}
function calc(d){
 let sub=0,disc=0,tax=0,qty=0;const L=d.lines.map(l=>{const c=lcalc(l,d);sub+=c.gross;disc+=c.da;tax+=c.tax;qty+=num(l.qty);return{...l,c}});
 const base=sub-disc,bd=base*num(d.bdP)/100+num(d.bdA);const tt=base+tax-bd+num(d.addChg);
 const to=num(S().roundTo)||1,m=S().roundMode;let tot=tt;
 if(d.round)tot=m=='Up'?Math.ceil(tt/to-1e-9)*to:m=='Down'?Math.floor(tt/to+1e-9)*to:Math.round(tt/to)*to;
 tot=+tot.toFixed(2);return{L,sub,disc,tax,qty,bd,ro:+(tot-tt).toFixed(2),total:tot,paid:d.paid===null||d.paid===undefined||d.paid===''?(d.credit?0:tot):num(d.paid)}}
const effQty=(l,it)=>num(l.qty)*(l.unit=='s'&&it&&it.conv?num(it.conv):1)+num(l.free);
function applyTxn(t,dir){
 const sg=STK[t.type];
 if(sg&&S().stockMaint)t.lines.forEach(l=>{const it=item(l.itemId);if(it&&it.type=='product')it.stock=+(num(it.stock)+sg*dir*effQty(l,it)).toFixed(4)});}
/* ================= drafts ================= */
const DR={list:[],cur:0};
function mkDraft(type,o={}){
 const d={k:uid(),type,editId:null,credit:S().cashDefault?false:false,partyId:'',partyName:'',phone:'',bill:'',state:'',no:'',date:today(),time:new Date().toTimeString().slice(0,5),lines:[],priceTax:'without',mode:S().billing||'Cash',paid:null,round:S().roundOn,termsOn:false,terms:'',descOn:false,desc:'',img:'',doc:'',bdP:0,bdA:0,addChg:0,addLbl:'',billNo:'',poNo:'',due:'',eway:'',from:'',pos:false,remarks:''};
 if(o.party){const p=party(o.party);if(p)setParty(d,p)}
 (o.items||[]).forEach(id=>addLine(d,id));
 if(!d.lines.length)d.lines.push(blank());return d}
const blank=()=>({itemId:'',name:'',qty:'',unit:'b',price:'',dp:'',da:'',dm:'p',taxId:'',rate:0});
function setParty(d,p){d.partyId=p.id;d.partyName=p.name;d.phone=p.phone||'';d.bill=p.billAddr||'';d.state=p.state||''}
function fillLine(l,it,d){l.itemId=it.id;l.name=it.name;l.hsn=it.hsn;l.qty=l.qty||1;l.unit=l.unit||'b';
 const buy=d.type.startsWith('purchase');l.price=buy?num(it.buy):num(it.sale);
 if(!buy&&it.discVal)l.dp=it.discType=='amount'?'':num(it.discVal);
 l.taxId=it.taxId;l.rate=S().gst?num(taxOf(it.taxId).rate):0;l.mrp=it.mrp;
 l.pt=(buy?it.buyTax:it.saleTax)=='with'?'with':'without'}
function addLine(d,itemId){const it=item(itemId);if(!it)return;const ex=d.lines.find(l=>l.itemId==itemId);if(ex&&d.pos){ex.qty=num(ex.qty)+1;return}
 const last=d.lines[d.lines.length-1];const l=last&&!last.itemId?last:(d.lines.push(blank()),d.lines[d.lines.length-1]);fillLine(l,it,d)}
function newTxn(type,o={}){const d=mkDraft(type,o);DR.list.push(d);DR.cur=DR.list.length-1;nav(type+'/new')}
function draftFromTxn(t,copy){const d=mkDraft(t.type);Object.assign(d,JSON.parse(JSON.stringify(t)));d.k=uid();d.editId=copy?null:t.id;d.paid=t.paid;d.credit=num(t.paid)<num(t.total)-.001;d.no=copy?'':t.no;if(copy){d.date=today()}d.round=!!t.round;d.priceTax=t.priceTax||'without';d.bdP=t.bdP||0;d.bdA=t.bdA||0;d.addChg=t.addChg||0;return d}
/* from inside an open order or estimate: save what is on screen, then open the bill filled from it */
function convertOpen(ty){const d=curDraft(),id=d.editId;if(TYPES[d.type].pay)return convertTxn(id,ty);/* a return is made from the saved bill */saveDraft(false);if(!DR.list.includes(d))convertTxn(id,ty)}
function convertTxn(id,ty){const t=txn(id);const i=DR.list.findIndex(x=>x.from==id&&x.type==ty);if(i>=0){DR.cur=i;return nav(ty+'/new')}const d=draftFromTxn(t,true);d.type=ty;d.from=id;d.pos=false;d.paid=null;d.credit=false;d.no='';DR.list.push(d);DR.cur=DR.list.length-1;nav(ty+'/new')}
const curDraft=()=>DR.list[DR.cur];
/* ================= pages: list / form ================= */
Object.keys(TYPES).forEach(k=>R[k]=(a,b)=>txnPage(k,a,b));
function txnPage(type,a,b){
 if(['payin','payout','expense','income'].includes(type))return payList(type);
 if(a=='new'||a=='edit'){
  if(a=='edit'){const i=DR.list.findIndex(d=>d.editId==b);if(i>=0)DR.cur=i;else{const t=txn(b);if(!t)return'<div class="empty">Not found</div>';DR.list.push(draftFromTxn(t));DR.cur=DR.list.length-1}}
  else if(!DR.list.length||curDraft().type!=type){const i=DR.list.findIndex(d=>d.type==type&&!d.editId);if(i>=0)DR.cur=i;else{DR.list.push(mkDraft(type));DR.cur=DR.list.length-1}}
  return formPage()}
 return txnList(type)}
function prevPeriod(){const n=daysBetween(UI.from,UI.to)+1;return[addDays(UI.from,-n),addDays(UI.from,-1)]}
function txnList(type){
 const T=TYPES[type],docs=db.txns.filter(t=>t.type==type&&inRange(t.date)&&inFirm(t));
 const tot=sum(docs,t=>t.total),[pf,pt]=prevPeriod(),prev=sum(db.txns.filter(t=>t.type==type&&t.date>=pf&&t.date<=pt&&inFirm(t)),t=>t.total);
 const pc=prev?Math.round((tot-prev)/prev*100):(tot?100:0);
 const isDocP=!!T.pay,rec=sum(docs,t=>t.paid);
 const sub=isDocP?`${T.side=='s'?'Received':'Paid'}: ${fm(rec,1)} <span style="color:#ccc">|</span> Balance: ${fm(tot-rec)}`:`Converted: ${fm(sum(docs.filter(t=>t.status=='converted'),t=>t.total))} <span style="color:#ccc">|</span> Open: ${fm(sum(docs.filter(t=>t.status!='converted'),t=>t.total))}`;
 const cols=isDocP?[{h:'Date'},{h:'Invoice no'},{h:'Party Name'},{h:'Transaction'},{h:'Payment Type'},{h:'Amount',r:1},{h:'Balance',r:1},{h:'Actions',nf:1}]:[{h:'Date'},{h:'Ref No.'},{h:'Party Name'},{h:'Transaction'},{h:'Status'},{h:'Amount',r:1},{h:'Actions',nf:1}];
 const rows=docs.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.no-a.no).map(t=>{
  const act=`<span style="white-space:nowrap"><button class="ib" title="Print" onclick="event.stopPropagation();showPreview('${t.id}')">${I('print',20)}</button><button class="ib" title="Share" onclick="event.stopPropagation();shareTxn('${t.id}')">${I('share',20)}</button><button class="ib" data-dd onclick="event.stopPropagation();txnMenu(this,'${t.id}')">${I('dots',20)}</button></span>`;
  const pn=t.partyName||'Cash Sale',tn=TYPES[t.type].s+(t.pos?' (PoS)':''),tl=t.pos?'PoS Sale':TYPES[t.type].s;
  return isDocP?row([dmy(t.date),noOf(t),pn,tl,t.mode,fm(t.total,1).replace(/\.00$/,''),fm(t.total-recvdD(t),1).replace(/\.00$/,'')],[dmy(t.date),noOf(t),esc(pn),tl,esc(t.mode||''),fm(t.total).replace(/\.00$/,''),fm(t.total-recvdD(t)).replace(/\.00$/,''),act],{click:`nav('${type}/edit/${t.id}')`})
   :row([dmy(t.date),noOf(t),pn,tl,t.status||'Open',t.total],[dmy(t.date),noOf(t),esc(pn),tl,`<span class="badge ${t.status=='converted'?'b-active':'b-soon'}">${t.status=='converted'?'Converted':'Open'}</span>`,fm(t.total).replace(/\.00$/,''),act],{click:`nav('${type}/edit/${t.id}')`})});
 return`<div class="ph"><h1>${T.t} <span data-dd onclick="menu(this,[${['sale','estimate','salereturn'].map(k=>`['${TYPES[k].t}','nav(\\'${k}\\')']`)}])" style="cursor:pointer">${I('chevD',20)}</span></h1><button class="pill p-redS" onclick="newTxn('${type}')">${I('plus',18)} ${T.add}</button><button class="ib" onclick="nav('settings/transaction')">${I('gear',22)}</button></div><div class="gap"></div>
 ${filterBar()}<div class="box"><div class="stat"><span class="pc">${Math.abs(pc)}% ${pc>=0?'↗':'↘'}</span><div class="l">${T.sum}</div><div class="v">${fm(tot).replace(/\.00$/,'')}</div><div class="s">${sub}</div></div></div><div class="gap"></div>
 <div class="box"><div class="toolbar"><h2>Transactions</h2><button class="ib" onclick="UI.fshow['${type}']=!UI.fshow['${type}'];render()">${I('search',22)}</button><button class="ib" onclick="nav('reports/graph')">${I('chart',22)}</button>${xls(T.t,cols.slice(0,-1).map(c=>c.h),window['R_'+type])}<button class="ib" onclick="printPage()">${I('print',22)}</button></div>
 ${dtable(type,cols,rows,{empty:`<div style="padding:30px">No Transactions to show<br><span class="mute" style="font-size:14px">You haven't added any transactions yet.</span><br><br><button class="pill p-redS" onclick="newTxn('${type}')">${I('plus',18)} ${T.add}</button></div>`})}</div>`}
Object.keys(TYPES).forEach(k=>window['R_'+k]=()=>db.txns.filter(t=>t.type==k&&inRange(t.date)).map(t=>[dmy(t.date),noOf(t),t.partyName,TYPES[k].s,t.mode,t.total,t.total-recvdD(t)]));
function txnMenu(el,id){const t=txn(id),T=TYPES[t.type];menu(el,[['View / Edit',`nav('${t.type}/edit/${id}')`],['Preview / Print',`showPreview('${id}')`],...convs(t).map(k=>['Convert to '+TYPES[k].s,`convertTxn('${id}','${k}')`]),['Duplicate',`{const d=draftFromTxn(txn('${id}'),true);DR.list.push(d);DR.cur=DR.list.length-1;nav('${t.type}/new')}`],T.pay&&t.partyId&&t.total-recvdD(t)>.01&&(t.type=='sale'||t.type=='purchase')?['Receive / Make Payment',`payForm('${t.type=='sale'?'payin':'payout'}',null,'${id}')`]:null,['Delete',`delTxn('${id}')`]])}
function delTxn(id){ask('Delete this transaction? Stock changes from it will be reversed.',()=>{const t=txn(id);applyTxn(t,-1);db.txns=db.txns.filter(x=>x.id!=id);log('Deleted '+t.type+' #'+t.no);save();render()})}
const INV_CSS=`.pv{background:#fff;color:#111;font-size:12px;line-height:1.45}.pv table{border-collapse:collapse;width:100%}.pv .bd{border:1px solid #222}.pv .bd td,.pv .bd th{border:1px solid #222;padding:4px 6px}.pv .r{text-align:right}.pv .c{text-align:center}.pv .img{display:inline-block;width:64px;height:48px;background:#ddd;color:#999;font-size:9px;text-align:center;line-height:48px}.pv.t{font:11px/1.35 "Courier New",monospace;max-width:320px;margin:auto;padding:8px}.pv.t hr{border:0;border-top:1px dashed #000;margin:4px 0}.pv.t .row{display:flex;justify-content:space-between;gap:6px}`;
/* invoice -> PDF (no libraries): HTML -> SVG foreignObject -> canvas -> JPEG -> minimal PDF */
async function invPdf(id){
 const t=txn(id),th=printMode()=='thermal',W=th?320:794,S=2;
 const host=document.createElement('div');host.style.cssText=`position:fixed;left:-9999px;top:0;width:${W}px;background:#fff;font-family:system-ui,'Segoe UI',Helvetica,sans-serif;padding:${th?0:24}px;box-sizing:border-box`;
 host.innerHTML=`<style>${INV_CSS}</style>`+invHtml(t,printMode());document.body.append(host);
 const H=Math.ceil(host.scrollHeight);host.style.position='static';const xml=new XMLSerializer().serializeToString(host);host.remove();
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`);
 await img.decode();
 const cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0,cv.width,cv.height);
 const jpg=c=>Uint8Array.from(atob(c.toDataURL('image/jpeg',.92).split(',')[1]),ch=>ch.charCodeAt(0));
 const pages=[];
 if(th)pages.push({w:W*.75,h:H*.75,x:0,y:0,dw:W*.75,dh:H*.75,iw:cv.width,ih:cv.height,jpg:jpg(cv)});
 else{const PW=595,PH=842,M=28,k=(PW-2*M)/cv.width,sh=Math.floor((PH-2*M)/k);
  for(let y=0;y<cv.height;y+=sh){const h=Math.min(sh,cv.height-y),c2=document.createElement('canvas');c2.width=cv.width;c2.height=h;c2.getContext('2d').drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);
   pages.push({w:PW,h:PH,x:M,y:PH-M-h*k,dw:PW-2*M,dh:h*k,iw:c2.width,ih:h,jpg:jpg(c2)})}}
 return mkPdf(pages)}
function mkPdf(pages){const enc=new TextEncoder(),parts=[],offs=[];let len=0;
 const push=x=>{const b=typeof x=='string'?enc.encode(x):x;parts.push(b);len+=b.length};
 const obj=(i,fn)=>{offs[i]=len;push(`${i} 0 obj\n`);fn();push('\nendobj\n')},n=pages.length;
 push('%PDF-1.4\n');
 obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_,k)=>`${3+k*3} 0 R`).join(' ')}] >>`));
 pages.forEach((p,k)=>{const b=3+k*3,c=`q ${p.dw.toFixed(2)} 0 0 ${p.dh.toFixed(2)} ${p.x.toFixed(2)} ${p.y.toFixed(2)} cm /Im Do Q`;
  obj(b,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.w.toFixed(2)} ${p.h.toFixed(2)}] /Resources << /XObject << /Im ${b+2} 0 R >> >> /Contents ${b+1} 0 R >>`));
  obj(b+1,()=>push(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`));
  obj(b+2,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${p.iw} /Height ${p.ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);push(p.jpg);push('\nendstream')})});
 const total=3+n*3,xr=len;push(`xref\n0 ${total}\n0000000000 65535 f \n`);for(let i=1;i<total;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
async function shareTxn(id){const t=txn(id);if(!t)return;toast('Preparing invoice…');
 const p=party(t.partyId),ph=(p&&p.phone)||t.phone,name=`${TYPES[t.type].s}-${noOf(t)}.pdf`,msg=`${S().msgHead||''}\n${firm().name} - ${TYPES[t.type].s} ${noOf(t)}, amount ${fm(t.total)}`.trim();
 let blob;try{blob=await invPdf(id)}catch(e){return toast('Could not create the invoice file: '+e.message,1)}
 const file=new File([blob],name,{type:'application/pdf'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{if(!isPhone())try{await navigator.clipboard.writeText(msg)}catch(e){}await navigator.share(isPhone()?{files:[file],text:msg,title:name}:{files:[file],title:name});return}catch(e){if(e.name=='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
 window.open(ph?wa({phone:ph},msg):'https://wa.me/?text='+encodeURIComponent(msg),'_blank','noopener');
 toast('Invoice PDF downloaded. Attach it in the WhatsApp chat that opened.')}
function txnMsg(t){const s=S();return`${s.msgHead}\n${TYPES[t.type].s} Details:\nItems:\n${t.lines.map(l=>`${l.name} x ${l.qty} = ${l.amt.toFixed(2)}`).join('\n')}\nInvoice Amount: ${t.total}\nReceived: ${recvdD(t)}\nBalance: ${(t.total-recvdD(t)).toFixed(2)}${s.msgBal&&party(t.partyId)?'\nTotal Balance: '+Math.abs(pbal(party(t.partyId))).toFixed(2):''}${s.msgFoot?'\n'+s.msgFoot:''}\n- ${firm().name}`}
/* ---------- form ---------- */
function fcols(){const s=S();return{disc:s.itemDisc,tax:s.gst||s.itemTax}}
function formPage(){
 const d=curDraft(),T=TYPES[d.type],f=fcols(),isP=d.type=='purchase'||d.type=='purchaseorder'||d.type=='purchasereturn';
 const tabs=`<div class="tt">${DR.list.map((x,i)=>`<div class="t ${i==DR.cur?'on':''}" onclick="DR.cur=${i};nav('${x.type}/new')"><span>${esc(x.partyName||TYPES[x.type].s+' #'+(x.no||nextNo(x.type)))}</span><span onclick="event.stopPropagation();closeDraft(${i})">${I('x',16)}</span></div>`).join('')}<span class="ib" style="align-self:center;margin-left:6px;cursor:pointer;color:var(--blue)" onclick="newTxn('${d.type}')">${I('plus',22)}</span><span class="sp"></span><span class="ib" style="align-self:center" onclick="calcModal()">${I('calc',22)}</span><span class="ib" style="align-self:center" onclick="nav('settings/transaction')">${I('gear',22)}</span><span class="ib" style="align-self:center" onclick="closeDraft(DR.cur,true)">${I('x',24)}</span></div>`;
 const showCash=d.type=='sale'&&true;
 const head=`<div class="box" style="padding-top:16px"><div style="display:flex;align-items:center;gap:14px;margin-bottom:26px"><h2 style="margin:0;font-weight:500;font-size:23px">${esc(T.s)}${d.editId?' (editing)':''}</h2>${d.type=='sale'?`<span style="border-left:1px solid #ddd;height:22px"></span><span class="tg"><b class="${d.credit?'on':''}">Credit</b><span class="sw ${d.credit?'':'r'}" onclick="curDraft().credit=!curDraft().credit;curDraft().paid=null;fform()"><i></i></span><b class="${d.credit?'':'on'}">Cash</b></span>`:''}</div>
 <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
  <div style="width:240px"><div class="fld"><label>${isP?'Party':T.pl} *</label><input id="pty" autocomplete="off" value="${esc(d.partyName)}" ${d.type=='sale'&&!d.partyId&&d.credit?'style="border-color:#e0293f"':''} oninput="curDraft().partyName=this.value;curDraft().partyId='';partyDd(this)" onfocus="partyDd(this)" data-dd placeholder="${d.type=='sale'&&!d.credit?'Cash Sale (optional)':''}"><span style="position:absolute;right:10px;top:12px;pointer-events:none">${I('chevD',18)}</span></div><div id="pbal" class="ok" style="font-size:12px;margin:4px 6px"></div></div>
  <div style="width:160px"><div class="fld"><label>Phone No.</label><input id="pph" value="${esc(d.phone)}" oninput="curDraft().phone=this.value"></div></div>
  ${d.type!='purchase'&&d.type!='purchaseorder'&&d.type!='purchasereturn'||true?`<div style="width:220px"><div class="fld"><label>Billing Address</label><textarea id="pad" rows="3" oninput="curDraft().bill=this.value">${esc(d.bill)}</textarea></div></div>`:''}
  <div style="display:grid;gap:16px;width:260px;margin-left:auto">
   <div class="fld"><label>${isP?'Order/Ref':'Invoice'} Number</label><input id="dno" value="${esc(fmtNo(d.type,d.editId?d.no:nextNo(d.type)))}" disabled title="Numbered automatically"></div>
   <div class="fld"><label>${d.type=='purchase'?'Order':'Invoice'} Date</label><input type="date" value="${d.date}" onchange="curDraft().date=this.value"></div>
   ${S().fTime?`<div class="fld"><label>Time</label><input type="time" value="${d.time}" onchange="curDraft().time=this.value"></div>`:''}
   ${S().gst&&S().pos?`<div class="fld"><label>State of supply</label><select onchange="curDraft().state=this.value"><option value="">Select</option>${opts(STATES,d.state)}</select></div>`:''}
   ${S().dueDates?`<div class="fld"><label>Due date</label><input type="date" value="${d.due}" onchange="curDraft().due=this.value"></div>`:''}
   ${S().custPO?`<div class="fld"><label>PO number</label><input value="${esc(d.poNo)}" oninput="curDraft().poNo=this.value"></div>`:''}
   ${S().ewayBill?`<div class="fld"><label>E-way bill no.</label><input value="${esc(d.eway)}" oninput="curDraft().eway=this.value"></div>`:''}
  </div></div></div>`;
 const th=`<thead><tr><th rowspan="2" style="width:40px">#</th><th rowspan="2">ITEM</th><th rowspan="2" style="width:100px">QTY</th><th rowspan="2" style="width:110px">UNIT</th>${S().freeQty?'<th rowspan="2" style="width:90px">FREE QTY</th>':''}<th style="width:170px">PRICE/UNIT</th>${f.disc?'<th colspan="2" style="text-align:center">DISCOUNT</th>':''}${f.tax?'<th colspan="2" style="text-align:center">TAX</th>':''}<th rowspan="2" style="width:130px">AMOUNT <span style="float:right;color:var(--blue);cursor:pointer" onclick="nav('settings/transaction')">${I('plus',20)}</span></th></tr>
 <tr><th style="font-weight:400"><select style="border:0;width:100%" onchange="curDraft().priceTax=this.value;curDraft().lines.forEach(l=>l.pt=this.value);frender()"><option value="without" ${d.priceTax=='without'?'selected':''}>Without Tax</option><option value="with" ${d.priceTax=='with'?'selected':''}>With Tax</option></select></th>${f.disc?'<th style="width:80px;font-weight:400;font-size:12px">%</th><th style="width:100px;font-weight:400;font-size:12px">AMOUNT</th>':''}${f.tax?'<th style="width:140px;font-weight:400;font-size:12px">%</th><th style="width:100px;font-weight:400;font-size:12px">AMOUNT</th>':''}</tr></thead>`;
 const nonPay=!T.pay;
 return`<div style="min-height:100%;display:flex;flex-direction:column">${tabs}${head}<div class="gap"></div><div style="flex:1;background:#fff;padding:0 0 20px"><div style="overflow:auto"><table class="ftb">${th}<tbody id="frows"></tbody><tfoot><tr><td colspan="2"><button class="addrow" onclick="addFRow()" style="margin:8px">ADD ROW</button></td><td style="text-align:right;color:#555">TOTAL</td><td class="a" id="t_qty"></td>${S().freeQty?'<td></td>':''}<td></td>${f.disc?'<td></td><td class="a" id="t_disc"></td>':''}${f.tax?'<td></td><td class="a" id="t_tax"></td>':''}<td class="a" id="t_amt"></td></tr></tfoot></table></div>
 <div style="display:flex;gap:30px;padding:30px 22px;flex-wrap:wrap;align-items:flex-start">
  <div style="width:400px">
   <button class="dash" onclick="curDraft().termsOn=true;if(!curDraft().terms)curDraft().terms=firm().terms;fform()">${I('list',22)} ${d.termsOn?'':'ADD TERMS & CONDITIONS'}</button>${d.termsOn?`<textarea rows="3" style="margin-bottom:10px" oninput="curDraft().terms=this.value">${esc(d.terms)}</textarea>`:''}</div>
  <div style="width:230px">
   ${T.pay?`<div class="fld"><label>Payment Type</label><select onchange="curDraft().mode=this.value">${opts(allModes(),d.mode)}</select></div><div style="margin:8px 0"><a style="cursor:pointer;font-size:14px" onclick="addPayType()">${I('plus',14)} Add Payment type</a></div>`:''}
   <button class="dash" onclick="curDraft().descOn=true;fform()">${I('file',22)} ${d.descOn?'DESCRIPTION':'ADD DESCRIPTION'}</button>${d.descOn?`<textarea rows="2" oninput="curDraft().desc=this.value">${esc(d.desc)}</textarea>`:''}
   <button class="dash" onclick="fileData('image/*',(u,n)=>{curDraft().img=u;fform()})">${I('image',22)} ${d.img?'IMAGE ADDED':'ADD IMAGE'}</button>
   ${d.type=='sale'?`<button class="dash" onclick="fileData('*/*',(u,n)=>{curDraft().doc=n;fform()})">${I('file',22)} ${d.doc?esc(d.doc):'ADD DOCUMENT'}</button>`:''}
  </div><div style="flex:1"></div>
  <div style="display:grid;gap:12px;min-width:420px;justify-items:end">
   ${S().txnDisc?`<div class="rowset">Discount<input type="number" style="width:80px" placeholder="%" value="${d.bdP||''}" oninput="curDraft().bdP=this.value;fcalc()">%<input type="number" style="width:100px" placeholder="Amt" value="${d.bdA||''}" oninput="curDraft().bdA=this.value;fcalc()"></div>`:''}
   ${S().txnTax?`<div class="mute" style="font-size:13px">Transaction-wise tax is applied per item rate</div>`:''}
   <div class="rowset"><label class="chk" style="padding:0"><input type="checkbox" ${d.round?'checked':''} onchange="curDraft().round=this.checked;fcalc()"> <span class="mute" style="font-size:14px">Round Off</span></label><input id="t_ro" style="width:90px" disabled><span style="width:30px"></span><b style="font-size:16px;font-weight:500">Total</b><input id="t_tot" style="width:210px;text-align:right;font-weight:600" disabled></div>
   ${T.pay?`<div class="rowset"><span class="mute">${T.side=='s'?'Received':'Paid'}</span><input id="t_paid" type="number" step="any" style="width:210px;text-align:right" value="${d.paid??''}" oninput="curDraft().paid=this.value;fcalc()"></div><div class="rowset"><span class="mute">Balance</span><b id="t_bal" style="width:210px;text-align:right"></b></div>`:''}
  </div></div></div>
  <div class="ffoot">${d.from?`<span class="mute">Converted from earlier document</span>`:''}${d.editId?convertBtn(txn(d.editId)):''}<span class="sp"></span><span style="display:inline-flex"><button class="btn" style="border-radius:6px 0 0 6px;padding:14px 22px" onclick="saveDraft(false,false,true)">Share</button><button class="btn" style="border-radius:0 6px 6px 0;padding:14px 10px" data-dd onclick="menu(this,[['Save & New','saveDraft(false,true)']])">${I('chevD',18)}</button></span><button class="btn" style="padding:14px 26px;margin-right:10px" onclick="saveDraft(true)">${I('print',18)} Print</button><button class="savebtn" onclick="saveDraft(false)">Save</button></div></div>`}
function after_(){}
function convertBtn(t){if(!t)return'';if(t.status=='converted')return'<span class="mute">Already converted</span>';const L=convs(t);if(!L.length)return'';
 const st='class="btn b" style="padding:14px 22px"';
 return L.length==1?`<button ${st} onclick="convertOpen('${L[0]}')">Convert to ${TYPES[L[0]].s}</button>`:`<button ${st} data-dd onclick="menu(this,[${L.map(k=>`['Convert to ${TYPES[k].s}','convertOpen(\\'${k}\\')']`).join(',')}])">Convert to ${I('chevD',18)}</button>`}
['sale','estimate','proforma','saleorder','challan','salereturn','purchase','purchaseorder','purchasereturn'].forEach(k=>R['after_'+k]=a=>{if(a=='new'||a=='edit'){frender();updPbal()}});
function updPbal(){const d=curDraft(),p=party(d.partyId),e=$('pbal');if(!e)return;if(p){const b=pbal(p);e.textContent='BAL: '+fm(Math.abs(b),0);e.className=b>=0?'ok':'bad'}else e.textContent=''}
function fform(){const sc=$('page').scrollTop;render();$('page').scrollTop=sc}
function frender(){const d=curDraft(),f=fcols();if(!$('frows'))return;
 $('frows').innerHTML=d.lines.map((l,i)=>{const it=item(l.itemId),sec=secUnit(it);
  return`<tr><td class="n">${i+1}</td><td><input id="il${i}" autocomplete="off" value="${esc(l.name||'')}" oninput="itemDd(${i},this)" onfocus="itemDd(${i},this)" data-dd></td>
  <td><input id="iq${i}" type="number" step="any" min="0" value="${l.qty}" oninput="setL(${i},'qty',this.value)"></td>
  <td><select onchange="setL(${i},'unit',this.value)"><option value="b">${esc(it?unitShort(it.unit)||'NONE':'NONE')}</option>${sec?`<option value="s" ${l.unit=='s'?'selected':''}>${esc(unitShort(sec))}</option>`:''}</select></td>
  ${S().freeQty?`<td><input type="number" value="${l.free||''}" oninput="setL(${i},'free',this.value)"></td>`:''}
  <td><input type="number" step="any" min="0" value="${l.price}" oninput="setL(${i},'price',this.value)"></td>
  ${f.disc?`<td><input id="dp${i}" type="number" step="any" min="0" max="100" value="${l.dp===''?'':+(+l.dp).toFixed(4)}" oninput="setL(${i},'dp',this.value,'p')"></td><td><input id="da${i}" type="number" step="any" min="0" value="${l.da===''?'':l.da}" oninput="setL(${i},'da',this.value,'a')"></td>`:''}
  ${f.tax?`<td><select onchange="setTax(${i},this.value)"><option value="">Select</option>${db.taxes.map(t=>`<option value="${t.id}" ${t.id==l.taxId?'selected':''}>${esc(t.name)}</option>`).join('')}</select></td><td class="a" id="tx${i}"></td>`:''}
  <td class="a" id="la${i}"></td></tr>`}).join('');fcalc()}
function fcalc(){const d=curDraft(),c=calc(d);if(!$('frows'))return;
 c.L.forEach((l,i)=>{const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};set('la'+i,l.c.amt?fm(l.c.amt,0):'');set('tx'+i,l.c.tax?fm(l.c.tax,0):'');
  if(l.dm=='p'&&$('da'+i)&&document.activeElement!=$('da'+i))$('da'+i).value=l.c.da?+l.c.da.toFixed(2):'';if(l.dm=='a'&&$('dp'+i)&&document.activeElement!=$('dp'+i))$('dp'+i).value=l.c.dp?+l.c.dp.toFixed(2):''});
 const set=(id,v)=>{const e=$(id);if(e)e.textContent=v},val=(id,v)=>{const e=$(id);if(e)e.value=v};
 set('t_qty',fq(c.qty));set('t_disc',fm(c.disc,0));set('t_tax',fm(c.tax,0));set('t_amt',fm(c.L.reduce((s,l)=>s+l.c.amt,0),0));val('t_ro',c.ro?c.ro.toFixed(2):'');val('t_tot',c.total?c.total.toFixed(2):'');
 const pe=$('t_paid');if(pe&&(d.paid===null||d.paid===undefined||d.paid===''))pe.value=c.paid?c.paid.toFixed(2):'';set('t_bal',fm(c.total-c.paid,0));updPbal()}
function setL(i,f,v,dm){const l=curDraft().lines[i];l[f]=v;if(dm)l.dm=dm;if(f=='unit'&&l.itemId){const it=item(l.itemId);if(it&&it.conv){}}fcalc()}
function setTax(i,id){const l=curDraft().lines[i];l.taxId=id;l.rate=id?num(taxOf(id).rate):0;fcalc()}
function addFRow(){curDraft().lines.push(blank());frender()}
function closeDraft(i,go){const d=DR.list[i];const done=()=>{DR.list.splice(i,1);DR.cur=Math.max(0,Math.min(DR.cur,DR.list.length-1));if(go||!DR.list.length)nav(d.type);else{nav(DR.list[DR.cur].type+'/new');render()}};
 if(d.lines.some(l=>l.itemId)&&!d.editId)ask('Discard this unsaved '+TYPES[d.type].s+'?',done);else done()}
function itemDd(i,el){const d=curDraft(),chosen=item(d.lines[i].itemId),q=chosen&&chosen.name==el.value?'':el.value.toLowerCase();d.lines[i].name=el.value;if(!q&&!d.lines[i].itemId){}
 if(d.lines[i].itemId&&el.value!=item(d.lines[i].itemId).name){d.lines[i].itemId=''}
 const buy=d.type.startsWith('purchase');
 const list=db.items.filter(it=>(!q||it.name.toLowerCase().includes(q)||(it.code||'').includes(q))&&(it.active!==false)&&!(buy&&it.type=='service')).slice(0,40);
 dd(el,`<div class="dh"><span>Item</span><span>${S().stockMaint?'Stock':''}</span><span>${buy?'Purchase':'Sale'} Price</span></div>`+(S().blockItems?'':`<div class="di" style="color:var(--blue);justify-content:flex-start;gap:6px" onmousedown="ddClose();itemForm(null,${js(el.value)},${i})">${I('plus',14)} Add Item</div>`)+list.map(it=>`<div class="di" onmousedown="pickItem(${i},'${it.id}')"><span style="flex:1">${esc(it.name)}</span><span class="${num(it.stock)<=num(it.min)&&it.type=='product'?'bad':'ok'}" style="width:60px;text-align:right">${it.type=='product'?fq(it.stock):''}</span><span style="width:90px;text-align:right">${buy?num(it.buy):num(it.sale)}</span></div>`).join('')||'<div class="empty">No items</div>',480)}
function pickItem(i,id){const d=curDraft(),it=item(id);const l=d.lines[i];if(l.itemId&&l.itemId!=id)Object.assign(l,blank());fillLine(l,it,d);ddClose();frender();const q=$('iq'+i);if(q){q.focus();q.select()}}
function partyDd(el){const d=curDraft(),q=d.partyId&&d.partyName==el.value?'':el.value.toLowerCase(),buy=d.type.startsWith('purchase');
 const list=db.parties.filter(p=>!p.inactive&&(!q||p.name.toLowerCase().includes(q)||(p.phone||'').includes(q))).slice(0,40);
 dd(el,`<div class="dh"><span style="color:var(--blue);cursor:pointer">${S().blockParties?'':`<span onmousedown="ddClose();partyForm(null,pickNewParty,${js(el.value)})">${I('plus',14)} Add Party</span>`}</span><span>Party Balance</span></div>`+list.map(p=>{const b=pbal(p);return`<div class="di" onmousedown="pickParty('${p.id}')"><span>${esc(p.name)}</span><span class="${b>=0?'ok':'bad'}">${fm(Math.abs(b),0)} ${b?I(b>0?'down':'up',14):''}</span></div>`}).join('')||'<div class="empty">No parties</div>',330)}
function pickParty(id){const d=curDraft();setParty(d,party(id));ddClose();$('pty').value=d.partyName;$('pph').value=d.phone;$('pad').value=d.bill;updPbal();const st=document.querySelector('select[onchange*="state"]');if(st)st.value=d.state}
const pickNewParty=p=>{if(route().a=='new'||route().a=='edit'){setParty(curDraft(),p);fform();frender()}};
function addPayType(){modal('Add Payment Type',fld('apt','Payment type name *'),`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn b" onclick="{const n=fv('apt').trim();if(!n)return;if(!db.payTypes.includes(n))db.payTypes.push(n);curDraft().mode=n;save();closeModal();fform();frender()}">Save</button>`,'s')}
function calcModal(){modal('Calculator',`<input id="cl" style="font-size:22px;text-align:right" oninput="try{$('clr').textContent=/^[\\d\\s+\\-*/().%]+$/.test(this.value)?Function('return '+this.value)():''}catch(e){$('clr').textContent=''}" placeholder="e.g. 1500*1.18"><div id="clr" style="font-size:26px;text-align:right;margin-top:10px"></div>`,'','s');setTimeout(()=>$('cl')&&$('cl').focus(),50)}
function shareDraft(){const d=curDraft(),c=calc(d);const m=`${firm().name}\n${TYPES[d.type].s}: ${c.total.toFixed(2)}`;const p=party(d.partyId)||{phone:d.phone};if(p.phone)window.open(wa(p,m),'_blank','noopener');else toast('Enter a phone number to share',1)}
function saveDraft(print,again,share){
 const d=curDraft(),T=TYPES[d.type],c=calc(d),lines=c.L.filter(l=>l.itemId);
 if(!lines.length)return toast('Please add at least one item',1);
 if(lines.some(l=>!(num(l.qty)>0)))return toast('Quantity must be greater than 0',1);
 if(lines.some(l=>num(l.price)<0||num(l.dp)<0||num(l.dp)>100))return toast('Check price and discount values',1);
 const buy=d.type.startsWith('purchase'),p=party(d.partyId);
 if((buy||d.credit||d.type=='salereturn')&&!p)return toast(`Please select a ${buy?'party':'customer'}`,1);
 if(d.type!='sale'&&!buy&&!p&&d.type!='estimate'&&d.type!='proforma')return toast('Please select a customer',1);
 if(c.paid<0||c.paid>c.total+.005)return toast('Amount cannot exceed the total',1);
 if(d.type=='sale'&&!p&&c.paid<c.total-.005)return toast('Cash sale must be paid in full; select a customer for credit',1);
 if(S().negStock&&(d.type=='sale'||d.type=='purchasereturn')){const need={};lines.forEach(l=>{const it=item(l.itemId);if(!it)return;need[it.id]=(need[it.id]||0)+effQty(l,it)});
  const old=d.editId?txn(d.editId):null;for(const id in need){const it=item(id);let have=num(it.stock)+(old?old.lines.filter(l=>l.itemId==id).reduce((s,l)=>s+effQty(l,it),0):0);if(it.type=='product'&&have<need[id])return toast(`Insufficient stock for ${it.name} (available ${fq(have)})`,1)}}
 let t=d.editId?txn(d.editId):null;const oldP=t&&t.partyId;if(t)applyTxn(t,-1);
 const no=d.no&&String(d.no).replace(pfx(d.type),'')||(t?t.no:(db.seq[d.type]=nextNo(d.type)));
 if(d.no&&!t){const n=+no;if(n>(db.seq[d.type]||0))db.seq[d.type]=n}
 if(db.txns.some(x=>x.type==d.type&&String(x.no)==String(no)&&x.id!=(t&&t.id)))return(t&&applyTxn(t,1),toast('This number is already used',1));
 const rec={id:t?t.id:uid(),type:d.type,no:isNaN(+no)?no:+no,date:d.date,time:d.time,partyId:p?p.id:'',partyName:p?p.name:(d.partyName.trim()||''),phone:d.phone,billAddr:d.bill,state:d.state,priceTax:d.priceTax,
  lines:lines.map(l=>({itemId:l.itemId,name:l.name,hsn:l.hsn,qty:num(l.qty),free:num(l.free),unit:l.unit,price:num(l.price),dp:+l.c.dp.toFixed(4),da:+l.c.da.toFixed(2),dm:l.dm,pt:l.pt||d.priceTax,taxId:l.taxId,rate:num(l.rate),taxable:+l.c.taxable.toFixed(2),tax:+l.c.tax.toFixed(2),amt:+l.c.amt.toFixed(2)})),
  sub:+c.sub.toFixed(2),disc:+c.disc.toFixed(2),tax:+c.tax.toFixed(2),bdP:num(d.bdP),bdA:num(d.bdA),bd:+c.bd.toFixed(2),addChg:num(d.addChg),addLbl:d.addLbl,round:d.round,ro:c.ro,total:c.total,paid:T.pay?+c.paid.toFixed(2):0,mode:d.mode,credit:d.credit,
  terms:d.termsOn?d.terms:'',desc:d.descOn?d.desc:'',img:d.img,doc:d.doc,firmId:t?t.firmId:db.firmId,billNo:d.billNo,poNo:d.poNo,due:d.due,eway:d.eway,from:d.from,pos:d.pos,status:t?t.status:'open',remarks:d.remarks};
 if(!t)db.txns.push(rec);else Object.assign(t,rec);
 applyTxn(rec,1);if(d.from&&txn(d.from)&&!/return$/.test(d.type))txn(d.from).status='converted';
 if(p&&S().loyalty&&d.type=='sale'){p.points=num(p.points)+Math.floor(rec.total/100)-num(d.redeem)}
 log((t?'Edited ':'Created ')+d.type+' #'+rec.no);save();
 DR.list.splice(DR.cur,1);DR.cur=Math.max(0,DR.cur-1);toast(TYPES[d.type].s+' saved');if(share)shareTxn(rec.id);
 if(again){newTxn(d.type);return}
 nav(d.type);if(print)setTimeout(()=>printTxn(rec.id),60)}
/* ================= payments / expenses ================= */
function payList(type){
 const T=TYPES[type],rows=db.txns.filter(t=>t.type==type&&inRange(t.date)&&inFirm(t)).sort((a,b)=>a.date<b.date?1:-1);
 const cat=type=='expense'||type=='income';const tot=sum(rows,t=>t.total);
 const cols=cat?[{h:'Date'},{h:'Exp No'},{h:'Category'},{h:'Payment Type'},{h:'Amount',r:1},{h:'Actions',nf:1}]:[{h:'Date'},{h:'Receipt No'},{h:'Party Name'},{h:'Payment Type'},{h:'Amount',r:1},{h:'Actions',nf:1}];
 const data=rows.map(t=>row([dmy(t.date),noOf(t),cat?t.cat:t.partyName,t.mode,t.total],[dmy(t.date),noOf(t),esc(cat?t.cat:t.partyName),esc(t.mode),fm(t.total),`<button class="ib" onclick="event.stopPropagation();showPreview('${t.id}')">${I('print',20)}</button><button class="ib" data-dd onclick="event.stopPropagation();menu(this,[['Edit','payForm(\\'${type}\\',\\'${t.id}\\')'],['Delete','delTxn(\\'${t.id}\\')']])">${I('dots',20)}</button>`],{click:`payForm('${type}','${t.id}')`}));
 return`<div class="ph"><h1>${T.t}</h1><button class="pill p-redS" onclick="payForm('${type}')">${I('plus',18)} ${T.add}</button></div><div class="gap"></div>${filterBar()}<div class="box"><div class="stat"><div class="l">Total ${T.t}</div><div class="v">${fm(tot)}</div></div></div><div class="gap"></div>
 <div class="box"><div class="toolbar"><h2>Transactions</h2>${xls(T.t,cols.slice(0,-1).map(c=>c.h),()=>db.txns.filter(t=>t.type==type).map(t=>[dmy(t.date),noOf(t),t.partyName||t.cat,t.mode,t.total]))}<button class="ib" onclick="printPage()">${I('print',22)}</button></div>${dtable(type,cols,data,{empty:'No transactions to show'})}</div>`}
function payForm(type,id,forTxn,pp){
 const t=id?txn(id):null,T=TYPES[type],cat=type=='expense'||type=='income';let pid=t?t.partyId:(pp||'');const inv=forTxn?txn(forTxn):null;if(inv)pid=inv.partyId;
 const cats=type=='income'?(db.incCats=db.incCats||['Interest','Rent received','Other']):db.expCats;
 const body=`<div class="fg">${cat?`<div class="fld"><label>${type=='income'?'Income':'Expense'} Category *</label><input id="py_cat" list="pcl" value="${esc(t?t.cat:'')}"><datalist id="pcl">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>`:
  `<div class="fld"><label>Party *</label><select id="py_p" onchange="payLink()"><option value="">Select party</option>${db.parties.map(p=>`<option value="${p.id}" ${p.id==pid?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div>`}
  ${fld('py_no','Receipt / Ref No.',fmtNo(type,t?t.no:nextNo(type)),'text','disabled')}${fld('py_date','Date',t?t.date:today(),'date')}${sel('py_mode','Payment Type',allModes(),t?t.mode:(S().billing||'Cash'))}
  ${fld('py_amt','Amount *',t?t.total:(inv?+(inv.total-recvd(inv)).toFixed(2):''),'number','step="any" min="0" oninput="payLink()"')}<div class="full"><div class="fld"><label>Description</label><textarea id="py_desc" rows="2">${esc(t?t.desc:'')}</textarea></div></div>
  ${S().discPay&&!cat?fld('py_disc','Discount (settle)',t?t.disc||'':'','number','step="any" min="0"'):''}</div><div id="py_link"></div>`;
 modal((t?'Edit ':'')+T.t,body,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn b" onclick="savePay('${type}','${id||''}')">Save</button>`,'m');
 window._linkEdit=!!t;window._linkSeed=t&&t.linked||(inv?[{id:inv.id,amt:inv.total-recvd(inv)}]:[]);payLink()}
function payLink(){const e=$('py_link');if(!e||!S().linkPay||!$('py_p'))return;const pid=fv('py_p');if(!pid){e.innerHTML='';return}
 const side=$('py_p')&&route().pg=='payout'?'purchase':'sale';const ty=document.querySelector('#modal .mh span').textContent.includes('Out')?'purchase':'sale';
 const docs=db.txns.filter(t=>t.partyId==pid&&t.type==ty&&t.total-recvd(t)>.01||t.partyId==pid&&t.type==ty&&(window._linkSeed||[]).some(l=>l.id==t.id));
 e.innerHTML=docs.length?`<div class="sh" style="margin-top:16px">Link to invoices</div>`+docs.map(t=>{const sd=window._linkEdit?(window._linkSeed||[]).find(l=>l.id==t.id):null,sd0=(window._linkSeed||[]).find(l=>l.id==t.id);return`<div class="rowset"><span style="flex:1">#${noOf(t)} · ${dmy(t.date)} · Pending ${fm(t.total-recvd(t)+(sd?num(sd.amt):0))}</span><input class="lk" data-id="${t.id}" type="number" step="any" style="width:130px" value="${sd0?sd0.amt:''}" placeholder="0.00"></div>`}).join(''):'<p class="mute">No pending invoices</p>'}
function savePay(type,id){
 const cat=type=='expense'||type=='income',amt=num(fv('py_amt'));
 if(!(amt>0))return toast('Enter an amount greater than 0',1);
 let p=null,catv='';if(cat){catv=fv('py_cat').trim();if(!catv)return toast('Enter a category',1);const L=type=='income'?db.incCats:db.expCats;if(!L.includes(catv))L.push(catv)}else{p=party(fv('py_p'));if(!p)return toast('Please select a party',1)}
 const linked=[...document.querySelectorAll('.lk')].map(e=>({id:e.dataset.id,amt:num(e.value)})).filter(l=>l.amt>0);if(sum(linked,l=>l.amt)>amt+.005)return toast('Linked amount exceeds payment amount',1);
 let t=id?txn(id):null;
 for(const l of linked){const dc=txn(l.id),old=t&&t.linked&&t.linked.find(x=>x.id==l.id);if(dc&&l.amt>dc.total-recvd(dc)+(old?num(old.amt):0)+.005)return toast('Linked amount exceeds the pending amount of '+noOf(dc),1)}
const no=fv('py_no').replace(pfx(type),'');if(!t&&!isNaN(+no)&&+no>(db.seq[type]||0))db.seq[type]=+no;else if(!t&&isNaN(+no))db.seq[type]=nextNo(type);
 const rec={id:t?t.id:uid(),type,no:isNaN(+no)?no:+no,date:fv('py_date'),partyId:p?p.id:'',partyName:p?p.name:'',cat:catv,mode:fv('py_mode'),total:amt,paid:amt,desc:fv('py_desc'),disc:num(fv('py_disc')),linked,lines:[],firmId:t?t.firmId:db.firmId,status:'open'};
 if(t)Object.assign(t,rec);else db.txns.push(rec);log('Saved '+type);save();closeModal();toast(TYPES[type].s+' saved');render()}
/* ================= POS ================= */
const PD={list:[],cur:0};
function posNew(){const d=mkDraft('sale');d.pos=true;d.lines=[];d.sel=-1;d.k2=(PD.list.reduce((m,x)=>Math.max(m,x.n||0),0)+1);d.n=d.k2;PD.list.push(d);PD.cur=PD.list.length-1}
const pd=()=>PD.list[PD.cur];
R.pos=()=>{if(!PD.list.length)posNew();const d=pd(),c=calc(d),sel=d.sel;
 return`<div class="tt" style="background:#fff;border-bottom:1px solid #ddd;height:42px">${PD.list.map((x,i)=>`<div class="t ${i==PD.cur?'on':''}" style="min-width:200px;font-weight:500" onclick="PD.cur=${i};render()"><span>#${x.n}</span><span class="mute" style="font-size:12px">Alt+W</span><span onclick="event.stopPropagation();posClose(${i})">${I('x',16)}</span></div>`).join('')}<div class="t" style="min-width:0;border:1px solid #ccc;margin:3px 8px;padding:5px 14px;border-radius:4px" onclick="posNew();render()">${I('plus',16)} New Bill [Alt+N]</div><span class="sp"></span><span class="ib" onclick="nav('settings/transaction')">${I('gear',22)}</span><span class="ib" onclick="nav('home')">${I('x',22)}</span></div>
 <div class="pos"><div><div class="sbig"><input id="ps" autocomplete="off" placeholder="Scan or search by item code, model no or item name" oninput="posSearch(this)" onkeydown="posSKey(event)" data-dd>${I('search',24)}</div>
 <div class="big"><table class="tb"><thead><tr><th>#</th><th>Item Code</th><th>Item Name</th><th>Qty</th><th>Unit</th><th>Price/Unit(${S().cur})<br><span style="font-size:14px;color:#444;text-transform:none">${d.priceTax=='with'?'With':'Without'} Tax</span></th><th>Discount (${S().cur})</th><th>Tax Applied(${S().cur})</th><th>Total(${S().cur})</th></tr></thead><tbody>${c.L.map((l,i)=>{const it=item(l.itemId);return`<tr class="${i==sel?'sel':''}" onclick="pd().sel=${i};render()"><td>${i+1}</td><td>${esc(it?it.code:'')}</td><td>${esc(l.name)}</td><td>${(+l.qty).toFixed(2)}</td><td>${it&&it.unit?esc(unitShort(l.unit=='s'?it.unit2:it.unit)):'-'}</td><td>${l.c.taxable/(num(l.qty)||1)?(l.c.taxable/(num(l.qty)||1)+l.c.da/(num(l.qty)||1)).toFixed(2):num(l.price).toFixed(2)}</td><td>${l.c.da.toFixed(2)}</td><td>${l.c.tax.toFixed(2)}</td><td>${l.c.amt.toFixed(2)}</td></tr>`}).join('')}</tbody></table></div>
 <div class="pnl"><div class="kbs"><button onclick="posQty()">Change Quantity [F2]</button><button onclick="posDisc()">Item Discount [F3]</button><button onclick="posRm()">Remove Item [F4]</button><button onclick="posUnit()">Change Unit [F6]</button><button class="l" onclick="posChg()">Additional Charges [F8]</button><button class="l" onclick="posBill()">Bill Discount [F9]</button><button class="l" onclick="posLoy()">Loyalty Points [F10]</button><button class="l" onclick="posRem()">Remarks [F12]</button></div></div></div>
 <div><div class="pnl"><div class="fld" style="margin-bottom:14px"><input type="date" value="${d.date}" onchange="pd().date=this.value"></div><div class="fld"><input id="pcu" autocomplete="off" placeholder="Search for a customer by name, phone number [F11]" value="${esc(d.partyName)}" oninput="pd().partyName=this.value;pd().partyId='';posParty(this)" onfocus="posParty(this)" data-dd></div></div>
 <div class="pnl" style="display:flex;align-items:center;gap:14px"><span style="background:#e0eefc;border-radius:50%;width:48px;height:48px;display:flex;align-items:center;justify-content:center;color:var(--blue)">${I('rcpt',24)}</span><div style="flex:1;font-size:18px"><b style="font-weight:500">Total ${fm(c.total)}</b><div style="font-size:13px"><b>Items: ${c.L.length} , Quantity: ${fq(c.qty)}</b></div></div><a style="text-align:right;cursor:pointer;font-size:15px" onclick="posBreak()">Full Breakup<br>[Ctrl+F] ${I('chevR',14)}</a></div>
 <div class="pnl" style="flex:1"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;font-size:16px"><div>Payment Mode<select style="margin-top:6px;height:52px" onchange="pd().mode=this.value">${opts(allModes(),d.mode)}</select></div><div>Amount Received<input style="margin-top:6px;height:52px;text-align:right;font-size:17px" type="number" step="any" value="${d.paid===null?c.total.toFixed(2):d.paid}" oninput="pd().paid=this.value;posChange()"></div></div>${d.credit?'<p class="warn" style="margin-top:14px">Credit sale: balance will be added to the customer account.</p>':''}</div>
 <div class="pnl" style="display:flex;justify-content:space-between;font-size:23px;font-weight:500;background:#fafafa;margin-top:-6px"><span>Change to Return:</span><span id="pchg">${fm(Math.max(0,(d.paid===null?c.total:num(d.paid))-c.total))}</span></div>
 <div class="pnl"><button class="btn g" style="width:100%;padding:18px;font-size:18px;margin-bottom:12px" onclick="posSave()">Save & Print Bill [Ctrl+P]</button><button class="btn lb" style="width:100%;padding:18px;font-size:18px;background:#eaf3fc" onclick="posOther()">Other/Credit Payments [Ctrl+M]</button></div></div></div>`};
R.after_pos=()=>{const e=$('ps');if(e&&!phone()&&!document.querySelector('#modal.show')&&!KEEP)e.focus()};
function posChange(){const d=pd(),c=calc(d);$('pchg').textContent=fm(Math.max(0,num(d.paid)-c.total))}
function posClose(i){PD.list.splice(i,1);PD.cur=Math.max(0,Math.min(PD.cur,PD.list.length-1));if(!PD.list.length)posNew();render()}
function posSearch(el){const q=el.value.toLowerCase();if(!q){ddClose();return}const l=db.items.filter(it=>it.active!==false&&(it.name.toLowerCase().includes(q)||(it.code||'').includes(q))).slice(0,30);
 dd(el,`<div class="dh"><span style="width:120px">ITEM CODE</span><span style="flex:1">ITEM NAME</span><span style="width:70px">STOCK</span><span style="width:110px">SALE PRICE(${S().cur})</span><span style="width:130px">PURCHASE PRICE(${S().cur})</span></div>`+l.map((it,i)=>`<div class="di" style="${i==0?'background:#eaf2fc':''}" onmousedown="posAdd('${it.id}')"><span style="width:120px">${esc(it.code)}</span><span style="flex:1">${esc(it.name)}</span><span style="width:70px">${it.type=='product'?fq(it.stock):'-'}</span><span style="width:110px">${num(it.sale)}</span><span style="width:130px">${num(it.buy)}</span></div>`).join('')||'<div class="empty">No items</div>',el.getBoundingClientRect().width);$('dd').dataset.first=l[0]?l[0].id:''}
function posSKey(e){if(e.key=='Enter'&&e.target.value.trim()){const q=e.target.value.toLowerCase();let it=db.items.find(i=>i.code==e.target.value)||db.items.find(i=>i.name.toLowerCase().includes(q));if(it)posAdd(it.id)}}
function posAdd(id){const d=pd();addLine(d,id);d.sel=d.lines.findIndex(l=>l.itemId==id);ddClose();render();const e=$('ps');if(e)e.focus()}
function posParty(el){const q=el.value.toLowerCase();dd(el,db.parties.filter(p=>!p.inactive&&(!q||p.name.toLowerCase().includes(q)||(p.phone||'').includes(q))).slice(0,30).map(p=>`<div class="di" onmousedown="posPick('${p.id}')"><span>${esc(p.name)}</span><span>${esc(p.phone||'')}</span></div>`).join('')+`<div class="di" style="color:var(--blue)" onmousedown="ddClose();partyForm(null,p=>{setParty(pd(),p);render()})">+ Add Party</div>`,el.getBoundingClientRect().width)}
function posPick(id){const d=pd();setParty(d,party(id));ddClose();render()}
const posSel=()=>{const d=pd();if(d.sel<0||!d.lines[d.sel]){toast('Select an item row first',1);return null}return d.lines[d.sel]};
function posQty(){const l=posSel();if(!l)return;modal('Change Quantity',fld('pq','Quantity',l.qty,'number','step="any" min="0" autofocus'),`<button class="btn b" onclick="posSet('qty',fv('pq'))">OK</button>`,'s');setTimeout(()=>$('pq')&&$('pq').select(),50)}
function posDisc(){const l=posSel();if(!l)return;modal('Item Discount',fld('pq','Discount %',l.dp||'','number','step="any" min="0" max="100"'),`<button class="btn b" onclick="posSet('dp',fv('pq'))">OK</button>`,'s');setTimeout(()=>$('pq')&&$('pq').select(),50)}
function posSet(f,v){const l=pd().lines[pd().sel];l[f]=v;if(f=='dp')l.dm='p';closeModal();render()}
function posRm(){const d=pd();if(!posSel())return;d.lines.splice(d.sel,1);d.sel=-1;render()}
function posUnit(){const l=posSel();if(!l)return;const it=item(l.itemId);if(!secUnit(it))return toast('This item has no secondary unit',1);l.unit=l.unit=='s'?'b':'s';render()}
function posChg(){modal('Additional Charges',fld('pa1','Charge name',pd().addLbl)+'<br>'+fld('pa2','Amount',pd().addChg||'','number','step="any"'),`<button class="btn b" onclick="pd().addLbl=fv('pa1');pd().addChg=fv('pa2');closeModal();render()">OK</button>`,'s')}
function posBill(){modal('Bill Discount',fld('pb1','Discount %',pd().bdP||'','number')+'<br>'+fld('pb2','Discount amount',pd().bdA||'','number'),`<button class="btn b" onclick="pd().bdP=fv('pb1');pd().bdA=fv('pb2');closeModal();render()">OK</button>`,'s')}
function posLoy(){const p=party(pd().partyId);if(!S().loyalty)return toast('Enable Loyalty Points in Settings → Party',1);if(!p)return toast('Select a customer first',1);modal('Loyalty Points',`<p>${esc(p.name)} has <b>${num(p.points)}</b> points (1 point = ${S().cur}1).</p>`+fld('pl1','Redeem points',pd().redeem||'','number','min="0" max="'+num(p.points)+'"'),`<button class="btn b" onclick="{const v=Math.min(num(fv('pl1')),num(party(pd().partyId).points));pd().redeem=v;pd().bdA=v;closeModal();render()}">Redeem</button>`,'s')}
function posRem(){modal('Remarks',`<textarea id="pr" rows="3">${esc(pd().remarks||'')}</textarea>`,`<button class="btn b" onclick="pd().remarks=fv('pr');pd().desc=fv('pr');pd().descOn=!!fv('pr');closeModal()">OK</button>`,'s')}
function posBreak(){const d=pd(),c=calc(d);modal('Full Breakup',`<table class="tb"><tr><td>Sub Total</td><td class="r">${fm(c.sub)}</td></tr><tr><td>Discount</td><td class="r">${fm(c.disc+c.bd)}</td></tr><tr><td>Tax</td><td class="r">${fm(c.tax)}</td></tr><tr><td>${esc(d.addLbl||'Additional charges')}</td><td class="r">${fm(num(d.addChg))}</td></tr><tr><td>Round off</td><td class="r">${fm(c.ro)}</td></tr><tr><td><b>Total</b></td><td class="r"><b>${fm(c.total)}</b></td></tr></table>`,'','s')}
function posOther(){const d=pd();modal('Other / Credit Payments',`<div class="fg">${sel('po_m','Payment type',allModes(),d.mode)}<label class="chk full"><input type="checkbox" id="po_c" ${d.credit?'checked':''}> Credit sale (customer pays later)</label></div>`,`<button class="btn b" onclick="{pd().mode=fv('po_m');pd().credit=fc('po_c');if(pd().credit&&pd().paid===null)pd().paid=0;closeModal();render()}">OK</button>`,'s')}
function posSave(){const d=pd(),c=calc(d);if(!d.lines.length)return toast('Please add at least one item',1);
 const p=party(d.partyId);if(d.credit&&!p)return toast('Select a customer for credit sale',1);
 const paid=d.paid===null?c.total:num(d.paid);if(!d.credit&&paid<c.total-.005)return toast('Amount received is less than total. Use Other/Credit Payments for credit sale',1);
 const keep=DR.list,kc=DR.cur;DR.list=[{...d,partyName:p?p.name:'Cash Sale',paid:d.credit?paid:c.total,pos:true}];DR.cur=0;
 const before=db.txns.length;saveDraft(true);if(db.txns.length==before){DR.list=keep;DR.cur=kc;return}DR.list=keep;DR.cur=kc;
 PD.list.splice(PD.cur,1);PD.cur=Math.max(0,PD.cur-1);if(!PD.list.length)posNew();nav('pos')}
R.posKey=e=>{const k=e.key;
 if(document.querySelector('#modal.show')){/* in a dialog: Enter = OK, and keep the browser's Print/Find/DevTools off our keys */
  if(k=='Enter'&&/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();document.querySelector('#modal .mf .btn')?.click()}
  else if(/^F([23469]|8|10|11|12)$/.test(k)||e.ctrlKey&&/^[pmf]$/i.test(k))e.preventDefault();return}
 const map={F2:posQty,F3:posDisc,F4:posRm,F6:posUnit,F8:posChg,F9:posBill,F10:posLoy,F12:posRem};
 if(map[k]){e.preventDefault();map[k]();setTimeout(()=>document.querySelector('#modal.show :is(.mb input,.mb select,.mb textarea)')?.focus(),60)}else if(k=='F11'){e.preventDefault();$('pcu')&&$('pcu').focus()}
 else if(e.ctrlKey&&k.toLowerCase()=='p'){e.preventDefault();posSave()}else if(e.ctrlKey&&k.toLowerCase()=='m'){e.preventDefault();posOther()}/* browsers keep Ctrl+N/T/W for themselves, so these two use Alt */else if(e.altKey&&!e.ctrlKey&&e.code=='KeyN'){e.preventDefault();posNew();render()}else if(e.altKey&&!e.ctrlKey&&e.code=='KeyW'){e.preventDefault();posClose(PD.cur)}else if(e.ctrlKey&&k.toLowerCase()=='f'){e.preventDefault();posBreak()}};
/* ================= invoice rendering ================= */
function wordsInt(n){n=Math.floor(n);if(!n)return'Zero';const p=[],b=Math.floor(n/1e9);n%=1e9;const m=Math.floor(n/1e6);n%=1e6;const t=Math.floor(n/1e3);n%=1e3;const h=Math.floor(n/100),r=n%100;if(b)p.push(two(b)+' Billion');if(m)p.push(two(m)+' Million');if(t)p.push(two(t)+' Thousand');if(h)p.push(A[h]+' Hundred');if(r)p.push(two(r));return p.join(' ')}
const A=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],B=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const two=x=>x<20?A[x]:B[x/10|0]+(x%10?' '+A[x%10]:'');
function wordsIn(n){n=Math.floor(n);if(!n)return'Zero';const p=[],c=Math.floor(n/1e7);n%=1e7;const l=Math.floor(n/1e5);n%=1e5;const t=Math.floor(n/1e3);n%=1e3;const h=Math.floor(n/100),r=n%100;if(c)p.push(wordsIn(c)+' Crore');if(l)p.push(two(l)+' Lakh');if(t)p.push(two(t)+' Thousand');if(h)p.push(A[h]+' Hundred');if(r)p.push(two(r));return p.join(' ')}
const inWords=(n,mode)=>{n=Math.abs(+n||0);const r=Math.floor(n),ps=Math.round((n-r)*100),w=mode=='International'?wordsInt:wordsIn;return w(r)+' Rupees'+(ps?' and '+two(ps)+' Paise':'')+' only'};
function sampleTxn(){const f=firm();return{id:'s',type:'sale',no:101,date:'2019-07-02',time:'12:30 PM',due:'2019-07-17',partyName:'Classic enterprises',phone:'8888888888',billAddr:'Plot No. 1, Shop No. 8, Koramangala, Banglore, 560034',shipAddr:'Mehta Textiles, Marathalli Road, Banglore, Karnataka, 560034',state:f.state||'',mode:'Cash',
 lines:[{name:'ITEM 1',hsn:'1234',qty:1,free:1,price:10,dp:1,da:.1,rate:5,taxable:9.9,tax:.5,amt:10.4,unit:'b'},{name:'ITEM 2',hsn:'6325',qty:1,price:30,dp:0,da:0,rate:18,taxable:30,tax:5.4,amt:35.4,unit:'b'}],sub:40,disc:.1,tax:5.9,ro:0,total:45.8,paid:12,desc:'Sale Description',terms:'Thanks for doing business with us!',_sample:true}}
function taxSplit(t){const f=firm();const inter=f.state&&t.state&&f.state!=t.state;return inter}
function invHtml(t,mode,cfg){cfg=cfg||S().print[mode];return mode=='thermal'?thermalHtml(t,cfg):regHtml(t,cfg)}
function titleOf(t){const n=S().print.names[t.type]||TYPES[t.type].s;return t.type=='sale'&&!S().gst?'Invoice':n}
function regHtml(t,c){
 const f=firm(),p=party(t.partyId)||{},fs={Small:11,Medium:12,Large:14}[c.textSize]||12,ns={Small:16,Medium:20,Large:28}[c.nameSize]||28,lay=c.layout,col=c.color;
 const gst=S().gst,inter=taxSplit(t),dp=S().dec;const f2=n=>(+n||0).toFixed(2);
 const logo=c.logo?(f.logo?`<img src="${f.logo}" style="height:56px;max-width:120px">`:t._sample?'<span class="img">Image</span>':''):'';
 const co=`<div style="display:flex;gap:10px;align-items:center;${lay=='land2'?'justify-content:center;text-align:center':''}">${logo}<div><div style="font-size:${ns}px;font-weight:700;line-height:1.1">${c.name?esc(f.name):''}</div>${c.addr&&f.address?esc(f.address)+'<br>':''}${c.phone&&f.phone?`Phone: <b>${esc(f.phone)}</b>`:''} ${c.email&&f.email?esc(f.email):''}${c.gstin&&gst&&f.gstin?`<br>GSTIN: ${esc(f.gstin)}`:''}</div></div>`;
 const showHsn=c.it.hsn&&gst&&S().hsn,showMrp=c.it.mrp&&S().mrp,showDisc=S().itemDisc,showTax=gst;
 const head=['#'].filter(()=>c.it.sno).concat(['Item name'],showHsn?['HSN/SAC']:[],['Quantity'],showMrp?['MRP']:[],['Price/unit'],showDisc?['Discount']:[],showTax?['GST']:[],['Amount']);
 const rows=t.lines.map((l,i)=>{const it=item(l.itemId)||{};const un=c.it.uom&&it.unit?' '+esc(unitShort(l.unit=='s'?it.unit2:it.unit)):'';
  const ex=[c.it.desc&&l.desc?esc(l.desc):'',c.it.batch&&l.batch?'Batch: '+esc(l.batch):''].filter(Boolean).join('<br>');
  return(c.it.sno?[i+1]:[]).concat([`<b>${esc(l.name)}</b>${ex?'<br><small>'+ex+'</small>':''}`],showHsn?[esc(l.hsn||'')]:[],[`${fq(l.qty)}${l.free?'+'+fq(l.free):''}${un}`],showMrp?[l.mrp||'']:[],[S().cur+' '+f2(l.price)],showDisc?[`${S().cur} ${f2(l.da)} (${(+l.dp||0).toFixed(0)}%)`]:[],showTax?[`${S().cur} ${f2(l.tax)} (${l.rate}%)`]:[],[S().cur+' '+f2(l.amt)])});
 const tq=sum(t.lines,l=>l.qty),sv=num(t.disc)+num(t.bd);
 const tbl=`<table class="bd"><thead><tr>${head.map((h,i)=>`<th ${lay=='gst1'||lay=='gst2'?`style="background:${col};color:#fff;border:0"`:'style="background:#f2f2f2"'} class="${i>(c.it.sno?1:0)?'r':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>`<td class="${i>(c.it.sno?1:0)?'r':''}">${v}</td>`).join('')}</tr>`).join('')}<tr><td colspan="${head.length-(showTax?1:0)-(showDisc?1:0)-1}"><b>TOTAL</b></td>${showDisc?`<td class="r"><b>${S().cur} ${f2(t.disc)}</b></td>`:''}${showTax?`<td class="r"><b>${S().cur} ${f2(t.tax)}</b></td>`:''}<td class="r"><b>${S().cur} ${f2(t.lines.reduce((s,l)=>s+l.amt,0))}</b></td></tr></tbody></table>`;
 /* tax summary by hsn+rate */
 const g={};t.lines.forEach(l=>{const k=(l.hsn||'')+'|'+l.rate;const o=g[k]||(g[k]={hsn:l.hsn||'',rate:l.rate,tv:0,tx:0});o.tv+=num(l.taxable);o.tx+=num(l.tax)});
 const gs=Object.values(g);
 const taxSum=gst&&c.tot.tax?`<table class="bd" style="margin-top:-1px"><thead><tr><th rowspan="2">HSN/ SAC</th><th rowspan="2">Taxable amount(${S().cur})</th>${inter?'<th colspan="2">IGST</th>':'<th colspan="2">CGST</th><th colspan="2">SGST</th>'}<th rowspan="2">Total Tax Amount(${S().cur})</th></tr><tr>${inter?'<th>Rate(%)</th><th>Amount(${S().cur})</th>'.replace('${S().cur}',S().cur):'<th>Rate(%)</th><th>Amount('+S().cur+')</th><th>Rate(%)</th><th>Amount('+S().cur+')</th>'}</tr></thead><tbody>${gs.map(o=>`<tr><td>${esc(o.hsn)}</td><td class="r">${S().cur} ${f2(o.tv)}</td>${inter?`<td class="r">${o.rate}%</td><td class="r">${f2(o.tx)}</td>`:`<td class="r">${o.rate/2}%</td><td class="r">${f2(o.tx/2)}</td><td class="r">${o.rate/2}%</td><td class="r">${f2(o.tx/2)}</td>`}<td class="r">${S().cur} ${f2(o.tx)}</td></tr>`).join('')}<tr><td class="r"><b>TOTAL</b></td><td class="r"><b>${S().cur} ${f2(sum(gs,o=>o.tv))}</b></td><td colspan="${inter?2:4}"></td><td class="r"><b>${S().cur} ${f2(t.tax)}</b></td></tr></tbody></table>`:'';
 const rec=t._sample?num(t.paid):recvdD(t),bal=num(t.total)-rec;
 const tot=[['Sub Total',t.sub],t.disc||t.bd?['Discount',-(num(t.disc)+num(t.bd))]:null,c.tot.tax&&gst&&t.tax?['Tax',t.tax]:null,t.addChg?[t.addLbl||'Additional charges',t.addChg]:null,t.ro?['Round off',t.ro]:null].filter(Boolean);
 const totBox=`<table style="width:100%">${tot.map(x=>`<tr><td>${x[0]}</td><td class="r">${S().cur} ${f2(x[1])}</td></tr>`).join('')}<tr style="${lay=='gst1'||lay=='gst2'?`background:${col};color:#fff`:'font-weight:700;border-top:1px solid #222'}"><td><b>Total</b></td><td class="r"><b>${S().cur} ${f2(t.total)}</b></td></tr>${c.tot.recv?`<tr><td>Received</td><td class="r">${S().cur} ${f2(rec)}</td></tr>`:''}${c.tot.bal?`<tr><td>Balance</td><td class="r">${S().cur} ${f2(bal)}</td></tr>`:''}${c.tot.curBal&&p.id?`<tr><td>Current Balance</td><td class="r">${S().cur} ${f2(Math.abs(pbal(p)))}</td></tr>`:''}${c.tot.saved&&sv?`<tr><td>You Saved</td><td class="r">${S().cur} ${f2(sv)}</td></tr>`:''}</table>`;
 const words=c.words?`<div><b>Invoice Amount in Words</b><br>${inWords(t.total,c.words)}</div>`:'';
 const bank=c.bank&&(f.bankName||f.acc||f.upi)?`<div><b>Bank Details:</b><br>${f.bankName?'Bank Name: '+esc(f.bankName)+'<br>':''}${f.acc?'Account No.: '+esc(f.acc)+'<br>':''}${f.ifsc?'IFSC code: '+esc(f.ifsc)+'<br>':''}${f.upi?'UPI: '+esc(f.upi):''}</div>`:'';
 const sig=c.sig?`<div style="text-align:center">For: ${esc(f.name)}<br>${f.sign?`<img src="${f.sign}" style="height:50px">`:t._sample?'<span class="img" style="margin:6px 0">Image</span>':'<div style="height:40px"></div>'}<br>Authorized Signatory</div>`:'';
 const afs=S().af.map((a,i)=>a.on&&a.print&&p['af'+i]?`${esc(a.name)}: ${esc(p['af'+i])}`:'').filter(Boolean).join('<br>');
 const billTo=`<b>${t.type.startsWith('purchase')?'Bill From':'Bill To'}:</b><br>${esc(S().billingName&&p.billName||t.partyName||'Cash Sale')}<br>${esc(t.billAddr||'')}${t.phone?'<br>Contact No.: '+esc(t.phone):''}${gst&&p.gstin?'<br>GSTIN: '+esc(p.gstin):''}${afs?'<br>'+afs:''}`;
 const shipTo=S().shipping&&(t.shipAddr||p.shipAddr)?`<b>Ship To:</b><br>${esc(t.shipAddr||p.shipAddr)}`:'';
 const det=`<b>${TYPES[t.type].s} Details:</b><br>Bill No.: ${esc(noOf(t))}<br>Date: ${dmy(t.date)||'02-07-2019'}${S().fTime&&t.time?'<br>Time: '+esc(t.time):''}${S().dueDates&&t.due?'<br>Due Date: '+dmy(t.due):''}${t.poNo?'<br>PO No.: '+esc(t.poNo):''}${gst&&S().pos&&t.state?'<br>Place of Supply: '+esc(t.state):''}${t.eway?'<br>E-way bill: '+esc(t.eway):''}`;
 const foot=`${c.fd&&t.desc?`<div><b>Description:</b><br>${esc(t.desc)}</div>`:''}${c.ft?`<div><b>Terms &amp; Conditions:</b><br>${esc(t.terms||f.terms||'')}</div>`:''}`;
 const title=titleOf(t),dup=c.dup?'<div class="r" style="font-size:10px">ORIGINAL FOR RECIPIENT</div>':'';
 const sp=`<div style="height:${num(c.top)*4}px"></div>`;
 let h;
 if(lay=='gst1'||lay=='gst2'){
  h=`<div style="font-size:${fs}px">${sp}${lay=='gst2'?`<div style="background:${col};color:#fff;padding:10px 14px;margin:-4px -4px 10px">${co}</div>`:`<div style="display:flex;justify-content:space-between;border-bottom:1px solid ${col};padding-bottom:8px">${co}</div>`}
  <div style="text-align:center;font-size:20px;font-weight:700;color:${col};margin:8px 0">${esc(title)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:12px"><div>${billTo}</div><div>${shipTo}</div><div class="r">${det}</div></div>${tbl}
  <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:20px;margin-top:10px"><div>${foot.replace(/<div>/g,'<div style="margin-bottom:8px">')}${words}</div><div>${totBox}</div></div>
  <div style="border-top:1px dashed #999;margin-top:14px;padding-top:10px;display:flex;justify-content:space-between">${bank||'<div></div>'}${sig}</div></div>`}
 else{
  h=`<div style="font-size:${fs}px">${sp}${dup}<div class="c" style="font-size:${fs+5}px;font-weight:700;border:1px solid #222;padding:2px">${esc(title)}</div><div class="bd" style="border:1px solid #222;padding:6px;margin-top:-1px">${co}</div>
  <table class="bd" style="margin-top:-1px"><tr><td style="width:50%">${billTo}</td><td>${det}</td></tr>${shipTo?`<tr><td colspan="2">${shipTo}</td></tr>`:''}</table>
  <div style="margin-top:-1px">${tbl}</div>${taxSum}
  <table class="bd" style="margin-top:-1px"><tr><td style="width:55%;vertical-align:top">${words}</td><td style="vertical-align:top">${totBox}</td></tr></table>
  ${lay=='land1'||lay=='land2'?`<table class="bd" style="margin-top:-1px"><tr><td style="width:34%;vertical-align:top">${foot||'&nbsp;'}</td><td style="vertical-align:top">${bank||'&nbsp;'}</td><td style="width:26%">${sig}</td></tr></table>`:
  `<table class="bd" style="margin-top:-1px"><tr><td style="width:50%;vertical-align:top">${c.fd&&t.desc?`<b>Description:</b><br>${esc(t.desc)}`:'&nbsp;'}</td><td style="vertical-align:top">${c.ft?`<b>Terms &amp; Conditions:</b><br>${esc(t.terms||f.terms||'')}`:'&nbsp;'}</td></tr><tr><td style="vertical-align:top">${bank||'&nbsp;'}</td><td>${sig}</td></tr></table>`}</div>`}
 return`<div class="pv">${h}</div>`}
function thermalHtml(t,c){
 const f=firm(),w=c.size==2?220:c.size==3?300:c.size==4?380:Math.max(220,c.chars*6.4),f2=n=>(+n||0).toFixed(2),th=c.theme||1,p=party(t.partyId)||{};
 const b=x=>c.bold?`<b>${x}</b>`:x,rec=t._sample?num(t.paid):recvdD(t);
 const hdr=`<div class="c">${c.logo&&f.logo?`<img src="${f.logo}" style="height:40px"><br>`:''}${c.name?b(esc(f.name)):''}<br>${c.addr&&f.address?esc(f.address)+'<br>':''}${c.phone&&f.phone?'Ph.No.: '+esc(f.phone)+'<br>':''}${c.email&&f.email?esc(f.email)+'<br>':''}${c.gstin&&S().gst&&f.gstin?'GSTIN: '+esc(f.gstin):''}</div><hr><div class="c">${b(esc(titleOf(t)))}</div><hr>
 <div class="row"><span>Bill No.: ${esc(noOf(t))}</span><span>Date: ${dmy(t.date)}</span></div><hr><div class="c">${esc(t.partyName||'Cash Sale')}${t.phone?'<br>Ph. No.: '+esc(t.phone):''}</div>${th>=1?`<div><b>Bill To:</b><br>${esc(t.billAddr||'')}</div>`:''}<hr>`;
 const items=t.lines.map((l,i)=>{const it=item(l.itemId)||{};return th==1?`<div class="row"><span>${i+1} ${esc(l.name)}</span></div><div class="row"><span>${fq(l.qty)}</span><span>${f2(l.price)}</span><span>${f2(l.amt)}</span></div>`
  :`<div>${i+1} ${esc(l.name)}${c.it.hsn&&l.hsn&&S().gst?'('+esc(l.hsn)+')':''}</div><div class="row"><span>${fq(l.qty)}${c.it.uom&&it.unit?' '+esc(unitShort(it.unit)):''}</span>${th>=3&&c.it.mrp&&S().mrp?`<span>${l.mrp||''}</span>`:''}<span>${f2(l.price)}</span><span>${f2(l.amt)}</span></div>${l.da&&th>=2?`<div class="row"><span>Disc.(${(+l.dp).toFixed(0)}%)</span><span>-${f2(l.da)}</span></div>`:''}`}).join('');
 const head=th==1?'<div class="row"><b>Name</b></div><div class="row"><b>Qty</b><b>Price</b><b>Amount</b></div>':'<div class="row"><b>Item Name(HSN)</b></div><div class="row"><b>Qty</b><b>Price</b><b>Amount</b></div>';
 const tot=`<hr><div class="row"><span>${c.tot.qty?'Qty: '+fq(sum(t.lines,l=>l.qty)):''}</span><span>${b(f2(t.sub))}</span></div>${t.disc?`<div class="row"><span>Disc.</span><span>-${f2(t.disc)}</span></div>`:''}${c.tot.tax&&t.tax?`<div class="row"><span>Tax</span><span>${f2(t.tax)}</span></div>`:''}<div class="row"><span>${b('Total')}</span><span>${b(f2(t.total))}</span></div>${c.tot.recv?`<div class="row"><span>Received</span><span>${f2(rec)}</span></div>`:''}${c.tot.bal?`<div class="row"><span>Balance</span><span>${f2(t.total-rec)}</span></div>`:''}${c.tot.saved&&t.disc?`<div class="row"><span>You Saved</span><span>${f2(t.disc)}</span></div>`:''}<hr>`;
 return`<div class="pv t" style="max-width:${w}px;background:#fff">${hdr}${head}<hr>${items}${tot}${c.fd&&t.desc?`<div>${esc(t.desc)}</div>`:''}${c.ft?`<div class="c">${esc(t.terms||f.terms||'')}</div>`:''}${Array(num(c.extra)).fill('<br>').join('')}</div>`}
/* ================= preview ================= */
let PV={id:null,sample:false};
function showPreview(id){PV.id=id;const t=txn(id);if(!t)return;$('prev').classList.add('show');drawPrev()}
function closePrev(){$('prev').classList.remove('show');$('prev').innerHTML=''}
const LAYS=[['tally','Tally Theme'],['land1','Landscape Theme 1'],['land2','Landscape Theme 2'],['gst1','GST Theme 1'],['gst2','GST Theme 2']];
const printMode=()=>S().print.thermal.def&&!S().print.regular.def?"thermal":"regular";
function printTxn(id){const t=txn(id);if(!t)return;$("printArea").innerHTML=invHtml(t,printMode());window.print()}
function drawPrev(){const t=txn(PV.id);
 $("prev").innerHTML=`<div class="hd"><span>Preview</span><button class="ib" onclick="closePrev()">${I("x",28)}</button></div>
 <div class="ct"><div class="pg">${invHtml(t,printMode())}</div>
 <div class="fl"><button onclick="printTxn('${t.id}')" title="Print">${I("print",24)} Print</button><button onclick="printTxn('${t.id}')" title="Choose Save as PDF in the print dialog">${I("download",24)} PDF</button><button onclick="shareTxn('${t.id}')">Share on ${I("msg",22)}</button></div></div>`}
