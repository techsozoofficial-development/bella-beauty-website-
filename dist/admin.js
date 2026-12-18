const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const currency=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n||0);
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
function offset(d,days){
 const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+days);return t.toISOString().slice(0,10);
}
const plans={None:0,Silver:10,Gold:15,Platinum:20};
function validThrough(d){
 const t=new Date(d+'T00:00:00Z');t.setUTCFullYear(t.getUTCFullYear()+1);return offset(t.toISOString().slice(0,10),-1)
}
const active=c=>c.plan!=='None'&&today>=c.start&&today<=validThrough(c.start);
const member=c=>active(c)?c.plan+' · '+plans[c.plan]+'%':c.plan==='None'?'No plan':c.plan+(today<c.start?' · Upcoming':' · Expired');
function menuOptions(selected){
 return '<option value="" disabled '+(!selected?'selected':'')+'>Choose service</option>'+salonMenu.groups.map(({title,items})=>
  '<optgroup label="'+h(title)+'">'+items.map(({name,rate})=>'<option value="'+h(name)+'" '+(selected===name?'selected':'')+'>'+h(name)+' · '+rate+'</option>').join('')+'</optgroup>'
 ).join('');
}
const people=['Ananya','Meera','Kavya','Nila'].map((name,i)=>({name:name+' (demo)',phone:'000000000'+i,wa:'000000000'+i,plan:['Gold','None','Silver','Platinum'][i],start:offset(today,-32)}));
const visits=[{id:0,service:'Hair Styling',day:today,time:'10:30',status:'Confirmed'},{id:2,service:'Normal Facial',day:today,time:'14:30',status:'Requested'},{id:1,service:'Haircut',day:offset(today,1),time:'11:00',status:'Confirmed'}];
const bills=[];
const cash=n=>Math.round((n+Number.EPSILON)*100)/100;
function calculate(items,rate,offer,method){
 const subtotal=cash(items.reduce((sum,row)=>sum+row.price*row.qty,0));
 const discount=cash(subtotal*rate/100);
 const special=Math.min(cash((method==='Sequential'?subtotal-discount:subtotal)*offer/100),cash(subtotal-discount));
 return {subtotal,discount,special,total:cash(subtotal-discount-special)};
}
function makeBill(id,items,offer,method,day,payment){
 const c=people[id],rate=active(c)?plans[c.plan]:0;
 return {number:'BB-'+String(bills.length+1).padStart(4,'0'),id,items,offer,method,day,payment,customer:{...c},rate,...calculate(items,rate,offer,method)};
}
[[0,'Normal Pedicure',-12],[3,'Insta Brightening Facial',-4],[0,'Normal Manicure',0],[1,'Hair Styling',0]].forEach(([id,name,d])=>bills.push(makeBill(id,[{name,price:salonMenu.byName.get(name).price,qty:1}],0,'Sequential',offset(today,d),'UPI')));
const page=$('#page'),popup=$('#popup'),area=$('#formarea');
let view='Overview',profileId=null;
const primary=(txt,action)=>'<button class="btn" '+action+'>'+txt+'</button>';
const opts=(list,val)=>list.map(x=>'<option '+(val===x?'selected':'')+'>'+h(x)+'</option>').join('');
const customerOptions=id=>people.map((c,i)=>'<option value="'+i+'" '+(i===id?'selected':'')+'>'+h(c.name)+' · '+c.phone+'</option>').join('');
function heading(title,actions=''){return '<div class="title"><h1>'+h(title)+'</h1><div class="tools">'+actions+'</div></div>'}
function grid(headers,lines){
 return '<div class="scroll"><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+lines.map(cells=>'<tr>'+cells.map((x,i)=>'<td data-label="'+headers[i]+'">'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(lines.length?'':'<p class="empty">No records to show.</p>')+'</div>';
}
const card=(title,content)=>'<section class="box">'+(title?'<h2>'+title+'</h2>':'')+content+'</section>';
const client=id=>'<button class="link" data-profile="'+id+'">'+h(people[id].name)+'</button>';
const byPerson=id=>bills.filter(b=>b.id===id);
function billsTable(list){
 return grid(['Bill','Date','Customer','Services','Paid',''],[...list].reverse().map(b=>[b.number,dateLabel(b.day),client(b.id),h(b.items.map(r=>r.name).join(', ')),currency(b.total),'<button class="link" data-receipt="'+bills.indexOf(b)+'">View bill</button>']));
}
function agenda(list){
 return grid(['Date & time','Customer','Service','Status',''],[...list].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time)).map(v=>[dateLabel(v.day)+' · '+v.time,client(v.id),h(v.service),'<select aria-label="Appointment status" '+(v.billed!=null?'disabled ':'')+'data-status="'+visits.indexOf(v)+'">'+opts(['Requested','Confirmed','Completed','Cancelled'],v.status)+'</select>',v.billed!=null?'<button class="link" data-receipt="'+v.billed+'">View bill</button>':v.status==='Cancelled'?'':'<button data-visit="'+visits.indexOf(v)+'" class="link">Bill visit</button>']));
}
function overview(){
 const daily=bills.filter(b=>b.day===today),appts=visits.filter(v=>v.day===today);
 page.innerHTML=heading('Overview',primary('New bill','data-bill=""'))+'<p class="muted">'+dateLabel(today)+'</p><div class="metrics">'+[['Sales today',currency(daily.reduce((s,b)=>s+b.total,0)),'Bills'],['Visits booked',appts.filter(v=>v.status!=='Cancelled').length,'Appointments'],['Customers',people.length,'Customers']].map(([label,value,route])=>'<button data-go="'+route+'">'+label+'<strong>'+value+'</strong></button>').join('')+'</div>'+card('Today’s appointments',agenda(appts))+card('Recent bills',billsTable(bills.slice(-5)));
}
function search(label,render){
 page.insertAdjacentHTML('beforeend','<section class="box"><input aria-label="Search" id="search" type="search" placeholder="'+label+'"><div id="results"></div></section>');
 $('#search').oninput=()=>$('#results').innerHTML=render($('#search').value.trim().toLowerCase());
 $('#search').oninput();
}
function customers(){
 page.innerHTML=heading('Customers',primary('Add customer','data-customer=""'));
 search('Search by name or phone',q=>grid(['Name','Mobile','Membership','Visits','Last visit',''],people.flatMap((c,id)=>{
  const list=byPerson(id);
  return (c.name+' '+c.phone+' '+c.wa).toLowerCase().includes(q)?[[client(id),c.phone,member(c),list.length,list.length?dateLabel(list.at(-1).day):'—','<button class="link" data-bill="'+id+'">New bill</button>']]:[];
 })));
}
function profile(id){
 profileId=id;
 const c=people[id],list=byPerson(id);
 page.innerHTML='<button class="link" data-go="Customers">All customers</button>'+heading(c.name,'<button class="link" data-customer="'+id+'">Edit profile</button>'+primary('New bill','data-bill="'+id+'"'))+
 card('Customer details','<div class="info"><p>Mobile<strong>'+c.phone+'</strong></p><p>WhatsApp<strong>'+c.wa+'</strong></p><p>Membership<strong>'+member(c)+'</strong>'+(c.plan==='None'?'':'Through '+dateLabel(validThrough(c.start)))+'</p><p>Visits<strong>'+list.length+'</strong>'+(list.length>1?list.length-1+' repeat visits':'')+'</p><p>Total spend<strong>'+currency(list.reduce((sum,b)=>sum+b.total,0))+'</strong></p></div>')+card('Visit history',billsTable(list))+card('Appointments',agenda(visits.filter(v=>v.id===id)));
}
function go(next,id){
 view=next;
 all('.tabs button').forEach(b=>b.classList.toggle('chosen',b.dataset.go===(next==='Profile'?'Customers':next)));
 if(next==='Overview')overview();
 if(next==='Customers')customers();
 if(next==='Profile')profile(id);
 if(next==='Appointments')page.innerHTML=heading('Appointments',primary('Add appointment','data-appointment=""'))+card('',agenda(visits));
 if(next==='Bills'){
  page.innerHTML=heading('Bills',primary('New bill','data-bill=""'));
  search('Find a bill, customer or service',q=>billsTable(bills.filter(b=>[b.number,b.customer.name,b.customer.phone,...b.items.map(r=>r.name)].join(' ').toLowerCase().includes(q))));
 }
 window.scrollTo(0,0);
}
function dialog(title,body,submit){
 area.innerHTML='<h2 id="dialogtitle">'+title+'</h2>'+body;
 if(submit)$('dialog form').onsubmit=e=>{e.preventDefault();submit(new FormData(e.target))};
 if(!popup.open)popup.showModal();
 popup.scrollTop=0;
}
$('.close').onclick=()=>popup.close();
function customer(id,after){
 const c=people[id]||{name:'',phone:'',wa:'',plan:'None',start:today};
 dialog(id==null?'Add customer':'Edit profile','<form><label>Name<input name="name" required maxlength="55" value="'+h(c.name)+'"></label><div class="row"><label>Mobile<input inputmode="numeric" pattern="[0-9]{10}" maxlength="10" required name="phone" value="'+c.phone+'"></label><label>WhatsApp<input inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="Same as mobile" name="wa" value="'+c.wa+'"></label></div><div class="row"><label>Plan<select name="plan">'+opts(Object.keys(plans),c.plan)+'</select></label><label>Start date<input type="date" required name="start" value="'+c.start+'"></label></div><p class="muted">Plans last 12 months. Enter a sample start date for the demo. No membership payment is taken.</p><p role="alert" id="err"></p>'+primary('Save profile','')+'</form>',fd=>{
  const v=Object.fromEntries(fd);v.name=v.name.trim();v.wa=v.wa||v.phone;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v.start)||v.start>'9998-12-31')return $('#err').textContent='Choose a valid start date.';
  if(!v.name)return $('#err').textContent='Please enter a name.';
  if(people.some((p,i)=>i!==id&&p.phone===v.phone))return $('#err').textContent='That mobile already has a profile.';
  const i=id??people.length;people[i]=v;popup.close();if(after)after(i);else go('Profile',i);
 });
}
function appointment(id){
 dialog('Add appointment','<form><label>Customer<select name="id">'+customerOptions(id)+'</select></label><button type="button" class="link" id="add">New customer</button><label>Service<select name="service" required>'+menuOptions()+'</select></label><div class="row"><label>Date<input type="date" name="day" min="'+today+'" value="'+today+'" required></label><label>Time (IST)<input type="time" min="09:00" max="20:59" name="time" required></label></div><p role="alert" id="err"></p>'+primary('Save appointment','')+'</form>',fd=>{
  const v=Object.fromEntries(fd);v.id=+v.id;v.status='Confirmed';
  if(Date.parse(v.day+'T'+v.time+':00+05:30')<=Date.now())return $('#err').textContent='Choose a future date and time.';
  if(visits.some(a=>a.day===v.day&&a.time===v.time&&a.id===v.id&&a.status!=='Cancelled'))return $('#err').textContent='This customer already has a visit at that time.';
  visits.push(v);popup.close();go('Appointments');
 });
 $('#add').onclick=()=>customer(null,appointment);
}
const moneyRow=(title,n)=>'<p class="line"><span>'+title+'</span><strong>'+currency(n)+'</strong></p>';
function totals(b){
 return moneyRow('Subtotal',b.subtotal)+moneyRow('Membership ('+b.rate+'%)',-b.discount)+moneyRow('Offer ('+b.offer+'%)',-b.special)+moneyRow('Total payable',b.total);
}
function bill(id,visit){
 const appt=visits[visit];
 if(appt)id=appt.id;
 view='New bill';
 all('.tabs button').forEach(b=>b.classList.toggle('chosen',b.dataset.go==='Bills'));
 page.innerHTML=heading('New bill','<button class="link" data-go="Bills">Cancel</button>')+'<form id="billing"><div>'+card('Customer','<select aria-label="Customer" id="client" '+(appt?'disabled':'')+'>'+customerOptions(id)+'</select>'+(appt?'':'<button class="link" type="button" id="create">Add new customer</button>')+'<p id="member"></p>')+card('Services','<div id="lines"></div><button type="button" id="additem" class="link">Add service</button><p class="muted">Listed rates fill automatically. For a range or a quote, enter the agreed rate before saving.</p>')+'</div>'+card('Bill summary','<label>Special offer (%)<input id="offer" type="number" step=".01" min="0" max="100" required value="0"></label><label>Discount method<select id="method"><option value="Sequential">Offer after membership</option><option value="Additive">Both on subtotal</option></select></label><label>Payment method<select id="payment">'+opts(['Cash','UPI','Card'])+'</select></label><div id="totals" aria-live="polite"></div><p class="muted">Demo calculation. No tax added. Discounts are capped at the subtotal.</p>'+primary('Save demo bill',''))+'</form>';
 window.scrollTo(0,0);
 const items=()=>all('.billrow').map(row=>({name:row.querySelector('select').value,price:+row.querySelector('.price').value,qty:+row.querySelector('.qty').value}));
 const preview=()=>makeBill(+$('#client').value,items(),+$('#offer').value,$('#method').value,today,$('#payment').value);
 const refresh=()=>{
  const b=preview();
  $('#member').textContent=member(b.customer)+' · WhatsApp '+b.customer.wa;
  const complete=all('.billrow').every(row=>[...row.querySelectorAll('select,input')].every(input=>input.validity.valid));
  $('#totals').innerHTML=complete?totals(b):'<p class="muted">Choose a service and enter any missing rates to see the total.</p>';
  all('.remove').forEach(btn=>btn.disabled=items().length===1);
 };
 function addItem(s){
  $('#lines').insertAdjacentHTML('beforeend','<div class="billrow"><label>Service<select required>'+menuOptions(s)+'</select></label><label>Qty<input class="qty" type="number" min="1" max="99" step="1" value="1" required></label><label>Rate (₹)<input class="price" type="number" step=".01" min="0" max="999999" placeholder="Rate" required></label><button class="remove" type="button" aria-label="Remove service">×</button><span class="rateHint"></span></div>');
  const row=$('#lines').lastElementChild;
  const select=row.querySelector('select'),price=row.querySelector('.price');
  function setRate(){
   const item=salonMenu.byName.get(select.value);
   price.min=item?.high?item.price:0;
   price.max=item?.high||999999;
   price.value=item&&!item.high&&item.price!=null?item.price:'';
   price.placeholder=item?.high?'Agreed rate':'Rate';
   row.querySelector('.rateHint').textContent=item?[item.rate,item.note].filter(Boolean).join(' · '):'';
   refresh();
  }
  select.onchange=setRate;
  setRate();
 }
 addItem(appt?.service);
 $('#lines').onclick=e=>{if(e.target.matches('.remove')){e.target.closest('.billrow').remove();refresh()}};
 $('#additem').onclick=()=>addItem();
 if($('#create'))$('#create').onclick=()=>customer(null,i=>{
  $('#client').innerHTML=customerOptions(i);refresh();
 });
 $('#billing').oninput=refresh;
 $('#billing').onsubmit=e=>{
  e.preventDefault();
  const b=preview();bills.push(b);
  if(appt){appt.status='Completed';appt.billed=bills.length-1}
  go('Bills');receipt(bills.length-1);
 };
}
function receipt(i){
 const b=bills[i],c=b.customer;
 const msg=['Bella Beauty Salon · Demo bill '+b.number,dateLabel(b.day),c.name,...b.items.map(it=>it.name+' × '+it.qty+' · '+currency(it.qty*it.price)),'Subtotal '+currency(b.subtotal),'Membership savings '+currency(b.discount),'Offer savings '+currency(b.special),'Paid ('+b.payment+') '+currency(b.total)].join('\n');
 dialog('Bella Beauty Salon','<p>Demo bill '+b.number+' · '+dateLabel(b.day)+'</p><h3>'+h(c.name)+'</h3><p>Mobile '+c.phone+' · WhatsApp '+c.wa+'</p><div class="receipt">'+b.items.map(it=>moneyRow(h(it.name)+' × '+it.qty+' @ '+currency(it.price),it.qty*it.price)).join('')+'</div>'+totals(b)+'<p>Paid by '+b.payment+'</p><div class="noprint">'+primary('Print / Save PDF','id="print"')+'<details><summary>Preview WhatsApp copy</summary><p class="msg">'+h(msg)+'</p><p class="muted">Preview only. Nothing was sent.</p></details></div>');
 $('#print').onclick=()=>window.print();
}
$('#demo').onclick=()=>{$('#login').hidden=true;$('#desk').hidden=false;go('Overview')};
$('#leave').onclick=()=>location.reload();
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const a=btn.dataset;
 if(a.go)go(a.go);
 if('profile'in a)go('Profile',+a.profile);
 if('customer'in a)customer(a.customer===''?null:+a.customer);
 if('appointment'in a)appointment();
 if('bill'in a)bill(a.bill===''?0:+a.bill);
 if('receipt'in a)receipt(+a.receipt);
 if('visit'in a)bill(null,+a.visit);
});
document.addEventListener('change',e=>{
 const index=e.target.dataset.status;if(index==null)return;
 visits[index].status=e.target.value;
 const scroll=window.scrollY;go(view,profileId);window.scrollTo(0,scroll);
});
