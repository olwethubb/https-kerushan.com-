/* "Ask K" chatbot: same menu and answers as the bot on the old kerushan.com */
(function(){
  var R={
    "Age of Agency":['Learn how human decision-making and AI intersect.',[['📖 Explore the Book','book/']]],
    "AI for Leaders":['A tailored 8-module course for executives.',[['🎓 AI for Leaders Course','https://blacfox.academy/']]],
    "AI Board Briefing":['Kerushan helps boards understand AI.',[['🧠 AI Board Briefing','https://kerushan.com/ai-briefing-for-boards/']]],
    "Table Manners for Robots":['Hosted by Kerushan: tech and the workplace, with a bit of fun.',[['🍎 Apple Podcasts','https://podcasts.apple.com/za/podcast/table-manners-for-robots/id1521097656'],['🎵 Spotify','https://open.spotify.com/show/41PK5mNEBDmkDav0PpSSj1']]],
    "Articles and Blogs":['Kerushan’s insights on AI, leadership and sales.',[['📰 Articles','articles/']]],
    "Book a Consultation":['Schedule a meeting:',[['🤝 Book Now','https://kerushan.com/book-a-meeting/']]],
    "Something Else":['Not listed? Send us your question:',[['✍️ Submit Query','https://kerushan.com/queries/']]]
  };

  var root=document.createElement('div');root.className='kc';
  root.innerHTML=
    '<div class="kc-win" id="kc-win" role="dialog" aria-label="Ask K chat">'+
      '<div class="kc-head"><h3>Hi, I’m K.</h3>'+
      '<button class="kc-rf" title="Restart chat" aria-label="Restart chat">⟳</button>'+
      '<button class="kc-x" aria-label="Close chat">✕</button></div>'+
      '<div class="kc-msgs" aria-live="polite"></div>'+
    '</div>'+
    '<button class="kc-launch" aria-expanded="false" aria-controls="kc-win" aria-label="Ask K"><span>Ask K</span></button>';
  document.body.appendChild(root);

  var m=root.querySelector('.kc-msgs'),launch=root.querySelector('.kc-launch'),title=root.querySelector('.kc-head h3');

  function bm(html){var e=document.createElement('div');e.className='kc-bm';e.innerHTML=html;m.appendChild(e)}
  function start(){
    m.innerHTML='';title.textContent='Hi, I’m K.';
    bm('I’m here to help you explore Kerushan’s resources and get in touch.');
    bm('What are you most interested in today?');
    var w=document.createElement('div');w.className='kc-opts';
    Object.keys(R).forEach(function(k,i){
      var b=document.createElement('button');b.className='kc-op';b.textContent=k;
      b.onclick=function(){pick(k)};w.appendChild(b);
      setTimeout(function(){b.classList.add('v')},60*i+80);
    });
    m.appendChild(w);m.scrollTop=0;
  }
  function pick(k){
    m.innerHTML='';title.textContent='';
    var u=document.createElement('div');u.className='kc-um';u.textContent=k;m.appendChild(u);
    bm(R[k][0]+'<br>'+R[k][1].map(function(l){
      var ext=/^https?:/.test(l[1]);
      return '<a class="kc-lk" href="'+l[1]+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+l[0]+'</a>';
    }).join(''));
    var b=document.createElement('button');b.className='kc-back';b.textContent='← Back to topics';b.onclick=start;m.appendChild(b);
    m.querySelectorAll('.kc-lk').forEach(function(a){if(!/^https?:/.test(a.getAttribute('href')))a.addEventListener('click',close)});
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
  root.querySelector('.kc-rf').onclick=start;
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
