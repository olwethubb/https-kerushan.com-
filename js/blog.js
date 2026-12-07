/* Articles: dark post cards on paper, 5 per page with pill pagination, full posts at articles/<slug>/,
   category lists at articles/category/<slug>/, pages at articles/page/<n>/ */
(function(){
  var P=window.KG_POSTS||[],host=document.getElementById('blog');
  if(!host||!P.length)return;
  var PER=5,sec=host.closest('.sec');
  var M=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function fd(s){var a=s.split('-');return M[+a[1]-1]+' '+(+a[2])+', '+a[0]}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function slug(s){return s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}

  function card(p){
    return '<a class="bcard" href="articles/'+p.slug+'/"><span class="im"><img src="'+p.img+'" alt="" loading="lazy"></span>'+
      '<span class="tx"><span class="meta"><span class="cat">'+esc(p.cats[0])+'</span> · '+fd(p.date)+'</span>'+
      '<span class="bt">'+esc(p.title)+'</span><span class="ex">'+esc(p.excerpt)+'</span></span></a>';
  }
  function link(base,n){return base+(n>1?'/page/'+n:'')+'/'}
  function pager(pg,pages,base){
    if(pages<2)return '';
    var s='<nav class="bpager" aria-label="Pagination">';
    s+=pg>1?'<a class="pv" href="'+link(base,pg-1)+'">← Previous</a>':'<span class="pv off" aria-hidden="true">← Previous</span>';
    for(var i=1;i<=pages;i++)s+=i===pg?'<span class="n on" aria-current="page">'+i+'</span>':'<a class="n" href="'+link(base,i)+'" aria-label="Page '+i+'">'+i+'</a>';
    s+=pg<pages?'<a class="nx" href="'+link(base,pg+1)+'">Next →</a>':'<span class="nx off" aria-hidden="true">Next →</span>';
    return s+'</nav>';
  }
  function toContent(){setTimeout(function(){window.scrollTo(0,Math.max(0,sec.getBoundingClientRect().top+window.scrollY-90))},0)}

  /* search box + topic pills above the cards (list views only) */
  var counts={},order=[];
  P.forEach(function(p){p.text=(p.title+' '+p.excerpt+' '+p.cats.join(' ')+' '+p.html.replace(/<[^>]+>/g,' ')).toLowerCase();
    p.cats.forEach(function(c){if(!counts[c]){counts[c]=0;order.push(c)}counts[c]++})});
  order.sort(function(a,b){return a.localeCompare(b)});
  var bar=document.createElement('div');bar.className='bbar';
  bar.innerHTML='<div class="bsearch" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'+
    '<input type="search" placeholder="Search articles" aria-label="Search articles" autocomplete="off"><button class="bclr" type="button" aria-label="Clear search" hidden>✕</button></div>'+
    '<nav class="btopics" aria-label="Topics"><a href="articles/" data-t="">All <span>'+P.length+'</span></a>'+
    order.map(function(c){return '<a href="articles/category/'+slug(c)+'/" data-t="'+slug(c)+'">'+esc(c)+' <span>'+counts[c]+'</span></a>'}).join('')+'</nav>';
  host.parentNode.insertBefore(bar,host);
  var qIn=bar.querySelector('input'),qClr=bar.querySelector('.bclr'),last=null;
  function getQ(){return (new URLSearchParams(location.search).get('q')||'').trim()}
  function setQ(q){var u=new URL(location.href);if(q)u.searchParams.set('q',q);else u.searchParams.delete('q');history.replaceState(history.state,'',u.href)}
  function topicLinks(cur,q){bar.querySelectorAll('.btopics a').forEach(function(a){
    var on=a.dataset.t===cur;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    a.href=(a.dataset.t?'articles/category/'+a.dataset.t+'/':'articles/')+(q?'?q='+encodeURIComponent(q):'')})}
  qIn.addEventListener('input',function(){var q=qIn.value.trim();setQ(q);if(last)list(last.items,1,last.base,last.label,false)});
  qClr.addEventListener('click',function(){qIn.value='';setQ('');if(last)list(last.items,1,last.base,last.label,false);qIn.focus()});

  function list(items,pg,base,label,scroll){
    last={items:items,base:base,label:label};
    var q=qIn.value.trim(),ql=q.toLowerCase();
    bar.hidden=false;qClr.hidden=!q;topicLinks(label?slug(label):'',q);
    if(q){
      // each word must start a word in the article ("ai" finds "AI", not "said")
      var words=ql.split(/\s+/).map(function(w){return new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))}),
          hits=items.filter(function(p){return words.every(function(re){return re.test(p.text)})});
      host.innerHTML=hits.length?'<p class="bcount">'+hits.length+(hits.length>1?' articles match “':' article matches “')+esc(q)+'”'+(label?' in '+esc(label):'')+'</p><div class="bgrid">'+hits.map(card).join('')+'</div>'
        :'<p class="bnone">No articles match “'+esc(q)+'”'+(label?' in '+esc(label):'')+'. <button type="button" class="bnone-x">Clear search</button></p>';
      var x=host.querySelector('.bnone-x');if(x)x.onclick=function(){qClr.click()};
      if(scroll)toContent();
      return;
    }
    var pages=Math.max(1,Math.ceil(items.length/PER));pg=Math.min(Math.max(1,pg),pages);
    host.innerHTML='<div class="bgrid">'+items.slice((pg-1)*PER,pg*PER).map(card).join('')+'</div>'+pager(pg,pages,base);
    if(scroll)toContent();
  }
  function post(p){
    bar.hidden=true;
    host.innerHTML='<a class="bback" href="articles/">← All articles</a>'+
      '<article class="bpost"><p class="meta"><a class="cat" href="articles/category/'+slug(p.cats[0])+'/">'+esc(p.cats[0])+'</a> · '+fd(p.date)+'</p>'+
      '<h2 class="bt">'+esc(p.title)+'</h2><img class="bhero" src="'+p.img+'" alt=""><div class="body">'+p.html+'</div></article>'+
      '<a class="bback" href="articles/">← All articles</a>';
    toContent();
  }
  function route(){
    var h=window.kgRoute();
    if(h!=='articles'&&h.indexOf('articles/')!==0)return;
    qIn.value=getQ();
    var parts=h.split('/').slice(1),items=P,base='articles',label='',pg=1;
    if(parts[0]==='category'&&parts[1]){
      var c=parts[1];items=P.filter(function(p){return p.cats.some(function(x){return slug(x)===c})});
      base='articles/category/'+c;
      P.some(function(p){return p.cats.some(function(x){if(slug(x)===c){label=x;return true}})});
      parts=parts.slice(2);
    }
    if(parts[0]==='page'&&+parts[1]>0){pg=+parts[1];parts=parts.slice(2)}
    if(parts[0]){var p=P.filter(function(x){return x.slug===parts[0]})[0];if(p){post(p);return}}
    list(items,pg,base,label,h!=='articles');
  }
  // sidebar: recent posts + categories open here instead of the old site
  var side=document.querySelector('#p-articles .side');
  if(side){
    var boxes=side.querySelectorAll('.box ul');
    if(boxes[0])boxes[0].innerHTML=P.slice(0,5).map(function(p){return '<li><a href="articles/'+p.slug+'/">'+esc(p.title)+'</a></li>'}).join('');
    if(boxes[1])boxes[1].innerHTML=order.map(function(c){return '<li><a href="articles/category/'+slug(c)+'/">'+esc(c)+' <span>'+counts[c]+'</span></a></li>'}).join('');
  }
  window.addEventListener('kg:route',route);route();
})();
