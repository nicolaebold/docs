/* SO – site.js: tab-uri, blocuri de cod cu copiere, salvare locală, liste bifabile, glosar, răspunsuri ascunse */
(function(){
  function store(){try{return window.localStorage}catch(e){return null}}
  var S=store(), page=location.pathname.split('/').pop()||'index.html';
  function get(k,d){try{var v=S&&S.getItem(k);return v===null||v===undefined?d:v}catch(e){return d}}
  function set(k,v){try{S&&S.setItem(k,v)}catch(e){}}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* ---- tab-uri (nestabile): <div class="tabset"><ul class="tabs"><li><button data-t="id">..</li></ul> <div class="pane" id="id"> ---- */
  function initTabs(root,depth){
    $$(':scope > .tabs',root).forEach(function(bar){
      var btns=$$('button[data-t]',bar), panes=btns.map(function(b){return document.getElementById(b.dataset.t)});
      function show(id,noHash){
        btns.forEach(function(b,i){var on=b.dataset.t===id;b.setAttribute('aria-selected',on);panes[i].classList.toggle('on',on)});
        if(!noHash&&depth===0)history.replaceState(null,'','#'+id);
        if(depth===0)set('so:'+page+':tab',id);
      }
      btns.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.t)})});
      var h=location.hash.slice(1),start=null;
      if(depth===0){
        // #id poate indica un tab principal sau un sub-tab (deschidem părintele)
        var target=h&&document.getElementById(h);
        if(target){var p=target.closest('.pane');
          btns.forEach(function(b,i){if(b.dataset.t===h||panes[i].contains(target))start=b.dataset.t});
          if(start&&target.classList.contains('pane')&&target.parentNode.closest('.pane')){/* subtab */}
        }
        if(!start)start=get('so:'+page+':tab',null);
      }
      if(!start||!document.getElementById(start))start=btns[0].dataset.t;
      show(start,true);
      panes.forEach(function(p){initTabs(p,depth+1)});
    });
    if(depth===0&&location.hash){
      var t=document.getElementById(location.hash.slice(1));
      if(t&&t.classList.contains('pane')){var b=$('button[data-t="'+t.id+'"]');if(b)b.click()}
    }
  }
  $$('.tabset').forEach(function(ts){initTabs(ts.parentNode===document.body?ts:ts,0)});
  // permite acces la sub-tab din exterior (#id)
  window.addEventListener('hashchange',function(){var t=document.getElementById(location.hash.slice(1));if(t&&t.classList.contains('pane')){var b=$('button[data-t="'+t.id+'"]');if(b)b.click()}});

  /* ---- blocuri de cod: titlu cu limbajul + copiere ---- */
  $$('pre').forEach(function(pre){
    var t=pre.textContent,lang=pre.dataset.lang;
    if(!lang){
      if(pre.classList.contains('sh'))lang='Bash';else if(pre.classList.contains('trace'))lang='strace · exemplu de ieșire';else if(pre.classList.contains('c'))lang='C';else if(pre.classList.contains('java'))lang='Java';
      
      else if(/[|`]--/.test(t))lang='Structură de fișiere';
      else lang='Text';
    }
    var w=document.createElement('div');w.className='code';
    var h=document.createElement('div');h.className='codehead';
    var l=document.createElement('span');l.textContent=lang;
    var b=document.createElement('button');b.className='copy';b.type='button';b.textContent='Copiază';
    b.addEventListener('click',function(){if(navigator.clipboard)navigator.clipboard.writeText(pre.textContent).then(function(){b.textContent='Copiat';setTimeout(function(){b.textContent='Copiază'},1200)},function(){})});
    h.appendChild(l);h.appendChild(b);pre.parentNode.insertBefore(w,pre);w.appendChild(h);w.appendChild(pre);
  });
  /* ---- tabele de completat + liste bifabile ---- */
  $$('table.fill').forEach(function(t,ti){$$('td[contenteditable]',t).forEach(function(td,ci){
    var k='so:'+page+':t'+ti+':c'+ci,v=get(k,'');if(v)td.textContent=v;td.addEventListener('input',function(){set(k,td.textContent)})})});
  $$('ul.check').forEach(function(ul,ui){$$('li',ul).forEach(function(li,i){
    var k='so:'+page+':chk'+ui+'-'+i,cb=document.createElement('input');cb.type='checkbox';cb.checked=get(k,'')==='1';
    cb.addEventListener('change',function(){set(k,cb.checked?'1':'0')});li.insertBefore(cb,li.firstChild);li.style.listStyle='none';li.style.marginLeft='-1.2em'})});
  /* ---- glosar: filtru ---- */
  var f=$('input.filter');if(f)f.addEventListener('input',function(){var q=f.value.toLowerCase();$$('#glosar-t tr').forEach(function(tr,i){if(i)tr.style.display=tr.textContent.toLowerCase().indexOf(q)>=0?'':'none'})});
  /* ---- întrebări cu răspuns ascuns ---- */
  $$('.quiz .rev').forEach(function(b){b.addEventListener('click',function(){var a=b.parentNode.querySelector('.ans');a.classList.toggle('on');b.textContent=a.classList.contains('on')?'Ascunde răspunsul':'Arată răspunsul'})});
  /* ---- stare „terminat” pentru aplicații (bară laterală) ---- */
  $$('.side li[data-app]').forEach(function(li){if(get('so:done:'+li.dataset.app,'')==='1')li.classList.add('done')});
  var dn=$('#markdone');if(dn){var id=dn.dataset.app;dn.checked=get('so:done:'+id,'')==='1';dn.addEventListener('change',function(){set('so:done:'+id,dn.checked?'1':'0');var li=$('.side li[data-app="'+id+'"]');if(li)li.classList.toggle('done',dn.checked)})}

})();
