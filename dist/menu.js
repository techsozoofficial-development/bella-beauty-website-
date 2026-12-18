// Shared by the service menu, booking dialog and salon desk.
// Each entry is [service, listed price, optional upper price, optional note].
// Null rates require a salon quote. A range never implies a fixed rate.
const salonMenu = (() => {
 const categories = [
  ['Makeup', 'bride', [
   ['Mild Makeup',2500],['Kvylon Makeup',6500],['M.A.C Makeup',9500],
   ['HD Makeup',17000],['Airbrush Makeup',22000],
   ['Bridal Makeup',null],['Engagement Makeup',null],['Party Makeup',null]
  ]],
  ['Hair', 'hair', [
   ['Hair Styling',1200,null,'Hairdo'],['Hair Extension',600,null,'Add-on to hair styling'],
   ['Haircut',null],['Hair Treatment',null]
  ]],
  ['Facials', 'skin', [
   ['Normal Facial',850],['Gold Facial',1000],['Wine Facial',1200,null,'Add-on mask price on enquiry'],
   ['Insta Glow Facial',1500],['Insta Brightening Facial',1800],['Radicut Facial',2200],
   ['Skin Lighting Facial',2500],['Hydra Facial',3500],['Spa Hydra Facial',5000],['Clean-up',null]
  ]],
  ['Threading', '', [
   ['Eyebrows',60],['Upper Lip',50],['Forehead',50],['Chin',50],['Full Face',250]
  ]],
  ['Waxing','',[
   ['Eyebrows',80],['Upper Lip',80],['Forehead',80],['Chin',80],['Chin Extra',50],
   ['Full Face',350],['Full Arms',450],['Full Legs',950],['Half Legs',475],
   ['Bikini Wax',1800],['Full Body Wax',2500]
  ]],
  ['Bleach','',[
   ['Face & Neck',300],['Back Neck',350],['D-Tan Face & Neck',300],['Full Hands',450],
   ['Half Hands',225],['Full Legs',800],['Half Legs',400],['Feet',300],['Underarms',250],['Full Body Bleach',2500]
  ]],
  ['Pedicure','',[
   ['Normal Pedicure',650],['Paraffin Pedicure',750],['Hydra Pedicure',1200,1500],['Spa Pedicure',1800]
  ]],
  ['Manicure','nails',[
   ['Normal Manicure',550],['Paraffin Manicure',650],['Hydra Manicure',1200,1500],['Spa Manicure',1750]
  ]],
  ['Saree','drape',[['Saree Pre-pleating',450],['Saree Draping',700]]],
  ['Nail Art & Mehendi','mehendi',[['Nail Art',null],['Mehendi',null]]]
 ];
 const money=n=>'₹'+n.toLocaleString('en-IN');
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 const groups=categories.map(([title,image,rows])=>({
  title,image,items:rows.map(([label,price,high=null,note=''])=>{
   const name=['Threading','Waxing','Bleach'].includes(title)?title+' · '+label:label;
   const rate=price==null?'Enquire for price':money(price)+(high?'–'+money(high):'');
   const keywords=normalize([title,label,note, name==='Kvylon Makeup'?'Kryolan':''].join(' '));
   return {name,label,price,high,note,rate,keywords};
  })
 }));
 const entries=groups.flatMap(g=>g.items);
 const byName=new Map(entries.map(i=>[i.name,i]));
 function estimate(names){
  let low=0,high=0,quotes=0;
  for(const name of names){
   const item=byName.get(name);
   if(!item)continue;
   if(item.price==null){quotes++;continue}
   low+=item.price;high+=item.high??item.price;
  }
  if(!low)return quotes?'Price on enquiry':'';
  return money(low)+(high>low?'–'+money(high):'')+(quotes?' + quote':'');
 }
 return {groups,entries,byName,estimate,normalize};
})();
