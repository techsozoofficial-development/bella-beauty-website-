const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const modal=$('#modal'), inside=$('#inside'), nav=$('#nav'), menu=$('#menu');
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plans=['Silver membership','Gold membership','Platinum membership'];
const featured=[
 ['Bridal Makeup','bride','Plan your ceremony look with makeup, a hairstyle and saree draping. Share outfit colours and the time you need to be ready.'],
 ['Hair Styling','hair','From a new cut to soft waves or a flowered updo, choose a style for the occasion. Bring a reference photo to discuss the finish.'],
 ['Skin Care','skin','Choose from facials, clean-ups and threading. Tell the salon about any sensitivities before deciding on a treatment.'],
 ['Nail Care','nails','Pair a manicure or pedicure with your favourite polish or nail art. Share a design to check availability.']
];
const photos=[
 ['party','Rose-toned evening look','Makeup','Party Makeup'],
 ['hair','Soft waves with flowers','Hair','Hair Styling'],
 ['mehendi','Mehendi and jasmine','Bridal','Mehendi'],
 ['skin','A facial treatment','Skin','Normal Facial'],
 ['bride','Lilac silk and temple gold','Bridal','Bridal Makeup'],
 ['nails','Blush nails with gold tips','Nails','Nail Art'],
 ['drape','Silk saree pleats','Bridal','Saree Draping'],
 ['studio','Soft bridal blush','Makeup','HD Makeup']
];
const photo=(file,alt)=>'<img loading="lazy" src="/'+file+'.webp" alt="'+alt+'">';
function menuState(open){
 menu.setAttribute('aria-expanded',open);
 nav.classList.toggle('open',open);
}
menu.onclick=()=>menuState(!nav.classList.contains('open'));
function display(html,kind=''){
 modal.className=kind;
 inside.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('.close').focus({preventScroll:true});
}
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('.close').onclick=()=>modal.close();
function serviceDetail(i){
 const [title,file,desc]=featured[i];
 display('<img class="large" src="/'+file+'.webp" alt=""><div class="panel"><h2 id="modalTitle">'+title+'</h2><p>'+desc+'</p><button class="btn" data-book="'+['Bridal Makeup','Hair Styling','Normal Facial','Normal Manicure'][i]+'">Choose services</button></div>');
}
if($('#cards'))$('#cards').innerHTML=featured.map(([name,file],i)=>'<button class="card" data-service="'+i+'"><span class="photo">'+photo(file,'')+'</span><span class="name">'+name+'</span></button>').join('');
let active='All';
const chosen=new Set();
function filters(list){
 $('#filters').innerHTML=['All',...list].map(name=>'<button data-filter="'+name+'" aria-pressed="'+(active===name)+'">'+name+'</button>').join('');
}
function catalogue(){
 const q=salonMenu.normalize($('#findService').value);
 const filter=$('#filters').value;
 let count=0;
 $('#catalogue').innerHTML=salonMenu.groups.map(({title,image,items})=>{
  if(filter&&filter!==title)return '';
  const rows=items.filter(item=>item.keywords.includes(q));
  if(!rows.length)return '';
  count+=rows.length;
  const symbol=image?photo(image,''):'<svg aria-hidden="true"><use href="#lotus"/></svg>';
  return '<section class="category"><div class="grouphead"><span class="medallion">'+symbol+'</span><h2>'+escapeHTML(title)+'</h2></div><div class="pricegrid">'+rows.map(({label,name,rate,note})=>
   '<button class="serviceRow" data-choice="'+escapeHTML(name)+'" aria-pressed="'+chosen.has(name)+'"><span>'+escapeHTML(label)+(note?'<small>'+note+'</small>':'')+'</span><span class="cost">'+rate+'</span><span class="plus" aria-hidden="true"></span></button>').join('')+'</div></section>';
 }).join('');
 $('#matches').textContent=count?count+' service'+(count===1?'':'s')+' · Select to add to your visit':'';
 $('#noResults').hidden=!!count;
 updateBasket();
}
function updateBasket(){
 if(!$('#basket'))return;
 $('#basket').hidden=!chosen.size;
 $('#count').innerHTML=chosen.size+' selected<strong>'+salonMenu.estimate(chosen)+'</strong>';
 all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',chosen.has(b.dataset.choice)));
}
if($('#catalogue')){
 const filter=$('#filters'), search=$('#findService');
 filter.innerHTML='<option value="">All categories</option>'+salonMenu.groups.map(g=>'<option>'+escapeHTML(g.title)+'</option>').join('');
 function redraw(){catalogue();reveal()}
 search.oninput=redraw;
 filter.onchange=redraw;
 $('#clearSearch').onclick=()=>{filter.value=search.value='';redraw();search.focus()};
 catalogue();
 $('#reset').onclick=()=>{chosen.clear();updateBasket()};
 $('#continue').onclick=()=>book([...chosen]);
}
let favorites=new Set();
try{favorites=new Set(JSON.parse(localStorage.bellaFavorites||'[]'))}catch{}
let shown=[];
function gallery(){
 if($('#photos'))filters(['Bridal','Makeup','Hair','Skin','Nails','Favourites']);
 shown=photos.map((p,i)=>i).filter(i=>active==='All'||photos[i][2]===active||(active==='Favourites'&&favorites.has(i)));
 if($('#highlights'))shown=shown.slice(0,3);
 const target=$('#photos')||$('#highlights');
 target.innerHTML=shown.map(i=>{
 const [file,title]=photos[i];
 return '<div class="piece"><button class="open" data-photo="'+i+'">'+photo(file,'')+'<span>'+title+'</span></button><button class="heart" aria-label="Favourite '+title+'" aria-pressed="'+favorites.has(i)+'" data-save="'+i+'"><svg class="icon" viewBox="0 0 24 24"><path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z"/></svg></button></div>';
 }).join('');
 if($('#empty'))$('#empty').hidden=!!shown.length;
}
if($('#photos')||$('#highlights'))gallery();
let current;
function lightbox(i){
 current=shown.indexOf(i);
 const [file,title,cat,service]=photos[i];
 display('<img class="large" alt="'+title+'" src="/'+file+'.webp"><div class="panel"><h2 id="modalTitle">'+title+'</h2><p>Style inspiration · '+cat+'</p><button class="btn" data-book="'+service+'">Enquire about '+service+'</button>'+(shown.length>1?'<div class="prevnext"><button data-shift="-1">Previous</button><span>'+(current+1)+' / '+shown.length+'</span><button data-shift="1">Next</button></div>':'')+'</div>','lightbox');
}
function shift(n){lightbox(shown[(current+n+shown.length)%shown.length])}
let startX;
modal.addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true});
modal.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-startX;if(modal.className==='lightbox'&&Math.abs(delta)>65)shift(delta<0?1:-1)},{passive:true});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menuState(false);
 if(modal.open&&modal.className==='lightbox'&&['ArrowRight','ArrowLeft'].includes(e.key))shift(e.key==='ArrowRight'?1:-1);
});
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())}
function book(selected=[],values={}){
 const check=({name,label,rate,note})=>'<label class="pickRow"><input name="item" type="checkbox" value="'+escapeHTML(name)+'" '+(selected.includes(name)?'checked':'')+'><span>'+escapeHTML(label)+(note?'<small>'+note+'</small>':'')+'</span><span class="cost">'+rate+'</span></label>';
 const pickGroups=[...salonMenu.groups,{title:'Membership enquiries',items:plans.map(name=>({name,label:name,rate:''}))}];
 const list=pickGroups.map(({title,items})=>'<details class="pickGroup" '+(items.some(i=>selected.includes(i.name))?'open':'')+'><summary>'+escapeHTML(title)+'</summary>'+items.map(check).join('')+'</details>').join('');
 const selector='<details class="pick" '+(selected.length?'':'open')+'><summary id="picked">Choose services</summary><input aria-label="Search the booking menu" type="search" id="quickFind" placeholder="Find a service"><div class="pickScroll">'+list+'<p id="noItems" hidden>No matching services</p></div><button type="button" class="textlink" id="finishSelection">Done choosing</button></details><p id="estimate" aria-live="polite"></p>';
 display('<form class="panel" id="enquiry"><h2 id="modalTitle">Plan your visit</h2><p>Choose your services. We’ll confirm availability on WhatsApp.</p>'+selector+'<div class="pair"><label>Name<input autocomplete="name" name="guest" maxlength="60" required placeholder="Your name"></label><label>Mobile (+91)<input type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number" name="phone" required placeholder="10 digits"></label><label>Preferred date<input type="date" name="day" min="'+today()+'" required></label><label>Time (IST, 9 AM – 9 PM)<input name="time" type="time" min="09:00" max="20:59" required></label></div><label>Special request (optional)<textarea maxlength="400" name="note" rows="2" placeholder="Occasion, style or pricing questions"></textarea></label><p id="error" role="alert"></p><button class="btn">Preview enquiry</button></form>','booking');
 const f=$('#enquiry');
 $('#finishSelection').onclick=()=>{$('.pick').open=false;$('#picked').focus()};
 $('#quickFind').oninput=e=>{
  const q=salonMenu.normalize(e.target.value);
  let count=0;
  all('.pickGroup').forEach(group=>{
   let found=0;
   group.querySelectorAll('.pickRow').forEach(row=>{
    const name=row.querySelector('input').value;
    row.hidden=!(salonMenu.byName.get(name)?.keywords??salonMenu.normalize(name)).includes(q);
    if(!row.hidden)found++;
   });
   group.hidden=!found;
   group.open=!!q&&!!found||!q&&!!group.querySelector(':checked');
   count+=found;
  });
  $('#noItems').hidden=!!count;
 };
 $('#quickFind').onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
 for(const key of ['guest','phone','day','time','note'])f.elements[key].value=values[key]||'';
 const refresh=()=>{
  const items=new FormData(f).getAll('item');
  $('#picked').textContent=items.length?items.join(', '):'Choose services';
  const total=salonMenu.estimate(items);
  $('#estimate').textContent=total?'Service estimate · '+total:'';
  if($('#catalogue')){
   chosen.clear();
   items.filter(s=>salonMenu.byName.has(s)).forEach(s=>chosen.add(s));
   updateBasket();
  }
  $('#error').textContent='';
  const must=items.some(s=>!plans.includes(s))||!items.length;
  for(const key of ['day','time']){f.elements[key].required=must;f.elements[key].parentNode.hidden=!must;f.elements[key].disabled=!must}
 };
 f.onchange=refresh;refresh();
 f.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(f), items=data.getAll('item'), v=Object.fromEntries(data);
  const err=message=>$('#error').textContent=message;
  if(!items.length){$('.pick').open=true;return err('Choose at least one service or membership.')}
  if(!v.guest.trim())return err('Enter your name.');
  const schedule=f.elements.day.required;
  if(schedule&&(v.time<'09:00'||v.time>='21:00'))return err('Choose a preferred time between 9 AM and 9 PM IST.');
  if(schedule&&Date.parse(v.day+'T'+v.time+':00+05:30')<=Date.now())return err('Choose a future date and time between 9 AM and 9 PM IST.');
  const msg=['Hello Bella Beauty Salon,','I’m '+v.guest.trim()+' (+91 '+v.phone+').','I’m interested in:',...items.map(s=>'• '+s+(salonMenu.byName.has(s)?' — '+salonMenu.byName.get(s).rate:'')),schedule?'Service estimate: '+salonMenu.estimate(items):'',schedule?'Preferred visit: '+new Date(v.day+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})+' at '+v.time+' IST.':'',v.note.trim(),schedule?'Please confirm availability and pricing.':'Please share the membership details.'].filter(Boolean).join('\n');
  display('<div class="panel"><h2 id="modalTitle">Your enquiry</h2><p class="message">'+escapeHTML(msg)+'</p><p>Send this draft in WhatsApp. Your slot is confirmed only after the salon replies.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/918056317112?text='+encodeURIComponent(msg)+'">Open WhatsApp</a><button class="btn ghost" id="edit">Edit enquiry</button></div>');
  $('#edit').onclick=()=>book(items,v);
 };
}
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))menuState(false);
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if('service'in d)serviceDetail(+d.service);
 if('book'in d)book(d.book?[d.book]:[...chosen]);
 if('photo'in d)lightbox(+d.photo);
 if('shift'in d)shift(+d.shift);
 if('save'in d){
  const i=+d.save;
  favorites.has(i)?favorites.delete(i):favorites.add(i);
  try{localStorage.bellaFavorites=JSON.stringify([...favorites])}catch{}
  if(active==='Favourites')gallery();else b.setAttribute('aria-pressed',favorites.has(i));
 }
 if('filter'in d){
  active=d.filter;
  gallery();
  $('[data-filter="'+active+'"]').focus({preventScroll:true});
  reveal();
 }
 if('choice'in d){chosen.has(d.choice)?chosen.delete(d.choice):chosen.add(d.choice);updateBasket()}
});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{
 entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}});
},{rootMargin:'60px 0px 32px 0px'}):null;
function reveal(){
 if(!observer||motion.matches)return;
 all('.orn, .section h2, .card, .piece, .tiers article, .spotlight .copy, .category, .questions details, .contactbook, .details, .bio .copy').forEach(el=>{
  if(el.classList.contains('reveal'))return;
  el.classList.add('reveal');
  el.style.setProperty('--delay',([...el.parentNode.children].indexOf(el)%4)*65+'ms');
  observer.observe(el);
 });
}
reveal();
const progress=$('.progress'),hero=$('.portrait img'),feature=$('.spotlight .frame'),members=$('#memberships');
let scheduled=false;
function animate(){
 scheduled=false;
 const y=window.scrollY;
 progress.style.transform='scaleX('+Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
 $('header').classList.toggle('scrolled',y>12);
 if(members){
  const r=members.getBoundingClientRect(), on=r.top<innerHeight*.4&&r.bottom>innerHeight*.4;
  all('nav a').forEach(a=>a.classList.toggle('current',a.hash==='#memberships'?on:!on&&a.pathname==='/'));
 }
 if(motion.matches)return;
 if(hero&&y<1200)hero.style.translate='0 '+Math.min(y*.115,78)+'px';
 if(feature){const r=feature.getBoundingClientRect();feature.style.setProperty('--offset',Math.max(-9,Math.min(9,(innerHeight/2-r.top-r.height/2)*.017))+'%')}
}
function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(animate)}}
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);animate();
