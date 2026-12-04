/* Articles: dark post cards on paper, 5 per page with pill pagination, full posts at #articles/<slug>,
   category lists at #articles/category/<slug>, pages at #articles/page/<n> */
(function(){
  var P=window.KG_POSTS||[],host=document.getElementById('blog');
  if(!host||!P.length)return;
  var PER=5,sec=host.closest('.sec');
  var M=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function fd(s){var a=s.split('-');return M[+a[1]-1]+' '+(+a[2])+', '+a[0]}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function slug(s){return s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}

  function card(p){
    return '<a class="bcard" href="#articles/'+p.slug+'"><span class="im"><img src="'+p.img+'" alt="" loading="lazy"></span>'+
      '<span class="tx"><span class="meta"><span class="cat">'+esc(p.cats[0])+'</span> · '+fd(p.date)+'</span>'+
      '<span class="bt">'+esc(p.title)+'</span><span class="ex">'+esc(p.excerpt)+'</span></span></a>';
  }
  function link(base,n){return base+(n>1?'/page/'+n:'')}
  function pager(pg,pages,base){
    if(pages<2)return '';
    var s='<nav class="bpager" aria-label="Pagination">';
    s+=pg>1?'<a class="pv" href="'+link(base,pg-1)+'">← Previous</a>':'<span class="pv off" aria-hidden="true">← Previous</span>';
    for(var i=1;i<=pages;i++)s+=i===pg?'<span class="n on" aria-current="page">'+i+'</span>':'<a class="n" href="'+link(base,i)+'" aria-label="Page '+i+'">'+i+'</a>';
    s+=pg<pages?'<a class="nx" href="'+link(base,pg+1)+'">Next →</a>':'<span class="nx off" aria-hidden="true">Next →</span>';
    return s+'</nav>';
  }
  function toContent(){setTimeout(function(){window.scrollTo(0,Math.max(0,sec.getBoundingClientRect().top+window.scrollY-90))},0)}

  function list(items,pg,base,label,scroll){
    var pages=Math.max(1,Math.ceil(items.length/PER));pg=Math.min(Math.max(1,pg),pages);
    host.innerHTML=(label?'<p class="bfilter">Category: <b>'+esc(label)+'</b><a href="#articles">Show all articles</a></p>':'')+
      '<div class="bgrid">'+items.slice((pg-1)*PER,pg*PER).map(card).join('')+'</div>'+pager(pg,pages,base);
    document.title='Kerushan.com — Articles'+(label?' — '+label:'')+(pg>1?' — Page '+pg:'');
    if(scroll)toContent();
  }
  function post(p){
    host.innerHTML='<a class="bback" href="#articles">← All articles</a>'+
      '<article class="bpost"><p class="meta"><a class="cat" href="#articles/category/'+slug(p.cats[0])+'">'+esc(p.cats[0])+'</a> · '+fd(p.date)+'</p>'+
      '<h2 class="bt">'+esc(p.title)+'</h2><img class="bhero" src="'+p.img+'" alt=""><div class="body">'+p.html+'</div></article>'+
      '<a class="bback" href="#articles">← All articles</a>';
    document.title=p.title+' — Kerushan.com';
    toContent();
  }
  function route(){
    var h=(location.hash||'').slice(1);
    if(h!=='articles'&&h.indexOf('articles/')!==0)return;
    var parts=h.split('/').slice(1),items=P,base='#articles',label='',pg=1;
    if(parts[0]==='category'&&parts[1]){
      var c=parts[1];items=P.filter(function(p){return p.cats.some(function(x){return slug(x)===c})});
      base='#articles/category/'+c;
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
    if(boxes[0])boxes[0].innerHTML=P.slice(0,5).map(function(p){return '<li><a href="#articles/'+p.slug+'">'+esc(p.title)+'</a></li>'}).join('');
    if(boxes[1]){var counts={},order=[];P.forEach(function(p){p.cats.forEach(function(c){if(!counts[c]){counts[c]=0;order.push(c)}counts[c]++})});
      order.sort(function(a,b){return a.localeCompare(b)});
      boxes[1].innerHTML=order.map(function(c){return '<li><a href="#articles/category/'+slug(c)+'">'+esc(c)+' <span>'+counts[c]+'</span></a></li>'}).join('')}
  }
  window.addEventListener('hashchange',route);route();
})();
