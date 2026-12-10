/* Page animations (style 3 "Slide in") for Online Show, Articles, Free resources, About, Coffee & Goals, Age of Agency and AI briefing.
   Hero text slides in from the left, the hero photo from the right, content rises in as it scrolls into view.
   Motion uses the separate translate property, so every element keeps its own transform/placement. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var CONTENT={
    show:'#p-show .sec .eb, #p-show .sec .hx, #p-show .acc-sh, #p-show .acc-r',
    articles:'#p-articles .bcard, #p-articles .side .box, #p-articles .bpager, #p-articles .bpost, #p-articles .bfilter',
    resources:'#p-resources .sheet',
    about:'#p-about section .w > *, #p-about .ab-pull-img, #p-about .ab-bio-art',
    coffee:'#p-coffee .cg > *',
    book:'#p-book section .w > *',
    'ai-briefing-for-boards':'#p-ai-briefing-for-boards section .w > :not(.brd-pl):not(.brd-q), #p-ai-briefing-for-boards .brd-pl > div, #p-ai-briefing-for-boards .brd-q > *'
  };
  var io=null,timers=[],cur=null;
  function page(){var h=window.kgRoute().split('/')[0];return CONTENT[h]?h:null}
  function prep(el,k,d,t){el.classList.remove('pa-in');el.classList.add('pa');el.style.setProperty('--pa-k',k);el.style.setProperty('--pa-d',d+'s');el.style.setProperty('--pa-t',t+'s')}
  function play(el){el.classList.add('pa-in');var t=parseFloat(el.style.getPropertyValue('--pa-t'))||.9,d=parseFloat(el.style.getPropertyValue('--pa-d'))||0;
    timers.push(setTimeout(function(){el.classList.remove('pa','pa-in');['--pa-k','--pa-d','--pa-t'].forEach(function(p){el.style.removeProperty(p)})},(t+d)*1000+150))}
  function reset(all){if(io)io.disconnect();timers.forEach(clearTimeout);timers=[];
    document.querySelectorAll('.pa').forEach(function(el){if(all||!el.closest('.phead')){el.classList.remove('pa','pa-in');['--pa-k','--pa-d','--pa-t'].forEach(function(p){el.style.removeProperty(p)})}})}
  function run(){
    var p=page();if(!p){reset(true);cur=null;return}
    var root=document.getElementById('p-'+p),fresh=p!==cur,hero=[];cur=p;
    reset(fresh);
    if(fresh){
      var d=.1;
      root.querySelectorAll('.phead .eb, .phead .hx, .phead .lede, .phead .ctas, .phead .phead-sub, .phead .brd-sub').forEach(function(el){prep(el,'pa-left',d,.9);hero.push(el);d+=.12});
      root.querySelectorAll('.phead img').forEach(function(el){prep(el,'pa-right',.2,1.2);hero.push(el)});
    }
    var cs=[].slice.call(root.querySelectorAll(CONTENT[p])).filter(function(el){return !el.closest('.phead')});
    cs.forEach(function(el){prep(el,'pa-rise',0,.9)});
    void document.body.offsetWidth;
    timers.push(setTimeout(function(){
      hero.forEach(play);
      if(!('IntersectionObserver' in window)){cs.forEach(play);return}
      io=new IntersectionObserver(function(es){var b=0;es.forEach(function(x){if(!x.isIntersecting)return;x.target.style.setProperty('--pa-d',(b++*.08)+'s');play(x.target);io.unobserve(x.target)})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
      cs.forEach(function(el){io.observe(el)});
      // safety net: anything already on screen after 1.5s is shown even if the observer was slow
      timers.push(setTimeout(function(){cs.forEach(function(el){if(el.classList.contains('pa')&&!el.classList.contains('pa-in')){var r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){io.unobserve(el);play(el)}}})},1500));
    },40));
  }
  window.addEventListener('kg:route',function(){setTimeout(run,30)});
  setTimeout(run,30);
})();
