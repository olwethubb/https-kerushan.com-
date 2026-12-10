/* "Ask K" chatbot: same menu and answers as the bot on the old kerushan.com */
(function(){
  // topic: [icon (see ICON below), tile description, page the tile opens]
  // each tile goes straight to its page, in the same tab
  var R={
    "Age of Agency":['book','The book on humans and AI','ageofagency/'],
    "AI for Leaders":['cap','8-module course for executives','https://blacfox.academy/'],
    "AI Board Briefing":['board','Help your board understand AI','ai-briefing-for-boards/'],
    "Table Manners for Robots":['mic','The podcast: tech and the workplace','online-show/'],
    "Articles and Blogs":['pen','Insights on AI, leadership and sales','articles/'],
    "Book a Consultation":['cal','Schedule a meeting','book-a-meeting/'],
    "Something Else":['ask','Send us your question','queries/']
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
  // orange line icons, same stroke as the "Ask K" speech bubble
  var S='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICON={
    book:'<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
    cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/><path d="M22 9v5"/>',
    board:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20l4-4 4 4"/><path d="M7 12l3-3 2 2 4-4"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
    pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    ask:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.5"/><path d="M12 15.5h.01"/>'
  };
  function ic(n){return S+ICON[n]+'</svg>'}
  function bm(txt){m.appendChild(el('p','kc-bm',txt))}
  function start(){
    m.innerHTML='';
    bm('I’m here to help you explore Kerushan’s resources and get in touch.');
    bm('What are you most interested in today?');
    var w=el('div','kc-opts');
    Object.keys(R).forEach(function(k,i){
      var b=el('a','kc-op');b.href=R[k][2];b.addEventListener('click',close);
      b.innerHTML='<i aria-hidden="true">'+ic(R[k][0])+'</i><span><b></b><small></small></span>';
      b.querySelector('b').textContent=k;b.querySelector('small').textContent=R[k][1];
      w.appendChild(b);
      setTimeout(function(){b.classList.add('v')},50*i+80);
    });
    m.appendChild(w);m.scrollTop=0;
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
  // Capture phase, so it runs before anything inside the chat reacts to the click.
  var win=root.querySelector('.kc-win');
  document.addEventListener('click',function(e){
    if(!root.classList.contains('open'))return;
    var t=e.target;
    if(win.contains(t)||launch.contains(t)||(navBtn&&navBtn.contains(t)))return;
    close();
  },true);
})();
