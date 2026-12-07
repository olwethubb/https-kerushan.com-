(function(){
  var pages=['home','show','articles','resources','about','coffee','book','thanks','ai-briefing-for-boards','privacy-policy','data-privacy-centre','notfound'];
  var mnav=document.getElementById('mnav'), burger=document.querySelector('.burger');
  function closeMenu(){mnav.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');document.body.classList.remove('menu-open')}
  function show(){
    var route=window.kgRoute(),h=route.split('/')[0];
    if(pages.indexOf(h)<0){h='home';}
    document.querySelectorAll('.page').forEach(function(p){p.classList.toggle('on',p.dataset.page===h)});
    document.querySelectorAll('.nav a, .mnav a').forEach(function(a){var on=window.kgRouteOf(a.href)===(h==='thanks'?'coffee':h);a.classList.toggle('on',on);if(on){a.setAttribute('aria-current','page')}else{a.removeAttribute('aria-current')}});
    closeMenu();
    var to=location.hash&&document.getElementById(location.hash.slice(1));
    if(to){ setTimeout(function(){to.scrollIntoView()},50); }
    else { window.scrollTo(0,0); }
    document.body.classList.toggle('at-home',h==='home');
    if(window.KG_META)document.title=window.KG_META.info(route).title;
    if(h==='thanks'&&window.kgThanks)window.kgThanks();
  }
  window.addEventListener('kg:route',show); show();
  function onScroll(){document.body.classList.toggle('scrolled',window.scrollY>40)}
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  burger.addEventListener('click',function(){var o=mnav.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu');document.body.classList.toggle('menu-open',o)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mnav.classList.contains('open')){closeMenu();burger.focus()}});
  // skip link: <base href> would turn "#main" into the home page, so move focus here instead
  var skip=document.querySelector('.skip');
  if(skip)skip.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var m=document.querySelector('.page.on')||document.getElementById('main');if(!m.hasAttribute('tabindex'))m.setAttribute('tabindex','-1');m.focus();m.scrollIntoView()});

  function setInert(sl,on){sl.setAttribute('aria-hidden',String(!on));sl.querySelectorAll('a,button').forEach(function(el){if(on){el.removeAttribute('tabindex')}else{el.setAttribute('tabindex','-1')}})}

  // home book carousel (manual only)
  var hb=document.getElementById('hb'); if(hb&&hb.querySelector('.dots')){
    var hsl=hb.querySelectorAll('.hb-slide'), hdots=hb.querySelector('.dots'), hi=0;
    hsl.forEach(function(sl,k){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show book '+(k+1));b.onclick=function(){hgo(k)};hdots.appendChild(b)});
    function hgo(k){
      hi=Math.max(0,Math.min(hsl.length-1,k));
      hsl.forEach(function(sl,n){var on=n===hi;sl.classList.toggle('on',on);setInert(sl,on)});
      hdots.querySelectorAll('button').forEach(function(b,n){b.classList.toggle('on',n===hi);if(n===hi){b.setAttribute('aria-current','true')}else{b.removeAttribute('aria-current')}});
      
    }
    hb.querySelectorAll('.ring').forEach(function(a){a.onclick=function(){hgo(hi+Number(a.dataset.dir))}});
    hgo(0);
  }
  // book carousel (book page)
  var bk=document.getElementById('bk'); if(bk&&bk.querySelector('.dots')){
    var bsl=bk.querySelectorAll('.bk-slide'), bdots=bk.querySelector('.dots'), bi=0;
    bsl.forEach(function(_,k){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show book '+(k+1));b.onclick=function(){bgo(k)};bdots.appendChild(b)});
    function bgo(k){bi=(k+bsl.length)%bsl.length;bsl.forEach(function(sl,n){var on=n===bi;sl.classList.toggle('on',on);setInert(sl,on)});bdots.querySelectorAll('button').forEach(function(b,n){b.classList.toggle('on',n===bi);if(n===bi){b.setAttribute('aria-current','true')}else{b.removeAttribute('aria-current')}})}
    bk.querySelectorAll('.ring').forEach(function(a){a.onclick=function(){bgo(bi+Number(a.dataset.dir))}});
    bgo(0);
  }
  // testimonials slider (starts on the quote shown in the concept)
  var t=document.getElementById('tst'); if(t){
    var figs=t.querySelectorAll('figure'), dots=t.querySelector('.dots'), i=0;
    figs.forEach(function(f,k){
      var n=f.querySelector('blockquote').textContent.length;
      if(n>380){f.classList.add('long')}else if(n>250){f.classList.add('mid')}
      var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Testimonial '+(k+1)+' of '+figs.length);b.onclick=function(){go(k)};dots.appendChild(b)});
    var qw=t.querySelector('.qwrap');function go(k){var h0=qw.offsetHeight;i=(k+figs.length)%figs.length;figs.forEach(function(f,n){f.classList.toggle('on',n===i);f.setAttribute('aria-hidden',String(n!==i))});dots.querySelectorAll('button').forEach(function(b,n){b.classList.toggle('on',n===i);if(n===i){b.setAttribute('aria-current','true')}else{b.removeAttribute('aria-current')}});
      // smoothly resize to the new quote
      qw.style.height='auto';var h1=qw.offsetHeight;
      if(h0&&h0!==h1){qw.style.height=h0+'px';void qw.offsetHeight;qw.style.height=h1+'px';clearTimeout(qw._t);qw._t=setTimeout(function(){qw.style.height='auto'},450)}else{qw.style.height='auto'}
    }
    t.querySelectorAll('.ring').forEach(function(a){a.onclick=function(){go(i+Number(a.dataset.dir))}});
    go(3);
  }
})();

/* Coffee & Goals sign-up: In person / Zoom switch, date calendar, validation.
   SESSION_DATES: list the confirmed session days ('YYYY-MM-DD') to allow only those.
   While it is empty, any weekday from tomorrow on can be picked.
   AC: ActiveCampaign form 843 ("Coffee & Goals sign-up"); sends the same fields its own embed sends. */
(function(){
  var f=document.getElementById('cg-form'); if(!f) return;
  var SESSION_DATES=[];
  var AC={url:'https://mail.blacfox.com/proc.php',id:'843',or:'fae070f9-c40b-4128-a1de-03ce6f5d2429',
    consent:'By ticking this box, you consent to receiving electronic communication, in accordance with applicable data privacy laws.'};
  var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var grid=f.querySelector('[data-grid]'),mt=f.querySelector('[data-mt]'),pick=f.querySelector('[data-pick]'),
      date=f.querySelector('[data-date]'),att=f.querySelector('[data-att]'),where=f.querySelector('[data-where]'),err=f.querySelector('[data-err]');
  var today=new Date();today.setHours(0,0,0,0);
  var y=today.getFullYear(),m=today.getMonth(),sel='';
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function ok(d){if(d<=today)return false;return SESSION_DATES.length?SESSION_DATES.indexOf(iso(d))>-1:d.getDay()%6!==0}
  function draw(){
    mt.textContent=MN[m]+' '+y;
    var off=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),h='';
    ['M','T','W','T','F','S','S'].forEach(function(w){h+='<span class="w" aria-hidden="true">'+w+'</span>'});
    for(var i=0;i<off;i++)h+='<span></span>';
    for(var d=1;d<=days;d++){var dt=new Date(y,m,d),k=iso(dt);
      h+='<button type="button" data-d="'+k+'" aria-label="'+DN[dt.getDay()]+' '+d+' '+MN[m]+'"'+(ok(dt)?'':' disabled')+(k===sel?' class="on" aria-pressed="true"':'')+'>'+d+'</button>'}
    grid.innerHTML=h;
    f.querySelector('[data-mv="-1"]').disabled=(y===today.getFullYear()&&m===today.getMonth());
  }
  f.addEventListener('click',function(e){
    var mv=e.target.closest('[data-mv]');
    if(mv){m+=+mv.dataset.mv;if(m>11){m=0;y++}if(m<0){m=11;y--}draw();return}
    var b=e.target.closest('[data-d]');
    if(b&&!b.disabled){sel=b.dataset.d;var p=sel.split('-'),dt=new Date(+p[0],+p[1]-1,+p[2]);
      date.value=sel;pick.textContent='Your date: '+DN[dt.getDay()]+' '+dt.getDate()+' '+MN[dt.getMonth()];err.textContent='';draw();return}
    var s=e.target.closest('[data-mode]');
    if(s){f.querySelectorAll('[data-mode]').forEach(function(x){var on=x===s;x.classList.toggle('on',on);x.setAttribute('aria-checked',String(on))});
      att.value=s.dataset.mode;where.textContent=s.dataset.mode==='Zoom'?'We’ll email you the Zoom link':'Century City, Cape Town'}
  });
  var go=f.querySelector('.cg-go'),goTxt=go.innerHTML,busy=false;
  function fail(msg){busy=false;go.disabled=false;go.innerHTML=goTxt;err.textContent=msg||'Sorry, that didn’t go through. Please try again.'}
  // ActiveCampaign's reply is a script that calls one of these (same as its own embed does).
  window._show_thank_you=function(id){if(String(id)!==AC.id||!busy)return;busy=false;
    var b={name:f.querySelector('#cg-name').value.trim().split(/\s+/)[0],date:date.value,mode:att.value};
    try{sessionStorage.setItem('kgCoffee',JSON.stringify(b))}catch(x){}
    window.kgBooking=b;
    f.reset();sel='';date.value='';att.value='In person';pick.textContent='Choose a date';go.disabled=false;go.innerHTML=goTxt;
    f.querySelectorAll('[data-mode]').forEach(function(x,i){x.classList.toggle('on',i===0);x.setAttribute('aria-checked',String(i===0))});
    where.textContent='Century City, Cape Town';draw();
    window.kgGo('thanks/')};
  window._show_error=function(id,msg){if(String(id)!==AC.id)return;var t=document.createElement('div');t.innerHTML=msg||'';fail(t.textContent.trim()||null)};
  window._show_field_error=function(id,field,msg){if(String(id)!==AC.id)return;fail(msg)};
  window._load_script=window._load_script||function(u){var s=document.createElement('script');s.src=u;document.head.appendChild(s)};
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(busy)return;
    if(!date.value){err.textContent='Please choose a date.';return}
    if(!f.checkValidity()){err.textContent='Please fill in your name, business name and email, and tick the first box.';f.reportValidity();return}
    var em=f.querySelector('#cg-email').value.trim();
    if(!/^[\+_a-z0-9-'&=]+(\.[\+_a-z0-9-']+)*@[a-z0-9-]+(\.[a-z0-9-]+)*(\.[a-z]{2,})$/i.test(em)){err.textContent='Please enter a valid email address.';return}
    var q=[['u',AC.id],['f',AC.id],['s',''],['c','0'],['m','0'],['act','sub'],['v','2'],['or',AC.or],
      ['fullname',f.querySelector('#cg-name').value.trim()],['email',em],['customer_account',f.querySelector('#cg-biz').value.trim()],
      ['phone',f.querySelector('#cg-phone').value.trim()],['field[244]',date.value],['field[245]',att.value],['field[246][]','~|'],['field[247][]','~|']];
    if(f.querySelector('[name=consent]').checked)q.push(['field[246][]',AC.consent]);
    if(f.querySelector('[name=marketing]').checked)q.push(['field[247][]','Consent: direct marketing']);
    busy=true;err.textContent='';go.disabled=true;go.textContent='Sending…';
    var s=document.createElement('script');
    s.src=AC.url+'?'+q.map(function(p){return p[0]+'='+encodeURIComponent(p[1])}).join('&')+'&jsonp=true';
    s.onerror=function(){fail()};
    document.head.appendChild(s);
    setTimeout(function(){if(busy)fail('This is taking longer than usual. Please check your inbox for a confirmation before trying again.')},15000);
  });
  draw();
})();

/* Coffee & Goals thank-you page (#thanks): shows the booking that was just made.
   Confirmation emails, Zoom links and reminders all come from ActiveCampaign. */
window.kgThanks=function(){
  var b=window.kgBooking;
  if(!b){try{b=JSON.parse(sessionStorage.getItem('kgCoffee')||'null')}catch(x){b=null}}
  var pg=document.getElementById('p-thanks'); if(!pg) return;
  var q=function(s){return pg.querySelector(s)};
  if(!b||!b.date){q('[data-ty-card]').hidden=true;q('[data-ty-hi]').textContent='Thanks for signing up';return}
  var MN=['January','February','March','April','May','June','July','August','September','October','November','December'],
      DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var p=b.date.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);
  q('[data-ty-hi]').textContent=b.name?'Thanks, '+b.name+'. Your seat is saved.':'Your seat is saved.';
  q('[data-ty-date]').textContent=DN[d.getDay()]+' '+d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear();
  q('[data-ty-mode]').textContent=b.mode==='Zoom'?'On Zoom':'In person · Century City, Cape Town';
  q('[data-ty-card]').hidden=false;
};
if(window.kgRoute&&window.kgRoute()==='thanks')window.kgThanks();

/* podcast card: mirrored bars that move like two people talking + running timer */
(function(){
  var eq=document.querySelector('.pcard .peq');if(!eq)return;
  var N=28,B=[];for(var i=0;i<N;i++){B.push(eq.appendChild(document.createElement('i')))}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var sp={talk:true,left:2,syl:0,rate:5,amp:.8,lvl:0,peak:.3,who:0,noise:[]};
  for(i=0;i<N;i++)sp.noise.push(Math.random());
  var last=performance.now();
  var home=document.getElementById('p-home');
  function idle(){return document.hidden||!(home&&home.classList.contains('on'))}
  function frame(now){
    if(idle()){last=now;setTimeout(function(){requestAnimationFrame(frame)},500);return}
    var dt=Math.min(.05,(now-last)/1000);last=now;sp.left-=dt;
    if(sp.left<=0){sp.talk=!sp.talk;
      if(sp.talk){if(Math.random()<.45)sp.who=1-sp.who;sp.peak=sp.who?.55:.3;sp.left=1+Math.random()*2.5}
      else sp.left=.2+Math.random()*(Math.random()<.2?.9:.35)}
    var target=0;
    if(sp.talk){var prev=sp.syl;sp.syl+=dt*sp.rate*Math.PI;
      if(Math.floor(prev/Math.PI)!==Math.floor(sp.syl/Math.PI)){sp.rate=3.5+Math.random()*3;sp.amp=.55+Math.random()*.45;for(var k=0;k<N;k++)sp.noise[k]=Math.random()}
      target=Math.pow(Math.abs(Math.sin(sp.syl)),1.4)*sp.amp}
    sp.lvl+=(target-sp.lvl)*(target>sp.lvl?.55:.18);
    for(var j=0;j<N;j++){var x=j/(N-1),sh=Math.exp(-Math.pow(x-sp.peak,2)/.09);
      B[j].style.transform='scaleY('+Math.min(1,.06+sp.lvl*(.25+.75*sh)*(.55+.45*sp.noise[j])).toFixed(3)+')'}
    requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  var f=document.getElementById('pod-fill'),c=document.getElementById('pod-cur'),t=455,d=800;
  setInterval(function(){if(idle())return;t=t>=d?0:t+1;f.style.width=(t/d*100)+'%';c.textContent=Math.floor(t/60)+':'+('0'+t%60).slice(-2)},1000);
})();
