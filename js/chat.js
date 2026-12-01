/* "Ask K" chatbot: same menu and answers as the bot on the old kerushan.com */
(function(){
  var R={
    "Age of Agency":['Learn how human decision-making and AI intersect.',[['📖 Explore the Book','#book']]],
    "AI for Leaders":['A tailored 8-module course for executives.',[['🎓 AI for Leaders Course','https://blacfox.academy/']]],
    "AI Board Briefing":['Kerushan helps boards understand AI.',[['🧠 AI Board Briefing','https://kerushan.com/ai-briefing-for-boards/']]],
    "Table Manners for Robots":['Hosted by Kerushan: tech and the workplace, with a bit of fun.',[['🍎 Apple Podcasts','https://podcasts.apple.com/za/podcast/table-manners-for-robots/id1521097656'],['🎵 Spotify','https://open.spotify.com/show/41PK5mNEBDmkDav0PpSSj1']]],
    "Articles and Blogs":['Kerushan’s insights on AI, leadership and sales.',[['📰 Articles','#articles']]],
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
      var ext=l[1].charAt(0)!=='#';
      return '<a class="kc-lk" href="'+l[1]+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+l[0]+'</a>';
    }).join(''));
    var b=document.createElement('button');b.className='kc-back';b.textContent='← Back to topics';b.onclick=start;m.appendChild(b);
    m.querySelectorAll('.kc-lk').forEach(function(a){if(a.getAttribute('href').charAt(0)==='#')a.addEventListener('click',close)});
  }
  function open(){root.classList.add('open');launch.setAttribute('aria-expanded','true');start()}
  function close(){root.classList.remove('open');launch.setAttribute('aria-expanded','false')}

  launch.onclick=function(){root.classList.contains('open')?close():open()};
  root.querySelector('.kc-x').onclick=close;
  window.addEventListener('hashchange',close);
  // fade the tab on phones once the hero has scrolled away (css handles the look)
  var hero=document.querySelector('#p-home .hero');
  function heroCheck(){root.classList.toggle('kc-hero',!hero||hero.getBoundingClientRect().bottom>innerHeight*0.35)}
  addEventListener('scroll',heroCheck,{passive:true});addEventListener('resize',heroCheck);addEventListener('hashchange',heroCheck);heroCheck();
  root.querySelector('.kc-rf').onclick=start;
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('open'))close()});
})();
