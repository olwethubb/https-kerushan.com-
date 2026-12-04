/* Online Show: episode accordion (one open at a time, first one open on load) */
(function(){
  var rows=document.querySelectorAll('#p-show .acc-r');if(!rows.length)return;
  function set(row,on,instant){
    var p=row.querySelector('.acc-p');
    row.classList.toggle('on',on);row.querySelector('.acc-b').setAttribute('aria-expanded',on);
    if(instant){p.style.maxHeight=on?'none':'0px';return}
    if(on){p.style.maxHeight=p.scrollHeight+'px'}
    else{p.style.maxHeight=p.scrollHeight+'px';void p.offsetHeight;p.style.maxHeight='0px'}
  }
  rows.forEach(function(row){
    var p=row.querySelector('.acc-p');
    p.addEventListener('transitionend',function(){if(row.classList.contains('on'))p.style.maxHeight='none'});
    row.querySelector('.acc-b').addEventListener('click',function(){
      var on=!row.classList.contains('on');
      rows.forEach(function(x){if(x!==row&&x.classList.contains('on'))set(x,false)});
      set(row,on);
    });
  });
  set(rows[0],true,true);
})();
