/* ActiveCampaign forms in a pop-up, instead of sending people to the old kerushan.com pages:
   - Free resources: each card opens its own download form (data-form = AC form id).
   - POP below: newsletter, book a meeting, queries, AI briefing for boards and find out more.
     Any link with data-popup="<key>", or to the matching address (old kerushan.com one or this
     site's, e.g. book-a-meeting/), opens that form. Opening one of those addresses directly
     (the site shows its home page for unknown addresses) opens the form too. */
(function(){
  var cards=document.querySelectorAll('#p-resources .sheet[data-form]');
  var TY=['Thank you for your submission.','Someone will be in contact with you soon.'];
  var POP={
    // newsletter: Kerushan writes on Substack now, so this shows Substack's own sign-up box (Make it rAIn)
    newsletter:{id:'substack',slug:'sign-up-to-newsletter',type:'Newsletter',title:'Subscribe to Make it rAIn',note:'Kerushan’s newsletter on Substack. Free content to help you monetise your passion, straight to your inbox.',
      ty:['Thanks for subscribing!','Look out for an email from Make it rAIn in your inbox.']},
    meeting:{id:'769',slug:'book-a-meeting',type:'Book a meeting',title:'Book a meeting with Kerushan',note:'Fill in your details and someone will be in contact with you soon.'},
    queries:{id:'767',slug:'queries',type:'Queries',title:'Send us your question',note:'Fill in your details and your question, and someone will be in contact with you soon.'},
    boards:{id:'640',slug:'ai-briefing-for-boards-form',page:'https://kerushan.com/ai-briefing-for-boards/',type:'AI Briefing for Boards',title:'Book your AI briefing',note:'Submit your details to schedule your director briefing with Kerushan.'},
    info:{id:'225',slug:'find-out-more',type:'Find out more',title:'Yes, I would like more information',note:'Leave your contact details below and someone will be in contact with you soon.'}
  };
  var BYID={},BYSLUG={};Object.keys(POP).forEach(function(k){BYID[POP[k].id]=k;BYSLUG[POP[k].slug]=k});
  var AC='https://mail.blacfox.com/f/embed.php?id=',SUBSTACK='https://www.makeitrain.media/api/v1/free?nojs=true';

  /* Newsletter = Kerushan's Substack (Make it rAIn). Substack's own embed box opens a Substack page when
     someone subscribes, so this is the site's own email box: the email is posted to Substack in a hidden
     frame (same request the embed's no-JS form sends), the pop-up closes and a thank-you fades in. */
  function substackForm(holder){
    holder.innerHTML='<form class="rm-ss" novalidate><label class="rm-ss-l" for="rm-ss-e">Email</label>'+
      '<div class="rm-ss-row"><input id="rm-ss-e" type="email" name="email" placeholder="Type your email" autocomplete="email" required>'+
      '<button type="submit">Subscribe</button></div><p class="rm-ss-err" role="alert" hidden></p>'+
      '<p class="rm-ss-tos">By subscribing you agree to Substack’s <a href="https://substack.com/tos" target="_blank" rel="noopener">Terms of Use</a> and <a href="https://substack.com/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p></form>';
    holder.classList.add('ready');
    var f=holder.querySelector('form'),inp=f.querySelector('input'),btn=f.querySelector('button'),err=f.querySelector('.rm-ss-err');
    function bad(t){err.textContent=t;err.hidden=!t}
    inp.addEventListener('input',function(){bad('')});
    f.addEventListener('submit',function(e){
      e.preventDefault();var em=inp.value.trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){bad('Please enter a valid email address.');inp.focus();return}
      bad('');btn.disabled=true;btn.textContent='Subscribing…';
      var name='kgss'+(++seq),fr=document.createElement('iframe'),pf=document.createElement('form'),done=false;
      fr.name=name;fr.setAttribute('sandbox','');fr.setAttribute('aria-hidden','true');fr.tabIndex=-1;
      fr.style.cssText='position:absolute;width:1px;height:1px;border:0;left:-9999px;top:0';
      pf.method='post';pf.action=window.KG_SUBSTACK_POST||SUBSTACK;pf.target=name;pf.style.display='none';
      var v={email:em,first_url:location.href,first_referrer:document.referrer,current_url:location.href,current_referrer:document.referrer,source:'embed'};
      Object.keys(v).forEach(function(k){var i=document.createElement('input');i.type='hidden';i.name=k;i.value=v[k];pf.appendChild(i)});
      function end(ok){if(done)return;done=true;btn.disabled=false;btn.textContent='Subscribe';setTimeout(function(){fr.remove();pf.remove()},1000);
        if(ok){f.reset();signedUp('newsletter')}else bad('This is taking longer than usual. Please try again.')}
      // listen only after the blank frame's own first load, so just Substack's reply counts
      document.body.appendChild(fr);document.body.appendChild(pf);pf.submit();
      fr.onload=function(){end(true)};
      setTimeout(function(){end(false)},20000);
    });
  }

  /* ActiveCampaign embeds and the Coffee & Goals form all use the same global callbacks
     (window._show_thank_you etc.). Keep each form's own handlers and route every reply
     to the form it came from, by form id. */
  var NAMES=['_show_thank_you','_show_error','_show_field_error','_show_pc_confirmation','_show_unsubscribe'];
  var base={},byId={};
  NAMES.forEach(function(n){base[n]=window[n]});
  function install(){NAMES.forEach(function(n){window[n]=function(id){var h=(byId[String(id)]||{})[n]||base[n];if(h)return h.apply(this,arguments)}})}

  var m=document.createElement('div');m.className='rm';m.setAttribute('aria-hidden','true');
  m.innerHTML='<div class="rm-b" role="dialog" aria-modal="true" aria-labelledby="rm-t"><button class="rm-x" type="button" aria-label="Close">✕</button>'+
    '<div class="rm-l"><img class="rm-img" alt=""><span class="rm-ty"></span><h3 id="rm-t" class="rm-t"></h3><p class="rm-n"></p></div>'+
    '<div class="rm-f"><p class="rm-load">Loading the form…</p></div></div>';
  document.body.appendChild(m);
  var box=m.querySelector('.rm-f'),loading=m.querySelector('.rm-load'),forms={},last=null;
  box.id='rm-f'; // lets the pop-up's form styles outrank AC's own (which use the form's id)

  function load(id){
    if(forms[id])return forms[id];
    var holder=document.createElement('div');holder.className='rm-form _form_'+id;
    forms[id]=holder;box.appendChild(holder);
    if(id==='substack'){substackForm(holder);return holder}
    var s=document.createElement('script');s.src=AC+id;s.charset='utf-8';
    s.onload=function(){var h={};NAMES.forEach(function(n){if(window[n]!==undefined&&!isRouter(window[n]))h[n]=window[n]});byId[String(id)]=h;
      // AC replies with the form's hidden "u" code (e.g. 6B16814C21924), not the form id
      var u=holder.querySelector('input[name="u"]');if(u&&u.value)byId[String(u.value)]=h;
      hints(holder);install();wrapSubmit();
      // privacy links inside the forms point to the old site or blacfox.com: use this site's own pages.
      // They open in a new tab, so the pop-up and what was typed stay put.
      [].forEach.call(holder.querySelectorAll('a[href]'),function(l){
        var u;try{u=new URL(l.href)}catch(x){u=null}
        if(u&&/(^|\.)(kerushan|blacfox)\.com$/.test(u.hostname)){var t=u.pathname.replace(/\/+$/,'').split('/').pop();if(LOCAL[t])l.href=new URL(LOCAL[t],document.baseURI).href}
        l.target='_blank';l.rel='noopener'});
      holder.classList.add('ready');if(holder.parentNode&&holder.style.display!=='none')loading.style.display='none'};
    s.onerror=function(){loading.innerHTML='The form didn’t load. <a href="'+holder.dataset.href+'" target="_blank" rel="noopener">Open it on its own page</a>.'};
    document.body.appendChild(s);
    return holder;
  }
  /* some AC forms (e.g. the newsletter, 120) have no hint text in their boxes: use the same wording as the guide forms */
  var LOCAL={'privacy-policy-2':'privacy-policy/','privacy-policy':'privacy-policy/','data-privacy-centre':'data-privacy-centre/','popia-complaint-form':'data-privacy-centre/'};
  var HINT={'name':'Type your name','full name':'Type your full name','email':'Type your email','phone':'Type your phone number','job title':'Type your job title',
    'company':'Type company name','company name':'Type company name','submit your questions here':'Type your question'};
  function hints(root){[].forEach.call(root.querySelectorAll('input[type=text],input[type=email],input[type=tel],textarea'),function(el){
    if(el.getAttribute('placeholder'))return;
    var l=el.id&&root.querySelector('label[for="'+el.id.replace(/["\\]/g,'\\$&')+'"]'),t=l?l.textContent.replace(/\*/g,'').trim().toLowerCase():'';
    if(t)el.setAttribute('placeholder',HINT[t]||'Type your '+t)})}
  /* POP forms: AC is set to send people to old kerushan.com thank-you pages after they submit.
     Run the submission in a hidden sandboxed frame instead, so that redirect can't take them off the
     site, then close the pop-up and show a short thank-you message that fades away. */
  var seq=0,NAV=['_show_thank_you','_show_error','_show_field_error','_show_pc_confirmation','_show_unsubscribe'];
  function wrapSubmit(){
    var orig=window._load_script;if(!orig||orig._kg)return;
    var w=function(url,cb,isSubmit){
      var f=(String(url).match(/[?&]f=(\d+)(&|$)/)||[])[1];
      if(isSubmit&&f&&BYID[f])return quietSubmit(url,BYID[f]);
      return orig.apply(this,arguments)};
    w._kg=true;window._load_script=w;
  }
  function quietSubmit(url,key){
    var fr=document.createElement('iframe'),done=false,tk='kg'+(++seq)+Math.random().toString(36).slice(2);
    fr.setAttribute('sandbox','allow-scripts');fr.setAttribute('aria-hidden','true');fr.tabIndex=-1;
    fr.style.cssText='position:absolute;width:1px;height:1px;border:0;left:-9999px;top:0';
    function finish(){done=true;window.removeEventListener('message',onMsg);setTimeout(function(){fr.remove()},0)}
    function onMsg(e){
      // match by token: once the frame starts navigating, e.source no longer equals fr.contentWindow
      if(done||!e.data||e.data.tk!==tk||!e.data.kgac)return;
      var k=e.data.kgac,args=e.data.args||[];
      if(k==='_show_error'||k==='_show_field_error'){finish();var f=window[k];if(f)f.apply(window,args);return}
      if(k==='failed'){finish();if(window._show_error)window._show_error(args[0]||'','Sorry, your submission failed. Please try again.');return}
      // thank-you message, redirect attempt, or the reply ran without an error: it went through
      if(k!=='_show_pc_confirmation'){finish();signedUp(key)}
    }
    window.addEventListener('message',onMsg);
    var u=(url.match(/[?&]u=([^&]*)/)||[])[1]||'';
    fr.srcdoc='<!doctype html><script>var P=function(k,a){parent.postMessage({tk:"'+tk+'",kgac:k,args:[].slice.call(a||[]).map(String)},"*")};'+
      JSON.stringify(NAV)+'.forEach(function(n){window[n]=function(){P(n,arguments)}});'+
      'addEventListener("pagehide",function(){P("redirect")});'+
      'var s=document.createElement("script");s.src='+JSON.stringify(new URL(url,location.href).href).replace(/</g,'\\u003c')+';'+
      's.onload=function(){setTimeout(function(){P("loaded")},300)};s.onerror=function(){P("failed",['+JSON.stringify(u)+'])};'+
      'document.head.appendChild(s)<\/script>';
    document.body.appendChild(fr);
    setTimeout(function(){if(!done){finish();if(window._show_error)window._show_error(u,'This is taking longer than usual. Please try again.')}},20000);
  }
  var toast;
  function signedUp(key){
    var P=POP[key]||POP.newsletter,ty=P.ty||TY,h=forms[P.id],f=h&&h.querySelector('form');
    close();
    if(f){f.reset();var b=f.querySelector('[id^="_form"][id$="_submit"]');if(b){b.disabled=false;b.classList.remove('processing')}}
    if(!toast){toast=document.createElement('div');toast.className='kg-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast)}
    toast.innerHTML='';var b1=document.createElement('b'),s1=document.createElement('span');b1.textContent=ty[0];s1.textContent=ty[1];toast.appendChild(b1);toast.appendChild(s1);
    clearTimeout(toast._t);toast.classList.remove('on');void toast.offsetWidth;toast.classList.add('on');
    toast._t=setTimeout(function(){toast.classList.remove('on')},6000);
  }
  window.kgSignedUp=signedUp;
  var routers=[];function isRouter(f){return routers.indexOf(f)>-1}
  var _install=install;install=function(){_install();NAMES.forEach(function(n){routers.push(window[n])})};

  /* o: {id, img, type, title, note, href}; from: the element to return focus to */
  function openForm(o,from){
    var im=m.querySelector('.rm-img');im.hidden=!o.img;if(o.img)im.src=o.img;else im.removeAttribute('src');
    m.classList.toggle('rm-noimg',!o.img);
    m.querySelector('.rm-ty').textContent=o.type||'';
    m.querySelector('.rm-t').textContent=o.title||'';
    m.querySelector('.rm-n').textContent=o.note||'Fill in your details and it’s yours, free.';
    Object.keys(forms).forEach(function(k){forms[k].style.display='none'});
    var a=from,id=o.id;
    var f=load(id);f.dataset.href=o.href||'';f.style.display='';
    loading.style.display=f.classList.contains('ready')?'none':'';
    if(!f.classList.contains('ready'))loading.textContent='Loading the form…';
    last=a;m.classList.add('on');m.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    m.querySelector('.rm-x').focus();
  }
  function close(){if(!m.classList.contains('on'))return;m.classList.remove('on');m.setAttribute('aria-hidden','true');document.body.style.overflow='';if(last)last.focus()}
  function open(a){var img=a.querySelector('img');
    openForm({id:a.dataset.form,img:img?img.src:'',type:(a.querySelector('.sheet-ty')||{}).textContent,title:(a.querySelector('h3')||{}).textContent,href:a.href},a)}
  cards.forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(a)})});
  /* which POP form a link opens: data-popup, or its address (old kerushan.com or this site's) */
  function popKey(a){
    if(a.dataset.popup&&POP[a.dataset.popup])return a.dataset.popup;
    var u;try{u=new URL(a.href,document.baseURI)}catch(x){return null}
    var tail=u.pathname.replace(/\/+$/,'').split('/').pop();
    if(/(^|\.)kerushan\.com$/.test(u.hostname)||(window.kgRouteOf&&window.kgRouteOf(u.href)===tail))return BYSLUG[tail]||null;
    return null;
  }
  function openPop(key,from){var P=POP[key];
    var mn=document.getElementById('mnav');if(mn&&mn.classList.contains('open'))document.querySelector('.burger').click();
    var kc=document.querySelector('.kc.open .kc-x');if(kc)kc.click();
    openForm({id:P.id,type:P.type,title:P.title,note:P.note,href:P.page||'https://kerushan.com/'+P.slug+'/'},from);
  }
  // capture phase: runs before the page router, which would otherwise treat book-a-meeting/ etc. as a page
  document.addEventListener('click',function(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    var key=popKey(a);if(!key)return;
    e.preventDefault();openPop(key,a);
  },true);
  // opened directly at one of those addresses: show the home page with the form open
  (function(){
    var tail=location.pathname.replace(/\/+$/,'').split('/').pop(),key=BYSLUG[tail];
    if(!key||!window.kgRoot)return;
    history.replaceState(null,'',window.kgRoot+location.search);
    window.dispatchEvent(new Event('kg:route'));
    openPop(key,null);
  })();
  window.kgOpenForm=openForm;
  m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.rm-x'))close()});
  document.addEventListener('keydown',function(e){
    if(!m.classList.contains('on'))return;
    if(e.key==='Escape'){close();return}
    if(e.key!=='Tab')return;
    // keep keyboard focus inside the pop-up while it is open
    var f=[].filter.call(m.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])'),function(el){return !el.disabled&&el.offsetParent!==null});
    if(!f.length)return;
    var first=f[0],lastEl=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===first||!m.contains(document.activeElement))){e.preventDefault();lastEl.focus()}
    else if(!e.shiftKey&&(document.activeElement===lastEl||!m.contains(document.activeElement))){e.preventDefault();first.focus()}
  });
  window.addEventListener('kg:route',close);
})();

/* Free resources: search box + 6 guides per page, with the same pill pagination as Articles.
   While searching, every match shows at once (no pages). */
(function(){
  var grid=document.querySelector("#p-resources .sheets");if(!grid)return;
  var cards=[].slice.call(grid.querySelectorAll(".sheet")),PER=6,cur=1;
  function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
  cards.forEach(function(c){c._t=((c.querySelector("h3")||{}).textContent+" "+(c.querySelector(".sheet-ty")||{}).textContent+" "+c.getAttribute("href").replace(/[\/-]+/g," ")).toLowerCase()});

  var top=document.createElement("div");top.className="w";
  top.innerHTML="<div class=\"bbar\"><div class=\"bsearch\" role=\"search\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4-4\"/></svg>"+
    "<input type=\"search\" placeholder=\"Search guides, cheatsheets and infographics\" aria-label=\"Search free resources\" autocomplete=\"off\"><button class=\"bclr\" type=\"button\" aria-label=\"Clear search\" hidden>✕</button></div></div><div class=\"rmsg\"></div>";
  grid.parentNode.insertBefore(top,grid);
  var qIn=top.querySelector("input"),qClr=top.querySelector(".bclr"),msg=top.querySelector(".rmsg");

  var wrap=document.createElement("div");wrap.className="w";
  var nav=document.createElement("nav");nav.className="bpager rpager";nav.setAttribute("aria-label","Guide pages");
  wrap.appendChild(nav);grid.parentNode.insertBefore(wrap,grid.nextSibling);

  function getQ(){return (new URLSearchParams(location.search).get("q")||"").trim()}
  function setQ(q){var u=new URL(location.href);if(q)u.searchParams.set("q",q);else u.searchParams.delete("q");history.replaceState(history.state,"",u.href)}
  function btn(cls,label,to,aria){return "<button type=\"button\" class=\""+cls+"\" data-to=\""+to+"\""+(aria?" aria-label=\""+aria+"\"":"")+">"+label+"</button>"}

  function show(pg,scroll){
    var q=qIn.value.trim();qClr.hidden=!q;
    if(q){
      // each word must start a word in the guide ("ai" finds "AI", not "email")
      var words=q.toLowerCase().split(/\s+/).map(function(w){return new RegExp("(^|[^a-z0-9])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"))}),n=0;
      cards.forEach(function(c){var ok=words.every(function(re){return re.test(c._t)});c.style.display=ok?"":"none";if(ok)n++});
      msg.innerHTML=n?"<p class=\"bcount\">"+n+(n>1?" resources match “":" resource matches “")+esc(q)+"”</p>"
        :"<p class=\"bnone\">No resources match “"+esc(q)+"”. <button type=\"button\" class=\"bnone-x\">Clear search</button></p>";
      grid.style.display=n?"":"none";
      nav.innerHTML="";nav.hidden=true;return;
    }
    msg.innerHTML="";grid.style.display="";
    var pages=Math.ceil(cards.length/PER);
    cur=Math.min(Math.max(1,pg),pages);
    cards.forEach(function(c,i){c.style.display=(i>=(cur-1)*PER&&i<cur*PER)?"":"none"});
    nav.hidden=pages<2;
    var s=cur>1?btn("pv","← Previous",cur-1):"<span class=\"pv off\" aria-hidden=\"true\">← Previous</span>";
    for(var i=1;i<=pages;i++)s+=i===cur?"<span class=\"n on\" aria-current=\"page\">"+i+"</span>":btn("n",i,i,"Page "+i);
    s+=cur<pages?btn("nx","Next →",cur+1):"<span class=\"nx off\" aria-hidden=\"true\">Next →</span>";
    nav.innerHTML=s;
    if(scroll)window.scrollTo(0,Math.max(0,top.getBoundingClientRect().top+window.scrollY-120));
  }
  qIn.addEventListener("input",function(){setQ(qIn.value.trim());show(1,false)});
  qClr.addEventListener("click",function(){qIn.value="";setQ("");show(1,false);qIn.focus()});
  msg.addEventListener("click",function(e){if(e.target.closest(".bnone-x"))qClr.click()});
  nav.addEventListener("click",function(e){var b=e.target.closest("button[data-to]");if(b)show(+b.dataset.to,true)});
  function route(){if(window.kgRoute()==="resources"){qIn.value=getQ();show(1,false)}}
  window.addEventListener("kg:route",route);
  qIn.value=window.kgRoute()==="resources"?getQ():"";show(1,false);
})();
