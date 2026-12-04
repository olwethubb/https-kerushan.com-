/* Nav bar: an orange underline that glides to the current page, and to the link under the mouse */
(function(){
  var nav=document.getElementById('nav');if(!nav)return;
  var links=[].slice.call(nav.querySelectorAll('a')),hl=document.createElement('span');
  hl.className='nav-hl instant';hl.setAttribute('aria-hidden','true');nav.insertBefore(hl,nav.firstChild);
  function active(){return nav.querySelector('a.on')}
  function to(a){if(!a||!a.offsetWidth){hl.classList.remove('on');return}hl.style.left=a.offsetLeft+'px';hl.style.width=a.offsetWidth+'px';hl.classList.add('on')}
  function home(){to(active())}
  links.forEach(function(a){a.addEventListener('mouseenter',function(){to(a)});a.addEventListener('focus',function(){to(a)})});
  nav.addEventListener('mouseleave',home);nav.addEventListener('focusout',function(){setTimeout(function(){if(!nav.contains(document.activeElement))home()},0)});
  window.addEventListener('hashchange',function(){setTimeout(home,20)});
  window.addEventListener('resize',function(){hl.classList.add('instant');home();requestAnimationFrame(function(){hl.classList.remove('instant')})});
  function first(){home();requestAnimationFrame(function(){requestAnimationFrame(function(){hl.classList.remove('instant')})})}
  first();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){hl.classList.add('instant');first()});
})();
