/* "Ask K" chatbot: same menu and answers as the bot on the old kerushan.com */
(function(){
  // topic: [animated emoji (assets/images/chat/*.webp, Google Noto, loaded only when the chat opens), tile description, answer text, links, card title, card image, card subtitle]
  var R={
    "Age of Agency":['books','The book on humans and AI','Learn how human decision-making and AI intersect.',[['📖 Explore the Book','ageofagency/']],'Age of Agency: Rise with AI','assets/images/book-mockup.webp','The book by Kerushan Govender'],
    "AI for Leaders":['cap','8-module course for executives','A tailored 8-module course for executives.',[['🎓 AI for Leaders Course','https://blacfox.academy/']]],
    "AI Board Briefing":['brain','Help your board understand AI','Kerushan helps boards understand AI.',[['🧠 AI Board Briefing','ai-briefing-for-boards/']]],
    "Table Manners for Robots":['robot','The podcast: tech and the workplace','Hosted by Kerushan: tech and the workplace, with a bit of fun.',[['🍎 Apple Podcasts','https://podcasts.apple.com/za/podcast/table-manners-for-robots/id1521097656'],['🎵 Spotify','https://open.spotify.com/show/41PK5mNEBDmkDav0PpSSj1']]],
    "Articles and Blogs":['pencil','Insights on AI, leadership and sales','Kerushan’s insights on AI, leadership and sales.',[['📰 Articles','articles/']]],
    "Book a Consultation":['handshake','Schedule a meeting','Schedule a meeting:',[['🤝 Book Now','book-a-meeting/']]],
    "Something Else":['thinking','Send us your question','Not listed? Send us your question:',[['✍️ Submit Query','queries/']]]
  };

  var root=document.createElement('div');root.className='kc';
  root.innerHTML=
    '<div class="kc-win" id="kc-win" role="dialog" aria-label="Ask K chat">'+
      '<div class="kc-head"><span class="kc-av" aria-hidden="true">K</span>'+
      '<div class="kc-tt"><h3>Hi, I’m K.</h3><small>Kerushan’s assistant</small></div>'+
      '<button class="kc-x" aria-label="Close chat">✕</button></div>'+
      '<div class="kc-msgs" aria-live="polite"></div>'+
    '</div>'+
    '<button class="kc-launch" aria-expanded="false" aria-controls="kc-win" aria-label="Ask K"><span>Ask K</span></button>';
  document.body.appendChild(root);

  var m=root.querySelector('.kc-msgs'),launch=root.querySelector('.kc-launch');

  function el(tag,cls,txt){var e=document.createElement(tag);e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function ic(n){return '<img src="assets/images/chat/'+n+'.webp" alt="" width="34" height="34">'}
  function bm(txt){m.appendChild(el('p','kc-bm',txt))}
  function start(){
    m.innerHTML='';
    bm('I’m here to help you explore Kerushan’s resources and get in touch.');
    bm('What are you most interested in today?');
    var w=el('div','kc-opts');
    Object.keys(R).forEach(function(k,i){
      var b=el('button','kc-op');
      b.innerHTML='<i aria-hidden="true">'+ic(R[k][0])+'</i><span><b></b><small></small></span>';
      b.querySelector('b').textContent=k;b.querySelector('small').textContent=R[k][1];
      b.onclick=function(){pick(k)};w.appendChild(b);
      setTimeout(function(){b.classList.add('v')},50*i+80);
    });
    m.appendChild(w);m.scrollTop=0;
  }
  function pick(k){
    var r=R[k];m.innerHTML='';
    m.appendChild(el('div','kc-um',k));
    bm(r[2]);
    var c=el('div','kc-card');
    c.innerHTML=(r[5]?'<img class="kc-ci" src="'+r[5]+'" alt="">':'<i class="kc-ic" aria-hidden="true">'+ic(r[0])+'</i>')+
      '<div class="kc-cx"><b></b><small></small>'+r[3].map(function(l){
        var ext=/^https?:/.test(l[1]);
        return '<a class="kc-lk" href="'+l[1]+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+l[0]+'</a>';
      }).join('')+'</div>';
    c.querySelector('b').textContent=r[4]||k;c.querySelector('small').textContent=r[6]||r[1];
    m.appendChild(c);
    var b=el('button','kc-back','← Back to topics');b.onclick=start;m.appendChild(b);
    m.querySelectorAll('.kc-lk').forEach(function(a){if(!/^https?:/.test(a.getAttribute('href')))a.addEventListener('click',close)});
    m.scrollTop=0;
  }
  // phones/tablets: an orange "Ask K" pill in the top bar instead of the edge tab
  var actions=document.querySelector('.hd .actions'),burger=document.querySelector('.burger'),navBtn=null;
  if(actions){
    navBtn=document.createElement('button');navBtn.className='kc-nav';
    navBtn.setAttribute('aria-expanded','false');navBtn.setAttribute('aria-controls','kc-win');
    navBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>Ask K';
    actions.insertBefore(navBtn,actions.firstChild);
  }
  function setExp(v){launch.setAttribute('aria-expanded',v);if(navBtn)navBtn.setAttribute('aria-expanded',v)}
  function open(){
    if(document.body.classList.contains('menu-open')&&burger)burger.click();
    root.classList.add('open');setExp('true');start();
  }
  function close(){root.classList.remove('open');setExp('false')}
  function toggle(){root.classList.contains('open')?close():open()}

  launch.onclick=toggle;
  if(navBtn)navBtn.onclick=toggle;
  if(burger)burger.addEventListener('click',close);
  root.querySelector('.kc-x').onclick=close;
  window.addEventListener('kg:route',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('open'))close()});
  // click or tap anywhere outside the open chat closes it.
  // Capture phase: runs before the chat's own buttons re-render their content, so a click on
  // "Back to topics" or a topic still counts as inside even though that button is removed right after.
  var win=root.querySelector('.kc-win');
  document.addEventListener('click',function(e){
    if(!root.classList.contains('open'))return;
    var t=e.target;
    if(win.contains(t)||launch.contains(t)||(navBtn&&navBtn.contains(t)))return;
    close();
  },true);
})();
