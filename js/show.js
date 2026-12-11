/* Online Show: seasons and episodes open and close on click.
   On load only Season 1 is open, with its first episode open; Seasons 2 and 3 stay closed. */
(function(){
  var seasons=document.querySelectorAll('#p-show .acc-s');if(!seasons.length)return;
  var rows=document.querySelectorAll('#p-show .acc-r');
  // max-height slide; when open it ends on 'none' so content inside can grow
  function slide(p,on,instant){
    if(instant){p.style.maxHeight=on?'none':'0px';return}
    if(on){p.style.maxHeight=p.scrollHeight+'px'}
    else{p.style.maxHeight=p.scrollHeight+'px';void p.offsetHeight;p.style.maxHeight='0px'}
  }
  function keepOpen(el,p){p.addEventListener('transitionend',function(e){if(e.target===p&&el.classList.contains('on'))p.style.maxHeight='none'})}

  // seasons: the heading becomes a button, the episodes go in a panel under it
  seasons.forEach(function(s,i){
    var h=s.querySelector('.acc-sh'),b=document.createElement('button'),p=document.createElement('div');
    b.type='button';b.className='acc-sb';b.innerHTML=h.innerHTML+'<i class="acc-i" aria-hidden="true"></i>';
    h.innerHTML='';h.appendChild(b);
    p.className='acc-sp';
    [].slice.call(s.querySelectorAll('.acc-r')).forEach(function(r){p.appendChild(r)});
    s.appendChild(p);keepOpen(s,p);
    function set(on,instant){s.classList.toggle('on',on);b.setAttribute('aria-expanded',on);slide(p,on,instant)}
    b.addEventListener('click',function(){set(!s.classList.contains('on'))});
    set(i===0,true);
  });

  // episodes: one open at a time
  function setRow(row,on,instant){
    row.classList.toggle('on',on);row.querySelector('.acc-b').setAttribute('aria-expanded',on);
    slide(row.querySelector('.acc-p'),on,instant);
  }
  rows.forEach(function(row){
    keepOpen(row,row.querySelector('.acc-p'));
    row.querySelector('.acc-b').addEventListener('click',function(){
      var on=!row.classList.contains('on');
      rows.forEach(function(x){if(x!==row&&x.classList.contains('on'))setRow(x,false)});
      setRow(row,on);
    });
  });
  setRow(rows[0],true,true);
})();
