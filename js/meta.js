/* Page titles, descriptions and share images for every address on the site.
   Used in the browser (tab title while moving between pages) and by tools/build-pages.js,
   which writes them into each page's <head> for Google and link previews. */
(function(w){
  var SITE='Kerushan.com';
  var PAGES={
    home:{t:'Kerushan Govender — AI speaker and author of Age of Agency',d:'Kerushan Govender: author of Age of Agency: Rise with AI, host of Table Manners for Robots and international speaker.'},
    show:{t:'Online Show',d:'Table Manners for Robots: a fun, engaging show about tech in the workplace, hosted by tech enthusiast and Microsoft veteran Kerushan Govender. Watch every episode.'},
    articles:{t:'Articles',d:'Articles by Kerushan Govender on AI, leadership, digitalisation, marketing and personal excellence.'},
    resources:{t:'Free Resources',d:'Free guides, cheatsheets and infographics from Kerushan Govender: AI for business, Microsoft Office, Excel, Word, Chrome shortcuts and more.'},
    about:{t:'About Kerushan',d:'About Kerushan Govender: author, international speaker, tech evangelist and host of Table Manners for Robots.'},
    coffee:{t:'Coffee & Goals',d:'Join Kerushan Govender for Coffee & Goals: an hour of coffee and uplifting business inspiration in Century City, Cape Town, or on Zoom. Free to attend.'},
    book:{t:'Age of Agency: Rise with AI',d:'Age of Agency: Rise with AI, the book by Kerushan Govender on how human decision-making and AI intersect.'},
    thanks:{t:'Thank you',d:'Your Coffee & Goals seat is saved.',noindex:true},
    'ai-briefing-for-boards':{t:'AI Briefing for Boards',d:'A 1-hour director briefing on AI for boards and executives, across technology, culture and strategy, with Kerushan Govender.'},
    'privacy-policy':{t:'Privacy Policy',d:'How Kerushan.com collects, uses, stores and protects your personal information.'},
    notfound:{t:'Page not found',d:'This page could not be found on Kerushan.com.',noindex:true},
    'data-privacy-centre':{t:'Data Privacy Resource Centre',d:'Your rights under POPIA, direct marketing consent, the PAIA manual and the POPIA complaint form for Kerushan.com.'}
  };
  function slug(s){return s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
  function cut(s){s=String(s).replace(/\s+/g,' ').trim();if(s.length<=160)return s;s=s.slice(0,157);return s.slice(0,s.lastIndexOf(' ')).replace(/[,;:.]$/,'')+'…'}
  function full(t){return t===SITE||t===PAGES.home.t?t:t+' — '+SITE}
  /* route: 'home', 'show', 'articles/<slug>', 'articles/category/<cat>', 'articles/page/2' ... */
  function info(route){
    var parts=String(route||'home').split('/'),pg=PAGES[parts[0]]?parts[0]:'home',P=w.KG_POSTS||[];
    var r={page:pg,title:full(PAGES[pg].t),desc:PAGES[pg].d,img:'assets/share/'+pg+'.jpg',noindex:!!PAGES[pg].noindex};
    if(pg!=='articles'||parts.length<2)return r;
    var rest=parts.slice(1),label='',n=1;
    if(rest[0]==='category'&&rest[1]){
      P.some(function(p){return p.cats.some(function(c){if(slug(c)===rest[1]){label=c;return true}})});
      rest=rest.slice(2);
    }
    if(rest[0]==='page'&&+rest[1]>0){n=+rest[1];rest=rest.slice(2)}
    if(rest[0]){
      var p=P.filter(function(x){return x.slug===rest[0]})[0];
      if(p)return {page:pg,post:p,title:full(p.title),desc:cut(p.excerpt),img:'assets/share/post-'+p.slug+'.jpg',noindex:false};
    }
    if(label){r.title=full('Articles: '+label);r.desc='Articles on '+label.toLowerCase()+' by Kerushan Govender.'}
    if(n>1)r.title=full((label?'Articles: '+label:'Articles')+' (page '+n+')');
    return r;
  }
  w.KG_META={site:SITE,pages:PAGES,info:info,slug:slug};
})(window);
