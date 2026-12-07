/* Real page addresses (show/, articles/<slug>/ ...) instead of #hash links.
   Every page file has a <base> pointing at the site root, so links like "online-show/" work from any depth.
   Clicking an internal link changes the address without reloading; other scripts listen for "kg:route".
   Old #links (e.g. .../#show) are turned into the new address. */
(function(){
  var ROOT=new URL('./',document.baseURI).pathname;
  var PAGES=['home','show','articles','resources','about','coffee','book','thanks','ai-briefing-for-boards','privacy-policy','data-privacy-centre','notfound'];
  /* some pages use the same address as on the old kerushan.com: page name -> address (also in tools/build-pages.js) */
  var PUB={show:'online-show',resources:'free-resources',coffee:'coffee-and-goals',book:'ageofagency'},INT={};
  Object.keys(PUB).forEach(function(k){INT[PUB[k]]=k});
  function routeOf(path){
    try{path=decodeURIComponent(path)}catch(e){}
    if(path.indexOf(ROOT)!==0)return null;
    var r=path.slice(ROOT.length).replace(/index\.html$/,'').replace(/\/+$/,'');
    if(!r)return 'home';
    var p=r.split('/');if(INT[p[0]])p[0]=INT[p[0]];
    return p.join('/');
  }
  window.kgPub=function(r){var p=r.split('/');if(PUB[p[0]])p[0]=PUB[p[0]];return p.join('/')};
  window.kgRoot=ROOT;
  window.kgRoute=function(){var r=routeOf(location.pathname)||'home';return PAGES.indexOf(r.split('/')[0])<0?'notfound':r}; // unknown address: page not found
  window.kgRouteOf=function(href){return routeOf(new URL(href,document.baseURI).pathname)};
  function fire(){window.dispatchEvent(new Event('kg:route'))}
  window.kgGo=function(href,replace){history[replace?'replaceState':'pushState'](null,'',new URL(href,document.baseURI).href);fire()};

  // old #links
  var h=location.hash.slice(1);
  if(/^(home|show|articles|resources|about|coffee|book|thanks|buy|ai-briefing-for-boards|privacy-policy|data-privacy-centre)(\/|$)/.test(h)){
    history.replaceState(null,'',ROOT+(h==='home'?'':h==='buy'?'ageofagency/#buy':window.kgPub(h.replace(/\/+$/,''))+'/'));
  }

  // old kerushan.com addresses that now live under another name
  var ALIAS={'privacy-policy-2':'privacy-policy','popia-complaint-form':'data-privacy-centre'},al=ALIAS[routeOf(location.pathname)];
  if(al)history.replaceState(null,'',ROOT+al+'/'+location.search+location.hash);

  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
    var u=new URL(a.href,document.baseURI);
    if(u.origin!==location.origin||routeOf(u.pathname)===null)return;
    if(/\.[a-z0-9]{2,5}$/i.test(u.pathname)&&!/index\.html$/i.test(u.pathname))return; // files (pdf, images ...)
    e.preventDefault();
    if(u.href!==location.href)history.pushState(null,'',u.href);
    fire();
  });
  window.addEventListener('popstate',fire);
})();
