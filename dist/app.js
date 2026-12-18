const $ = s => document.querySelector(s);
const services = [
 ['Bridal Makeup','bride','Plan your wedding look with HD makeup, hair styling and saree draping. Share your ceremony time and outfit colours with the salon.'],
 ['Hair Styling','hair','Choose a fresh haircut, a hair treatment or an occasion style. Bring a reference photo to discuss the finish you want.'],
 ['Skin Care','skin','Explore facials, cleanups and threading. Let the salon know about any sensitivities before choosing a facial.'],
 ['Nail Care','nails','Pair a manicure or pedicure with your favourite polish or nail art. Share a design to check availability.']
];
const modal=$('#modal'), inside=$('#inside'), menu=$('#menu'), nav=$('nav');
function toggleMenu(show){
 nav.classList.toggle('open',show);
 menu.setAttribute('aria-expanded',show);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
function highlight(){
 const links=[...nav.querySelectorAll('a')];
 const active=window.scrollY+innerHeight>=document.documentElement.scrollHeight-5?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<135).at(-1);
 links.forEach(a=>a.classList.toggle('current',a===active));
}
window.addEventListener('scroll',highlight,{passive:true});
$('#cards').innerHTML=services.map(([title,file],i)=>'<button class="card" data-service="'+i+'"><span class="photo"><img src="'+file+'.webp" alt=""></span><span class="name">'+title+'</span></button>').join('');
function display(html){
 inside.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function detail(i, gallery=false){
 const [title,file,copy]=services[i];
 const controls=gallery?'<div class="switch">'+services.map(([name],n)=>'<button aria-label="'+name+'" class="'+(n===i?'selected':'')+'" data-slide="'+n+'"></button>').join('')+'</div>':'';
 display('<img class="large" alt="'+title+'" src="'+file+'.webp"><div class="panel">'+controls+'<h2 id="modalTitle">'+title+'</h2><p>'+(gallery?'Style inspiration · Sample image':copy)+'</p><button class="btn" data-book="'+title+'">Enquire about '+title+'</button></div>');
}
function book(service){
 const options=[...services.map(s=>s[0]),'Membership enquiry','Other services'];
 display('<form class="panel" id="enquiry"><h2 id="modalTitle">Plan your visit</h2><p>Choose a service and prepare an enquiry for Bella Beauty Salon.</p><label for="service">Service</label><select id="service">'+options.map(s=>'<option>'+s+'</option>').join('')+'</select><label for="date">Preferred date (optional)</label><input id="date" type="date"><button class="btn">Preview enquiry</button></form>');
 if(service)$('#service').value=service;
 const now=new Date();
 $('#date').min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 $('#enquiry').onsubmit=e=>{
  e.preventDefault();
  const s=$('#service').value, d=$('#date').value;
  const when=d?' on '+new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}):'';
  const message='Hi Bella Beauty Salon! '+(s==='Membership enquiry'?'I would like to know more about your membership plans.': 'I would like to enquire about '+s.toLowerCase()+'.')+' Could you please confirm availability'+when+'?';
  display('<div class="panel"><h2 id="modalTitle">Your enquiry</h2><p>'+message+'</p><br><p>No message has been sent. Your appointment is confirmed only when the salon replies.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/918056317112?text='+encodeURIComponent(message)+'">Open WhatsApp</a><button class="btn ghost" id="edit">Edit enquiry</button></div>');
  $('#edit').onclick=()=>{book(s);$('#date').value=d};
 };
}
$('#gallery').onclick=()=>detail(0,true);
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const {service,slide,book:chosen}=button.dataset;
 if(service!==undefined)detail(+service);
 if(slide!==undefined){detail(+slide,true);$('.selected').focus()}
 if(chosen!==undefined)book(chosen);
});
