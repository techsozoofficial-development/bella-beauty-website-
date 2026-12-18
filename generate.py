from pathlib import Path
base=Path("dist")
pages={"home":"Home","services":"Services","about":"About","gallery":"Gallery","contact":"Contact"}
template=Path("home.template").read_text().replace('<head>', '<head>\n<base href="/">').replace('href="#home"','href="/"').replace('href="#services"','href="/services/"')
template=template.replace('</head>','<link rel="stylesheet" href="salon.css">\n</head>').replace('id="home"','data-page="PAGE"').replace('</header>','<span class="progress"></span></header>')
template=template[:template.index('<nav')]+'NAV'+template[template.index('</nav>'):]
template=template[:template.index('<footer')]+'''<footer id="contact">
<div class="wrap foot"><div><h2>Bella Beauty Salon</h2><p>Ranga Nagar, Srirangam, Trichy</p></div>
<div><a href="tel:+918056317112">+91 80563 17112</a><a href="https://www.instagram.com/sudha_bella_beauty/" target="_blank" rel="noopener">@sudha_bella_beauty</a></div><button class="btn" data-book>Book Appointment</button></div>
<div class="wrap bottom"><a href="/">Home</a><a href="/services/">Services</a><a href="/about/">About</a><a href="/gallery/">Gallery</a><a href="/contact/">Contact</a><a href="/#memberships">Memberships</a></div>
</footer>
<dialog id="modal" aria-labelledby="modalTitle">
<button type="button" class="close" aria-label="Close dialog">×</button><div id="inside"></div>
</dialog>
<script src="menu.js"></script>
<script src="app.js"></script>
</body></html>'''
orn='<div class="orn"><svg><use href="#lotus"/></svg></div>'
home=template.split('<main>')[1].split('</main>')[0]
home=home.replace('<div class="cards" id="cards"></div>','''<div class="cards" id="cards"></div><a class="btn ghost more" href="/services/">View all services</a>''')
home=home.replace('<section id="memberships"', '''<section class="spotlight">
<div class="frame"><img src="studio.webp" loading="lazy" alt="An artist applying blush for a special occasion"></div>
<div class="copy"><span class="kicker">Bridal beauty</span><h2>From the first brush<br>to the <em>final pleat.</em></h2>
<p>Bring your saree colours, jewellery and a favourite reference photo. We’ll help you pair your makeup with a hairstyle and drape for the ceremony.</p>
<button data-book="Bridal Makeup" class="btn">Plan your bridal look</button></div></section>
<section id="memberships"''')
for tier in ['Silver','Gold','Platinum']:
 home=home.replace('<article><i></i><h3>'+tier,'<article><i></i><h3>'+tier).replace('per year</p></article>',f'per year</p><button class="textlink" data-book="{tier} membership">Enquire about {tier}</button></article>',1)
home=home.replace('<button class="btn ghost" data-book="Membership enquiry">Ask about membership</button>','<p class="terms">Membership discounts can be combined with special offers. Ask us about current offers when booking.</p>')
home+='''<section class="section wrap look">'''+orn+'''<h2>Style <em>inspiration</em></h2><div id="highlights" class="photos"></div><a href="/gallery/" class="btn ghost more">Explore the gallery</a></section>'''
def intro(title,sub):
 return '<section class="intro">'+orn+'<h1>'+title+'</h1><p>'+sub+'</p></section>'
content={'home':home,
'services':intro('Salon <em>services</em>', 'Choose one or more services to see an estimate before booking.')+'''<section class="wrap section catalogue"><div class="menutools"><input type="search" id="findService" aria-label="Search services" placeholder="Search services, e.g. eyebrows"><select id="filters" aria-label="Filter by category"></select></div><div id="matches" role="status"></div><div hidden id="noResults">No matching services. <button class="textlink" id="clearSearch">Show all services</button></div><div id="catalogue"></div><div id="basket" hidden><span id="count" aria-live="polite"></span><button id="reset">Clear</button><button class="btn" id="continue">Book selected</button></div></section>''',
'gallery':intro('The <em>gallery</em>', 'Sample looks for inspiration. Open a photo to explore the details or save it to your favourites.')+'''<section class="wrap section gallery"><div id="filters" class="filters"></div><div id="photos" class="photos"></div><p id="empty" hidden>Select the heart on a photo to save it here on this device.</p></section>''',
'about':'''<section class="wrap bio"><div class="frame"><img src="studio.webp" alt="Blush application during a makeup session"></div><div class="copy"><span class="kicker">About Bella Beauty</span><h1>Beauty in <em>Srirangam.</em></h1>
<p>At Bella Beauty Salon in Ranga Nagar, we work with you on the details that make a look your own. That might mean keeping your natural waves, choosing a lip colour to match your saree or finding a comfortable way to wear jasmine in your hair.</p>
<p>Visit for a haircut, a facial or nail care, or plan your bridal makeup, hairstyle, mehendi and saree draping together.</p><a class="btn" href="/services/">Browse services</a></div></section>
<section class="qa section">'''+orn+'''<h2>Before <em>your visit</em></h2><div class="questions">
<details><summary>How do I confirm a booking?</summary><p>Choose your services, preferred date and time. Review your enquiry and send it through WhatsApp. The salon will reply to confirm availability.</p></details>
<details><summary>What should I share for bridal makeup?</summary><p>Include your ceremony time, venue and when you need to be ready. Share your outfit colours and reference photos in the WhatsApp chat.</p></details>
<details><summary>Do memberships cover bridal services?</summary><p>Yes. Silver, Gold and Platinum plans cover every service for 12 months, including bridal makeup. <a class="textlink" href="/#memberships">Compare plans</a></p></details>
<details><summary>How do I check prices?</summary><p>See the <a href="/services/" class="textlink">service menu</a> for listed prices. For a custom quote, include your requirements in the booking notes. You can also call <a href="tel:+918056317112">+91 80563 17112</a>.</p></details></div></section>''',
'contact':intro('Visit <em>Bella Beauty</em>', 'Call us to discuss a service, or send a preferred date and time on WhatsApp.')+'''<section class="wrap contactgrid">
<div class="details"><h2>Find <em>the salon</em></h2>
<dl><dt>Address</dt><dd>VM4Q+8VR, Ranga Nagar, Srirangam,<br>Tiruchirappalli, Tamil Nadu 620006</dd>
<dt>Salon hours</dt><dd>Monday – Sunday &nbsp; · &nbsp; 9 AM – 9 PM</dd>
<dt>Phone &amp; WhatsApp</dt><dd><a href="tel:+918056317112">+91 80563 17112</a></dd>
<dt>Instagram</dt><dd><a href="https://www.instagram.com/sudha_bella_beauty/" target="_blank" rel="noopener">@sudha_bella_beauty</a></dd></dl>
<a class="btn ghost" href="https://www.google.com/maps/search/?api=1&amp;query=VM4Q%2B8VR%2C+Ranga+Nagar%2C+Tiruchirappalli%2C+Tamil+Nadu" target="_blank" rel="noopener">Open Google Maps</a></div>
<div class="contactbook"><img src="hair.webp" alt="Flower details in a half-up hairstyle"><div><h3>Plan your visit</h3><p>Tell us which services you’d like. The salon team will confirm your slot by WhatsApp.</p><button class="btn" data-book>Book Appointment</button></div></div></section>'''}
for k,name in pages.items():
 d=base if k=='home' else base/k
 d.mkdir(exist_ok=True)
 nav='<nav id="nav" aria-label="Main">'
 for key,label in pages.items():
  url='/' if key=='home' else '/'+key+'/'
  active=' class="current" aria-current="page"' if k==key else ''
  nav+=f'<a href="{url}"{active}>{label}</a>'
  if key=='services':nav+='<a href="/#memberships">Memberships</a>'
 html=template.replace('NAV',nav).replace('PAGE',k).replace(template.split('<main>')[1].split('</main>')[0],content[k]).replace('<title>Bella','<title>'+name+' · Bella')
 html=html.replace('<base href="/">','').replace('src="','src="/').replace('href="style.css','href="/style.css').replace('href="salon.css','href="/salon.css')
 (d/'index.html').write_text(html)
