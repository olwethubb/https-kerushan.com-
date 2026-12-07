/* Free resources: each card opens its own ActiveCampaign download form in a pop-up
   (the same form the old kerushan.com page used), instead of leaving the site. */
(function(){
  var cards=document.querySelectorAll('#p-resources .sheet[data-form]');if(!cards.length)return;
  var AC='https://mail.blacfox.com/f/embed.php?id=';

  /* ActiveCampaign embeds and the Coffee & Goals form all use the same global callbacks
     (window._show_thank_you etc.). Keep each form's own handlers and route every reply
     to the form it came from, by form id. */
  var NAMES=['_show_thank_you','_show_error','_show_field_error','_show_pc_confirmation','_show_unsubscribe'];
  var base={},byId={};
  NAMES.forEach(function(n){base[n]=window[n]});
  function install(){NAMES.forEach(function(n){window[n]=function(id){var h=(byId[String(id)]||{})[n]||base[n];if(h)return h.apply(this,arguments)}})}

  var m=document.createElement('div');m.className='rm';m.setAttribute('aria-hidden','true');
  m.innerHTML='<div class="rm-b" role="dialog" aria-modal="true" aria-labelledby="rm-t"><button class="rm-x" type="button" aria-label="Close">✕</button>'+
    '<div class="rm-l"><img class="rm-img" alt=""><span class="rm-ty"></span><h3 id="rm-t" class="rm-t"></h3><p class="rm-n">Fill in your details and it’s yours, free.</p></div>'+
    '<div class="rm-f"><p class="rm-load">Loading the form…</p></div></div>';
  document.body.appendChild(m);
  var box=m.querySelector('.rm-f'),loading=m.querySelector('.rm-load'),forms={},last=null;

  function load(id){
    if(forms[id])return forms[id];
    var holder=document.createElement('div');holder.className='rm-form _form_'+id;
    forms[id]=holder;box.appendChild(holder);
    var s=document.createElement('script');s.src=AC+id;s.charset='utf-8';
    s.onload=function(){var h={};NAMES.forEach(function(n){if(window[n]!==undefined&&!isRouter(window[n]))h[n]=window[n]});byId[String(id)]=h;install();holder.classList.add('ready');if(holder.parentNode&&holder.style.display!=='none')loading.style.display='none'};
    s.onerror=function(){loading.innerHTML='The form didn’t load. <a href="'+holder.dataset.href+'" target="_blank" rel="noopener">Open it on its own page</a>.'};
    document.body.appendChild(s);
    return holder;
  }
  var routers=[];function isRouter(f){return routers.indexOf(f)>-1}
  var _install=install;install=function(){_install();NAMES.forEach(function(n){routers.push(window[n])})};

  function open(a){
    var id=a.dataset.form,img=a.querySelector('img');
    m.querySelector('.rm-img').src=img?img.src:'';
    m.querySelector('.rm-ty').textContent=(a.querySelector('.sheet-ty')||{}).textContent||'';
    m.querySelector('.rm-t').textContent=(a.querySelector('h3')||{}).textContent||'';
    Object.keys(forms).forEach(function(k){forms[k].style.display='none'});
    var f=load(id);f.dataset.href=a.href;f.style.display='';
    loading.style.display=f.classList.contains('ready')?'none':'';
    if(!f.classList.contains('ready'))loading.textContent='Loading the form…';
    last=a;m.classList.add('on');m.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    m.querySelector('.rm-x').focus();
  }
  function close(){if(!m.classList.contains('on'))return;m.classList.remove('on');m.setAttribute('aria-hidden','true');document.body.style.overflow='';if(last)last.focus()}
  cards.forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(a)})});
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
