'use strict';
/* ================= SETTINGS ================= */
const SSEC=[['general','GENERAL'],['transaction','TRANSACTION'],['print','PRINT'],['taxes','TAXES & GST'],['message','TRANSACTION MESSAGE'],['party','PARTY'],['item','ITEM'],['accounting','ACCOUNTING'],['multicur','MULTI CURRENCY']];
const tip=t=>`<span class="ib" title="${esc(t)}" style="width:22px;height:22px;color:#9aa;vertical-align:middle">${I('info',15)}</span>`;
/* checkbox bound to a settings path; re-renders when it changes the page layout */
const tg=(p,label,info,rr)=>`<label class="chk"><input type="checkbox" ${getPath(S(),p)?'checked':''} onchange="setPath(S(),'${p}',this.checked);save();${rr?'render()':''}"> <span>${label}</span>${info?tip(info):''}</label>`;
const tin=(p,label,type='text',x='')=>`<div class="fld"><label>${label}</label><input type="${type}" value="${esc(getPath(S(),p))}" ${x} oninput="setPath(S(),'${p}',${type=='number'?'num(this.value)':'this.value'});save()"></div>`;
const tsel=(p,label,o)=>`<div class="fld"><label>${label}</label><select onchange="setPath(S(),'${p}',this.value);save()">${opts(o,getPath(S(),p))}</select></div>`;
const PAL=['#8e8ae6','#e86b6b','#6b9ae8','#4cc4a8','#3f9d5a','#e0a63a','#d6c24a','#555555','#9b59b6','#ec6fa1','#2c3e8f','#1b77e6','#1abc9c','#7f8c8d','#c0392b','#e67e22','#27ae60','#2980b9','#8e44ad','#16a085','#d35400','#34495e','#b9770e','#117a65'];
R.settings=(sec)=>{sec=sec||'general';
 const nav_=`<div class="sn"><h2><span>Settings</span><button class="ib" style="color:#fff" onclick="nav('home')">${I('x',24)}</button></h2>${SSEC.map(([k,n])=>`<a class="${k==sec?'on':''}" onclick="nav('settings/${k}')">${n}</a>`).join('')}</div>`;
 return`<div class="set">${nav_}<div class="sc">${(SET[sec]||SET.general)()}</div></div>`};
const SET={};
SET.general=()=>{const s=S();return`<div class="sg"><div>
 <div class="sh">Home panel</div>
 ${tg('widgets.low','Show low stock items on the Home screen')}
 <div class="sh" style="margin-top:18px">Business details</div>
 <div class="fld"><label>Business name</label><input value="${esc(firm().name)}" oninput="firm().name=this.value;save()"></div>
 <div class="fld"><label>Phone</label><input value="${esc(firm().phone)}" oninput="firm().phone=this.value;save()"></div>
 <div class="fld"><label>Email</label><input value="${esc(firm().email)}" oninput="firm().email=this.value;save()"></div>
 <div class="fld"><label>Address</label><textarea rows="2" oninput="firm().address=this.value;save()">${esc(firm().address)}</textarea></div>
 ${s.gstinOn?`<div class="fld"><label>GSTIN</label><input value="${esc(firm().gstin)}" oninput="firm().gstin=this.value.toUpperCase();save()"></div>`:''}
 ${sel('fs_state','State',[['','Select'],...STATES.map(x=>[x,x])],firm().state,`onchange="firm().state=this.value;save()"`)}
 <div class="fld"><label>Terms & conditions (printed on invoices)</label><textarea rows="2" oninput="firm().terms=this.value;save()">${esc(firm().terms)}</textarea></div>
 <div class="rowset"><button class="btn" onclick="fileData('image/*',u=>{firm().logo=u;save();render()})">${firm().logo?'Change logo':'Upload logo'}</button>${firm().logo?`<img src="${firm().logo}" style="height:36px"><a onclick="firm().logo='';save();render()" style="cursor:pointer">remove</a>`:''}<button class="btn" onclick="fileData('image/*',u=>{firm().sign=u;save();render()})">${firm().sign?'Change signature':'Upload signature'}</button></div>
 <div class="fld"><label>UPI ID</label><input value="${esc(firm().upi)}" oninput="firm().upi=this.value;save()"></div>
 <div class="rowset"><div class="fld" style="flex:1"><label>Bank name</label><input value="${esc(firm().bankName)}" oninput="firm().bankName=this.value;save()"></div><div class="fld" style="flex:1"><label>Account no.</label><input value="${esc(firm().acc)}" oninput="firm().acc=this.value;save()"></div><div class="fld" style="flex:1"><label>IFSC</label><input value="${esc(firm().ifsc)}" oninput="firm().ifsc=this.value;save()"></div></div>
 </div><div>
 <div class="sh">Display</div>
 ${tin('cur','Currency symbol','text','style="max-width:120px"')}
 ${tsel('dec','Amount decimal places',[[0,'0'],[1,'1'],[2,'2'],[3,'3']])}
 ${tg('gstinOn','Enable GSTIN field',0,1)}
 <div class="sh" style="margin-top:18px">Stock</div>
 ${tg('negStock','Block sale when stock is insufficient','Prevents selling more than available stock')}
 ${tg('blockItems','Do not allow adding new items while billing')}
 ${tg('blockParties','Do not allow adding new parties while billing')}
 ${tg('stockMaint','Enable stock maintenance','Stock is reduced on sale and increased on purchase')}
 <div class="sh" style="margin-top:18px">Data</div>
 ${tg('audit','Record audit trail')}${tg('autoBackup','Download a backup automatically on first open each day')}
 <div class="rowset"><button class="btn b" onclick="backupNow()">Backup now</button><button class="btn" onclick="nav('backup')">Restore…</button></div>
 </div></div>`};
SET.transaction=()=>{const s=S();return`<div class="sg"><div>
 <div class="sh">Transaction Header</div>
 ${tg('fTime','Add time on transactions','Shows a time field and prints it on the invoice')}${tg('cashDefault','Cash sale by default')}${tg('billingName','Billing name of parties','Print the party\'s billing name instead of the display name')}${tg('custPO',"Customer's P.O. details on transactions")}
 <div class="sh" style="margin-top:18px">Items Table</div>
 ${tg('inclTaxRate','Display purchase/sale price with tax by default')}${tg('freeQty','Free item quantity','Adds a Free Qty column')}${tg('itemDisc','Item-wise discount')}${tg('itemTax','Item-wise tax')}
 <div class="sh" style="margin-top:18px">Taxes, Discount & Totals</div>
 ${tg('txnTax','Transaction-wise tax')}${tg('txnDisc','Transaction-wise discount')}${tg('roundOn','Round off the total by default')}
 <div class="rowset">${tsel('roundMode','Round-off mode',['Nearest','Up','Down'])}${tsel('roundTo','To the nearest',[[1,'1'],[5,'5'],[10,'10'],[0.5,'0.5']])}</div>
 </div><div>
 <div class="sh">More Transaction Features</div>
 ${tg('ewayBill','E-way bill number')}${tg('quickEntry','Quick entry','Faster item entry on the bill')}${tg('passEdit','Passcode for editing/deleting transactions')}${tg('discPay','Discount during payments')}${tg('linkPay','Link payments to invoices')}${tg('dueDates','Due dates and payment terms on invoices')}
 <div class="sh" style="margin-top:18px">Transaction Prefixes</div>
 ${[['sale','Sale Invoice'],['estimate','Estimate'],['salereturn','Credit Note'],['purchase','Purchase Order'],['purchasereturn','Debit Note'],['payin','Payment-In'],['payout','Payment-Out'],['expense','Expense'],['income','Other Income']].map(([k,n])=>`<div class="rowset"><span style="width:150px">${n}</span><input style="width:160px" value="${esc(s.prefix[k])}" oninput="S().prefix['${k}']=this.value;save()"></div>`).join('')}
 <div class="sh" style="margin-top:18px">Additional Features</div>
 ${tg('modEstimate','Estimate / Quotation',0,1)}${tg('modIncome','Other income',0,1)}
 </div></div>`};
SET.taxes=()=>{const s=S();return`<div class="sg"><div>
 <div class="sh">GST</div>${tg('gst','GST applicable',0,1)}${s.gst?`${tg('hsn','HSN/SAC code')}${tg('pos','Enable place of supply','Splits tax into CGST/SGST or IGST by state')}${tg('reverse','Reverse charge')}${tg('composite','Composite scheme')}`:''}
 <div class="sh" style="margin-top:18px">Other taxes</div>${tg('tcs','TCS')}${tg('tds','TDS')}
 </div><div><div class="sh">Tax rates <button class="btn o sm" style="margin-left:auto" onclick="taxForm()">${I('plus',14)} Add tax</button></div>
 <table class="tb"><thead><tr><th>Name</th><th class="r">Rate %</th><th></th></tr></thead><tbody>${db.taxes.map(t=>`<tr><td>${esc(t.name)}</td><td class="r">${t.rate}</td><td class="r"><button class="btn sm dn" onclick="delTax('${t.id}')">Delete</button></td></tr>`).join('')}</tbody></table></div></div>`};
function taxForm(){modal('Add Tax',`<div class="fg">${fld('tx_n','Tax name *')}${fld('tx_r','Rate % *','','number','step="any" min="0"')}</div>`,`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn b" onclick="{const n=fv('tx_n').trim(),r=num(fv('tx_r'));if(!n)return toast('Enter tax name',1);if(db.taxes.some(t=>t.name==n))return toast('Tax exists',1);db.taxes.push({id:uid(),name:n,rate:r});save();closeModal();render()}">Save</button>`,'s')}
function delTax(id){if(db.items.some(i=>i.taxId==id))return toast('Tax is used by items',1);if(db.taxes.length<2)return toast('Keep at least one tax',1);db.taxes=db.taxes.filter(t=>t.id!=id);save();render()}
SET.message=()=>{const s=S();return`<div class="sg"><div>
 <div class="sh">Send transaction message</div>${tsel('msgVia','Send through',[['wa','WhatsApp'],['sms','SMS']])}
 ${tg('msgParty','Send message to party')}${tg('msgSelf','Send a copy to myself')}${tg('msgLink','Include invoice link','Not available offline; amounts are included in the message text')}${tg('msgBal','Include total balance of party')}${tg('msgPay','Include payment details')}
 <div class="fld"><label>Message heading</label><textarea rows="2" oninput="S().msgHead=this.value;save()">${esc(s.msgHead)}</textarea></div>
 <div class="fld"><label>Message footer</label><textarea rows="2" oninput="S().msgFoot=this.value;save()">${esc(s.msgFoot)}</textarea></div>
 </div><div><div class="sh">Message for these transactions</div>${[['sale','Sale'],['purchase','Purchase'],['salereturn','Sale return'],['purchasereturn','Purchase return'],['payin','Payment-In'],['payout','Payment-Out'],['estimate','Estimate'],['cancel','Cancelled invoices']].map(([k,n])=>tg('autoMsg.'+k,n)).join('')}
 <div class="sh" style="margin-top:18px">Payment reminder</div>${tg('payRemind','Enable payment reminders')}
 <div class="fld"><label>Message ({party}, {amount}, {firm})</label><textarea rows="3" oninput="S().remindMsg=this.value;save()">${esc(s.remindMsg)}</textarea></div></div></div>`};
SET.party=()=>{const s=S();return`<div class="sg"><div>
 <div class="sh">Party</div>${tg('gstinOn','Party GSTIN number',0,1)}${tg('grouping','Party grouping')}${tg('shipping','Shipping address')}${tg('partyStatus','Party status (active / inactive)')}${tg('loyalty','Loyalty points','1 point for every 100 spent; redeem from the POS screen')}
 <div class="sh" style="margin-top:18px">Payment reminder</div>${tg('payRemind','Remind about pending payments')}${tin('remindDays','Remind after (days)','number','style="max-width:140px"')}
 </div><div><div class="sh">Additional fields</div>
 ${s.af.map((a,i)=>`<div class="rowset"><label class="chk" style="padding:0"><input type="checkbox" ${a.on?'checked':''} onchange="S().af[${i}].on=this.checked;save()"></label><input style="flex:1" placeholder="Additional field ${i+1}" value="${esc(a.name)}" oninput="S().af[${i}].name=this.value;save()"><label class="chk" style="padding:0">Show in print <input type="checkbox" ${a.print?'checked':''} onchange="S().af[${i}].print=this.checked;save()"></label></div>`).join('')}
 <div class="sh" style="margin-top:18px">Party groups <button class="btn o sm" style="margin-left:auto" onclick="groupForm()">${I('plus',14)} Add</button></div>${db.groups.map((g,i)=>`<div class="rowset"><span style="flex:1">${esc(g)}</span><button class="btn sm dn" onclick="db.groups.splice(${i},1);save();render()">Delete</button></div>`).join('')}</div></div>`};
function groupForm(){modal('Add Party Group',fld('gp_n','Group name *'),`<button class="btn" onclick="closeModal()">Cancel</button><button class="btn b" onclick="{const n=fv('gp_n').trim();if(!n)return;if(!db.groups.includes(n))db.groups.push(n);save();closeModal();render()}">Save</button>`,'s')}
SET.item=()=>{const s=S();return`<div class="sg"><div>
 <div class="sh">Item settings</div>${tg('itemOn','Enable item',0,1)}
 <div class="fld"><label>What do you sell?</label><select onchange="S().sells=this.value;save()">${opts(['Product','Service','Product/Service'],s.sells)}</select></div>
 ${tg('barcode','Barcode scan','Search items by barcode on the POS screen')}${tg('stockMaint','Stock maintenance')}${tg('lowDialog','Show low-stock dialog')}${tg('itemUnit','Item unit')}${tg('defUnit','Default unit')}${tg('itemCat','Item category')}${tg('partyRate','Party-wise item rate')}${tg('itemDesc','Description')}${tg('wholesale','Wholesale price')}${tg('updSale','Update sale price from transaction')}
 ${tsel('qtyDec','Quantity decimal places',[0,1,2,3,4])}
 </div><div><div class="sh">Additional item fields</div>
 ${[['mrp','MRP','mrpName'],['serial','Serial no.','serialName'],['batch','Batch no.','batchName'],['exp','Expiry date','expName'],['mfg','Manufacturing date','mfgName'],['model','Model no.','modelName'],['size','Size','sizeName']].map(([k,n,nm])=>`<div class="rowset"><label class="chk" style="padding:0;min-width:200px"><input type="checkbox" ${s[k]?'checked':''} onchange="S().${k}=this.checked;save()"> ${n}</label><input style="flex:1" value="${esc(s[nm])}" oninput="S().${nm}=this.value;save()"></div>`).join('')}
 <div class="sh" style="margin-top:18px">Custom fields <button class="btn o sm" style="margin-left:auto" onclick="{const n=prompt('Field name');if(n){S().custom.push(n);save();render()}}">${I('plus',14)} Add</button></div>${s.custom.map((c,i)=>`<div class="rowset"><span style="flex:1">${esc(c)}</span><button class="btn sm dn" onclick="S().custom.splice(${i},1);save();render()">Delete</button></div>`).join('')}</div></div>`};
SET.accounting=()=>`<div class="sg"><div><div class="sh">Accounting</div>${tg('acct','Show accounting reports','Profit & loss, trial balance and balance sheet')}${tg('journal','Journal entry style summaries')}${tg('gstrErr','Warn about GST filing errors')}<p class="mute" style="max-width:420px">Reports are generated from your invoices, payments and expenses. Manual journal entries are not supported.</p></div></div>`;
SET.multicur=()=>`<div class="sg"><div><div class="sh">Multi currency</div>${tg('multiCur','Enable multi-currency',0,1)}<p class="mute" style="max-width:420px">Only the currency symbol is switchable (Settings → General). Exchange-rate conversion is not available.</p></div></div>`;
/* ---------- print settings ---------- */
const PLAY=[['tally','Tally Theme'],['land1','Landscape Theme 1'],['land2','Landscape Theme 2'],['gst1','GST Theme 1'],['gst2','GST Theme 2']];
UI.ptab=UI.ptab||'regular';
/* live miniature of each layout */
const thumb=(m,cfg,on,label,set)=>{const w=m=='thermal'?320:794;return`<div class="opt ${on?'on':''}" role="button" tabindex="0" aria-pressed="${on}" onclick="${set};save();render()" onkeydown="if(event.key=='Enter'||event.key==' '){event.preventDefault();this.click()}"><div class="th"><div style="width:${w}px;zoom:${(120/w).toFixed(4)}">${invHtml(sampleTxn(),m,cfg)}</div></div><span>${label}</span></div>`};
SET.print=()=>{const pr=S().print,m=UI.ptab,c=pr[m],th=m=='thermal';
 const P_=(p,l)=>`<label class="chk"><input type="checkbox" ${getPath(c,p)?'checked':''} onchange="setPath(S().print.${m},'${p}',this.checked);save();render()"> <span>${l}</span></label>`;
 const tabs=`<div class="tabs sm" style="margin:-6px 0 14px"><a class="${m=='regular'?'on':''}" onclick="UI.ptab='regular';render()">Regular Printer</a><a class="${m=='thermal'?'on':''}" onclick="UI.ptab='thermal';render()">Thermal Printer</a></div>`;
 const opt=th?`<div class="sh">Thermal options</div>
 <div class="lay">${[1,2,3,4].map(n=>thumb('thermal',{...c,theme:n},c.theme==n,'Theme '+n,'S().print.thermal.theme='+n)).join('')}</div>
 <div class="rowset"><span>Page size</span><select onchange="S().print.thermal.size=+this.value;save();render()">${opts([[2,'2 inch'],[3,'3 inch'],[4,'4 inch']],c.size)}</select><span>Characters / line</span><input type="number" style="width:80px" value="${c.chars}" oninput="S().print.thermal.chars=num(this.value);save()"></div>
 ${P_('bold','Bold text')}${P_('cut','Auto cut paper')}${P_('drawer','Open cash drawer')}
 <div class="rowset"><span>Extra lines at end</span><input type="number" min="0" style="width:80px" value="${c.extra}" oninput="S().print.thermal.extra=num(this.value);save();render()"><span>Copies</span><input type="number" min="1" style="width:80px" value="${c.copies}" oninput="S().print.thermal.copies=num(this.value);save()"></div>`
 :`<div class="sh">Change layout</div><div class="lay">${PLAY.map(([k,n])=>thumb('regular',{...c,layout:k},c.layout==k,n,'S().print.regular.layout=\''+k+'\'')).join('')}</div>
 <div class="sh" style="margin-top:14px">Change colors</div><div class="cols">${PAL.map(x=>`<i class="${c.color==x?'on':''}" style="background:${x}" onclick="S().print.regular.color='${x}';save();render()"></i>`).join('')}</div>
 <div class="rowset"><span>Paper size</span><select onchange="S().print.regular.paper=this.value;save()">${opts(['A4','A5','Letter'],c.paper)}</select><span>Orientation</span><select onchange="S().print.regular.orient=this.value;save()">${opts(['Portrait','Landscape'],c.orient)}</select></div>
 <div class="rowset"><span>Company name text size</span><select onchange="S().print.regular.nameSize=this.value;save();render()">${opts(['Small','Medium','Large'],c.nameSize)}</select><span>Invoice text size</span><select onchange="S().print.regular.textSize=this.value;save();render()">${opts(['Small','Medium','Large'],c.textSize)}</select></div>
 <div class="rowset"><span>Top spacing (px)</span><input type="number" min="0" style="width:80px" value="${c.top}" oninput="S().print.regular.top=num(this.value);save();render()"></div>
 ${P_('dup','Print "Original for recipient"')}`;
 const names=`<div class="sh" style="margin-top:18px">Transaction titles on print</div>${[['sale','Sale'],['estimate','Estimate'],['purchase','Purchase'],['salereturn','Credit note']].map(([k,n])=>`<div class="rowset"><span style="width:110px">${n}</span><input value="${esc(pr.names[k])}" oninput="S().print.names['${k}']=this.value;save();render()"></div>`).join('')}`;
 const company=`<div class="sh" style="margin-top:18px">Company Info / Header</div>${P_('name','Company name')}${P_('logo','Company logo')}${P_('addr','Address')}${P_('email','Email')}${P_('phone','Phone number')}${S().gst?P_('gstin','GSTIN on sale'):''}`;
 const items=`<div class="sh" style="margin-top:18px">Item Table</div>${[['sno','S. No.'],['hsn','HSN/SAC code'],['uom','Unit of measurement'],['mrp','MRP'],['desc','Description'],['batch','Batch no.'],['exp','Expiry date'],['mfg','Mfg date'],['size','Size'],['model','Model no.'],['serial','Serial no.']].map(([k,n])=>P_('it.'+k,n)).join('')}`;
 const tot=`<div class="sh" style="margin-top:18px">Totals & Taxes</div>${[['qty','Total item quantity'],['recv','Received amount'],['bal','Balance amount'],['curBal','Current balance of party'],['tax','Tax details'],['saved','You saved']].map(([k,n])=>P_('tot.'+k,n)).join('')}
 <div class="rowset"><span>Amount in words</span><select onchange="S().print.${m}.words=this.value;save();render()">${opts([['Indian','Indian (Lakh/Crore)'],['International','International'],['','Hide']],c.words)}</select></div>`;
 const foot=`<div class="sh" style="margin-top:18px">Footer</div>${P_('fd','Description')}${P_('ft','Terms & conditions')}${th?'':P_('bank','Bank details')}${th?'':P_('sig','Signature')}
 <div class="rowset"><label class="chk"><input type="radio" name="pdef" ${c.def?'checked':''} onchange="S().print.regular.def=${!th};S().print.thermal.def=${th};save();render()"> <span>Use ${th?'thermal':'regular'} printer for printing invoices</span></label></div>`;
 const t=sampleTxn();
 return`<div class="sh" style="font-size:22px;border:0">Print settings</div>${tabs}<div class="sp2"><div>${opt}${names}${company}${items}${tot}${foot}</div><div class="prev">${invHtml(t,m)}</div></div>`};
/* ================= UTILITIES ================= */
const SAMPLE_ITEMS=[['Whey Protein 2kg',3500,2800],['Creatine 250g',1200,900],['Water Bottle 1L',150,80],['Gym Towel',250,120],['Energy Drink',80,50],['Lifting Gloves',450,280],['Resistance Band',400,220],['Skipping Rope',250,130]];
R.utilities=(k,a)=>{
 const h=(t,sub)=>`<div class="ph"><h1>${t}</h1></div><div class="gap"></div>`;
 if(k=='barcode')return h('Barcode Generator')+barcodePage();
 if(k=='bulk')return h('Update Items In Bulk')+bulkPage();
 if(k=='parties')return h('Import Parties')+importBox('parties');
 return h('Import Items')+importBox('items')};
function importBox(kind){const it=kind=='items';
 return`<div class="imp"><div class="o on"><div style="font-size:21px;margin-bottom:10px">${I('download',40)}</div><b style="font-size:19px">Import from Excel file</b><p class="mute">${it?'Columns: Name, Type (product/service), Code, HSN, Sale price, Purchase price, GST %, Stock, Min stock':'Columns: Name, Phone, Email, Type (customer/supplier/other), GSTIN, State, Address, Opening balance'}</p><button class="btn b" onclick="importCsv('${kind}')">Choose file</button></div>
 <div class="o"><div style="margin-bottom:10px">${I('file',40)}</div><b style="font-size:19px">Download sample file</b><p class="mute">Open it in Excel, fill your rows and save.</p><button class="btn" onclick="sampleCsv('${kind}')">Download sample</button></div></div>`}
function sampleCsv(k){k=='items'?xlsxOut('items-sample',['Name','Type','Code','HSN','Sale price','Purchase price','GST %','Stock','Min stock'],[['Protein Bar','product','','2106',100,70,18,50,10]]):xlsxOut('parties-sample',['Name','Phone','Email','Type','GSTIN','State','Address','Opening balance'],[['Ravi Kumar','9876543210','ravi@example.com','customer','','Tamil Nadu','Chennai',0]])}
/* choose an Excel or CSV file and hand back its rows */
function pickRows(done){const i=document.createElement('input');i.type='file';i.accept='.xlsx,.csv';i.onchange=async()=>{const f=i.files[0];if(!f)return;let rows;try{rows=/\.xlsx$/i.test(f.name)?await xlsxRows(await f.arrayBuffer()):csvParse((await f.text()).replace(/^\uFEFF/,''))}catch(e){return toast('Could not read this file. Save it as .xlsx and try again.',1)}done(rows)};i.click()}
function importCsv(kind){pickRows(rows=>{if(rows.length<2)return toast('No data rows found',1);const H=rows[0].map(x=>x.trim().toLowerCase()),col=(...n)=>H.findIndex(h=>n.includes(h));let add=0,skip=0;const nn=v=>num(String(v||'').replace(/,/g,''));
 if(kind=='items'){const c={n:col('name','item name'),t:col('type'),code:col('code','item code'),hsn:col('hsn'),s:col('sale price','sale'),b:col('purchase price','purchase'),g:col('gst %','gst'),st:col('stock'),mn:col('min stock')};if(c.n<0)return toast('A "Name" column is required',1);
  rows.slice(1).forEach(r=>{const name=(r[c.n]||'').trim();if(!name||db.items.some(i=>i.name.toLowerCase()==name.toLowerCase())){skip++;return}const rate=nn(r[c.g]),tx=db.taxes.find(t=>t.rate==rate&&t.name.startsWith('GST'))||db.taxes[0],ty=(r[c.t]||'product').toLowerCase().startsWith('s')?'service':'product';
   db.items.push({id:uid(),type:ty,name,code:(r[c.code]||'').trim(),hsn:r[c.hsn]||'',sale:nn(r[c.s]),saleTax:'without',buy:nn(r[c.b]),buyTax:'without',taxId:tx.id,gst:tx.rate,stock:ty=='product'?nn(r[c.st]):0,openQty:ty=='product'?nn(r[c.st]):0,min:nn(r[c.mn]),unit:'NUMBERS',cat:''});add++})}
 else{const c={n:col('name','party name'),p:col('phone'),e:col('email'),t:col('type'),g:col('gstin'),s:col('state'),a:col('address'),o:col('opening balance','opening')};if(c.n<0)return toast('A "Name" column is required',1);
  rows.slice(1).forEach(r=>{const name=(r[c.n]||'').trim();if(!name||db.parties.some(p=>p.name.toLowerCase()==name.toLowerCase())){skip++;return}const ty=(r[c.t]||'customer').toLowerCase();
   db.parties.push({id:uid(),name,phone:(r[c.p]||'').trim(),email:r[c.e]||'',type:['customer','supplier','other'].includes(ty)?ty:'customer',gstin:(r[c.g]||'').toUpperCase(),state:r[c.s]||'',billAddr:r[c.a]||'',opening:nn(r[c.o]),openType:'collect',joined:today(),status:'Active'});add++})}
 save();log('Imported '+kind);toast(`Imported ${add}, skipped ${skip} (duplicates or blank)`);render()})}
function presetItems(){const g=db.taxes.find(t=>t.name=='GST@18%')||db.taxes[0];let n=0;SAMPLE_ITEMS.forEach(([name,sale,buy])=>{if(db.items.some(i=>i.name==name))return;db.items.push({id:uid(),type:'product',name,sale,saleTax:'with',buy,buyTax:'without',taxId:g.id,gst:g.rate,unit:'NUMBERS',cat:'',code:String(Math.floor(1e10+Math.random()*9e10)),stock:0,min:0,hsn:''});n++});save();toast(n+' items added');nav('items')}
/* Code 39 barcode as inline SVG */
const C39={'0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn','A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn','K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn','U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn'};
function code39(txt){txt=String(txt).toUpperCase().replace(/[^0-9A-Z\-. ]/g,'');let x=10,r='';for(const ch of '*'+txt+'*'){const p=C39[ch];for(let i=0;i<9;i++){const w=p[i]=='w'?3:1;if(i%2==0)r+=`<rect x="${x}" y="0" width="${w}" height="50" fill="#000"/>`;x+=w}x+=1}return`<svg viewBox="0 0 ${x+10} 66" width="${Math.min(240,x+10)}" height="66" style="background:#fff">${r}<text x="${(x+10)/2}" y="62" font-size="11" text-anchor="middle" font-family="monospace">${txt}</text></svg>`}
/* one product as many labels as needed, or one label for every product */
const bcCoded=()=>db.items.filter(i=>i.code);
function bcLabels(){const L=bcCoded(),one=L.find(i=>i.id==UI.bcItem),list=UI.bcItem=='all'?L:one?Array(UI.bcN).fill(one):[];
 return list.map(i=>`<div style="border:1px solid #ddd;padding:8px;text-align:center;width:250px;break-inside:avoid"><div style="font-size:12px;margin-bottom:4px">${esc(i.name)} · ${fm(i.sale)}</div>${code39(i.code)}</div>`).join('')}
function bcDraw(){$('bcArea').innerHTML=bcLabels()}
function bcPrint(){$('printArea').innerHTML=`<div class="pv" style="padding:6mm"><div style="display:flex;flex-wrap:wrap;gap:8px">${bcLabels()}</div></div>`;window.print()}
function barcodePage(){const L=bcCoded();if(!L.length)return'<div class="box empty">Items need an item code. Open an item and click Assign Code.</div>';
 if(UI.bcItem!='all'&&!L.some(i=>i.id==UI.bcItem))UI.bcItem=L[0].id;UI.bcN=UI.bcN||10;
 return`<div class="box"><div class="toolbar"><h2>Item barcodes (Code 39)</h2><button class="btn b" onclick="bcPrint()">Print labels</button></div>
 <div class="rowset" style="padding:0 14px">${sel('bc_item','Product',[...L.map(i=>[i.id,i.name]),['all','All products (one label each)']],UI.bcItem,'onchange="UI.bcItem=this.value;render()"')}${UI.bcItem=='all'?'':fld('bc_n','Number of labels',UI.bcN,'number','min="1" max="500" oninput="UI.bcN=Math.min(500,Math.max(1,Math.floor(num(this.value))||1));bcDraw()"')}</div>
 <div style="display:flex;flex-wrap:wrap;gap:14px;padding:14px" id="bcArea">${bcLabels()}</div></div>`}
/* edits are held until Save; a new stock figure is recorded as an adjustment */
const BULK={};
function bulkSet(id,f,v){(BULK[id]||(BULK[id]={}))[f]=v;const e=$('bk_n');if(e)e.textContent=bulkCount()}
const bulkCount=()=>{const n=Object.keys(BULK).length;return n?n+' item(s) changed, not saved yet':''};
function bulkSave(){if(!can('stock'))return toast('You do not have permission for this. Ask the admin.',1);
 const ids=Object.keys(BULK).filter(id=>item(id));if(!ids.length)return toast('Nothing to save');
 if(S().negStock&&ids.some(id=>num(BULK[id].stock)<0))return toast('Stock cannot go negative',1);
 for(const id of ids){const i=item(id),c=BULK[id];
  if('cat'in c)i.cat=c.cat;
  if('unit'in c){i.unit=c.unit;if(!c.unit||c.unit==i.unit2){i.unit2='';i.conv=0}}
  if('taxId'in c){const t=taxOf(c.taxId);i.taxId=t.id;i.gst=t.rate}
  for(const f of['sale','buy','min'])if(f in c&&c[f]!=='')i[f]=num(c[f]);
  if('stock'in c&&c.stock!==''&&i.type=='product'){const q=+(num(c.stock)-num(i.stock)).toFixed(4);if(q){i.stock=num(c.stock);db.stockLog.push({id:uid(),itemId:id,date:today(),qty:q,price:num(i.buy),note:'Bulk update'})}}}
 for(const k in BULK)delete BULK[k];log('Bulk updated '+ids.length+' item(s)');save();render();toast(ids.length+' item(s) saved')}
function bulkPage(){UI.bq=UI.bq||'';const q=UI.bq.toLowerCase(),list=db.items.filter(i=>!q||i.name.toLowerCase().includes(q));
 const val=(i,f,cur)=>BULK[i.id]&&f in BULK[i.id]?BULK[i.id][f]:cur;
 const box=(i,f,cur,w,off)=>`<input type="number" step="any" style="width:${w}px;text-align:right" value="${esc(val(i,f,num(cur)))}" ${off?'disabled':''} oninput="bulkSet('${i.id}','${f}',this.value)">`;
 return`<div class="box"><div class="toolbar"><div class="srch" style="max-width:300px">${I('search',16)}<input id="q" placeholder="Filter items" value="${esc(UI.bq)}" oninput="UI.bq=this.value;render()"></div><span class="mute">Change values, then click Save.</span><span class="sp"></span><b id="bk_n" class="bad">${bulkCount()}</b><button class="btn b" onclick="bulkSave()">Save changes</button></div>
 <div style="overflow:auto"><table class="tb"><thead><tr><th>Item</th><th>Type</th><th>Category</th><th class="r">Current stock</th><th class="r">New stock</th><th>Unit</th><th class="r">Sale price</th><th class="r">Purchase price</th><th>Tax</th><th class="r">Min stock</th></tr></thead><tbody>${list.map(i=>{const sv=i.type=='service';return`<tr><td>${esc(i.name)}</td><td>${i.type}</td><td><select onchange="bulkSet('${i.id}','cat',this.value)"><option value=""></option>${opts(db.cats,val(i,'cat',i.cat))}</select></td><td class="r"><b class="${!sv&&num(i.stock)<=num(i.min)?'bad':''}">${sv?'-':fq(i.stock)}</b></td><td>${sv?'-':box(i,'stock',i.stock,90)}</td><td><select onchange="bulkSet('${i.id}','unit',this.value)"><option value=""></option>${db.units.map(u=>`<option value="${esc(u.name)}" ${u.name==val(i,'unit',i.unit)?'selected':''}>${esc(u.name)} (${esc(u.short)})</option>`).join('')}</select></td><td>${box(i,'sale',i.sale,110)}</td><td>${box(i,'buy',i.buy,110,sv)}</td><td><select onchange="bulkSet('${i.id}','taxId',this.value)">${db.taxes.map(t=>`<option value="${t.id}" ${t.id==val(i,'taxId',i.taxId)?'selected':''}>${esc(t.name)}</option>`).join('')}</select></td><td>${box(i,'min',i.min,90,sv)}</td></tr>`}).join('')}</tbody></table></div></div>`}
R.after_settings=()=>{const p=document.querySelector('.prev'),v=p&&p.firstElementChild;if(v&&!v.classList.contains('t')){v.style.width='794px';v.style.zoom=Math.min(1,(p.clientWidth-24)/794)}};
/* ================= BACKUP ================= */
R.backup=(k)=>{
 const tabs=`<div class="tabs sm rd" style="background:#fff;padding:0 14px">${[['','Backup & Restore'],['auto','Auto Backup'],['audit','Audit Trail']].map(([a,t])=>`<a class="${(k||'')==a?'on':''}" onclick="nav('backup${a?'/'+a:''}')">${t}</a>`).join('')}</div>`;
 let body='';
 if(k=='audit')body=`<div class="box"><div class="toolbar"><h2>Audit trail</h2><span class="mute">Last ${db.audit.length} actions</span>${isSuper()&&db.audit.length?`<span class="sp"></span><button class="btn" onclick="auditAll()">Select all</button><button class="btn b" onclick="auditDel()">Delete selected</button>`:''}</div>${dtable('au',[...(isSuper()?[{h:'Select',nf:1}]:[]),{h:'When'},{h:'Action'}],[...db.audit].reverse().map(a=>{const w=a.t.replace('T',' ').slice(0,19);if(!isSuper())return row([w,a.m]);a.id=a.id||uid();return row(['',w,a.m],[`<input type="checkbox" ${AUSEL.has(a.id)?'checked':''} onchange="this.checked?AUSEL.add('${a.id}'):AUSEL.delete('${a.id}')">`,w,esc(a.m)])}),{empty:'Nothing recorded yet'})}</div>`;
 else if(k=='auto')body=`<div class="box"><h2>Auto backup</h2><p style="max-width:600px">A browser app cannot write to a folder silently. With auto backup on, a backup file is <b>downloaded the first time you open the app each day</b>. Keep those files somewhere safe (a cloud drive folder works well).</p>${tg('autoBackup','Download a backup automatically each day',0,1)}<p class="mute">Last backup: ${esc(S().lastBackup||'never')}</p></div>`;
 else body=`<div class="imp"><div class="o on"><div style="margin-bottom:10px">${I('download',40)}</div><b style="font-size:19px">Backup now</b><p class="mute">Download all your data as one file.<br>Last backup: ${esc(S().lastBackup||'never')}</p><button class="btn b" onclick="backupNow()">Download backup</button></div>
 <div class="o"><div style="margin-bottom:10px">${I('file',40)}</div><b style="font-size:19px">Restore from backup</b><p class="mute">Replaces ALL current data with the file's contents.</p><button class="btn r" onclick="restoreBackup()">Choose backup file</button></div></div>`;
 return`<div class="ph"><h1>Sync, Share & Backup</h1></div>${tabs}<div class="gap"></div>${body}`};
function restoreBackup(){fileText('.json,application/json',t=>{let o;try{o=JSON.parse(t)}catch(e){return toast('This is not a valid backup file',1)}
 if(!o||o.v!=2||!Array.isArray(o.txns)||!o.settings||!Array.isArray(o.parties))return toast('This backup is from an incompatible version',1);
 ask(`Restore this backup? It has ${o.parties.length} parties and ${o.txns.length} transactions, and will REPLACE everything currently saved.`,()=>{db=o;save();toast('Backup restored');nav('home');render()})})}

/* audit trail clean-up, Super Admin only; the database refuses it from anyone else */
const AUSEL=new Set();
function auditAll(){const all=db.audit.every(a=>AUSEL.has(a.id));AUSEL.clear();if(!all)db.audit.forEach(a=>AUSEL.add(a.id));render()}
function auditDel(){if(!isSuper())return;const ids=db.audit.filter(a=>AUSEL.has(a.id)).map(a=>a.id);if(!ids.length)return toast('Tick the entries to delete first',1);
 ask('Permanently delete '+ids.length+' audit trail entr'+(ids.length==1?'y':'ies')+'? This cannot be undone.',async()=>{
  try{if(typeof rpc=='function'){await queue;
    for(let i=0;i<ids.length;i+=300)await rpc('push',{ops:ids.slice(i,i+300).map(id=>({k:'audit',i:id,del:true}))});
    if((await api('/rest/v1/rec?select=id&kind=eq.audit&deleted=eq.false&id=eq.'+encodeURIComponent(ids[0]))).length)throw new Error('the database is not updated yet. Run setup.sql again in Supabase');
    ids.forEach(id=>snap.delete('audit|'+id))}
   db.audit=db.audit.filter(a=>!AUSEL.has(a.id));AUSEL.clear();save();render();toast(ids.length+' deleted')}
  catch(e){toast('Not deleted: '+e.message,1)}})}
