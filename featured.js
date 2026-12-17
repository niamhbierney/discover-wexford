'use strict';
(()=>{
  const box=document.getElementById('dw-featured');
  const origin=box.dataset.api;
  const photo=document.getElementById('photo');
  if(photo?.tagName==='IMG'){
    function ready(){if(photo.naturalWidth)photo.classList.add('ready')}
    photo.addEventListener('load',ready);ready();
  }
  // Existing published attraction names grouped by documented experience type.
  const themes=new Map([
    ['History & heritage',['Hook Lighthouse','Dunbrody Famine Ship Experience','Enniscorthy Castle','Ferns Castle']],
    ['Outdoors',['Curracloe Beach','The Surf Shack','Wells House & Gardens']],
    ['Farms & wildlife',['Kia Ora Mini Farm','Blackwater Open Farm','Seal Rescue Ireland']],
    ['Arts & food',['National Opera House','Dunbrody Cookery School']]
  ]);
  let choice='All';
  const theme=name=>[...themes].find(([,names])=>names.includes(name))?.[0];
  const text=(parent,tag,value)=>{
    const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;
  };
  function reset(message){
    box.replaceChildren();text(box,'h2','Featured this week');text(box,'p',message);
  }
  let timeout,seq=0;
  async function load(){
    const n=++seq;clearTimeout(timeout);
    reset('Checking current opening dates…');
    try{
      const api=new URL(origin);
      if(api.protocol!=='https:'||api.origin!==origin)throw Error();
      const response=await fetch(origin+'/featured',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error();
      const rows=await response.json();
      if(n!==seq)return;
      if(!Array.isArray(rows)||rows.length>5)throw Error();
      const until=Math.min(...rows.map(x=>Date.parse(x.expires)));
      if(!rows.length||!(until>Date.now()))return reset('There are no current published features. Explore the county below while selections await publication.');
      reset('Only listed dates are confirmed. Times are local to Ireland. Check booking, access and restrictions with the operator before travelling.');
      const categories=[...new Set(rows.map(r=>theme(r.name)).filter(Boolean))];
      if(!categories.includes(choice))choice='All';
      const cards=[],controls=[];
      const apply=()=>{
        cards.forEach(([card,key])=>card.hidden=choice!=='All'&&choice!==key);
        controls.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===choice)));
      };
      if(categories.length>1){
        const filters=text(box,'div','');filters.className='filters';
        filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter featured experiences by interest');
        for(const value of ['All',...categories]){
          const b=text(filters,'button',value);controls.push(b);
          b.onclick=()=>{choice=value;apply()};
        }
      }else choice='All';
      const grid=text(box,'div','');grid.className='grid';
      for(const row of rows){
        const card=text(grid,'article','');cards.push([card,theme(row.name)]);text(card,'h3',row.name);text(card,'p',row.caption);
        text(card,'strong','Confirmed opening hours');const dates=text(card,'ul','');
        for(const [date,hours] of Object.entries(row.opening).sort()){
          const label=new Date(date+'T12:00:00Z').toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'});
          text(dates,'li',label+' · '+hours);
        }
      }
      apply();
      timeout=setTimeout(()=>reset('This feature period has ended.'),Math.max(0,until-Date.now()));
    }catch{if(n===seq)reset('Featured experiences are unavailable at the moment.')}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
  window.addEventListener('pageshow',e=>{if(e.persisted)load()});
  setInterval(()=>{if(!document.hidden)load()},120000);
  load();
})();


