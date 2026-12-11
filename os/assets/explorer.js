/* SO – explorator de redirecționare (model didactic, NU un shell real) */
(function(){
  var root=document.getElementById('rx');if(!root)return;
  var SC={
    echo:{cmd:'echo "Salut"',out:'Salut',err:''},
    ls:{cmd:'ls fisier-existent.txt fisier-inexistent.txt',out:'fisier-existent.txt',err:"ls: cannot access 'fisier-inexistent.txt': No such file or directory"},
    cat:{cmd:'cat fisier-inexistent.txt',out:'',err:'cat: fisier-inexistent.txt: No such file or directory'}
  };
  var $=function(id){return document.getElementById(id)};
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function compute(){
    var s=SC[$('rx-sc').value],o1=$('rx-o1').value,o2=$('rx-o2').value;
    var cmd=s.cmd,dest1='terminal',dest2='terminal',files={'rezultat.txt':'(inițial: o linie veche „vechi”)','erori.txt':'(nu există încă)'};
    var rez=null,eri=null,term=[];
    var oldRez='vechi';
    if(o1==='w'){cmd+=' > rezultat.txt';dest1='rezultat.txt';rez=[]}
    if(o1==='a'){cmd+=' >> rezultat.txt';dest1='rezultat.txt (append)';rez=[oldRez]}
    if(o1==='n'){cmd+=' > /dev/null';dest1='/dev/null'}
    if(o2==='f'){cmd+=' 2> erori.txt';dest2='erori.txt';eri=[]}
    if(o2==='n'){cmd+=' 2> /dev/null';dest2='/dev/null'}
    if(o2==='d'){cmd+=' 2>&1';dest2='aceeași destinație ca FD 1 ('+dest1+')'}
    function put(dest,text){if(!text)return;
      if(dest==='terminal')term.push(text);
      else if(dest.indexOf('rezultat.txt')===0)rez.push(text);
      else if(dest==='erori.txt')eri.push(text)}
    var d2=(o2==='d')?dest1:dest2;
    put(dest1,s.out);put(d2,s.err);
    var h='<p><b>Comanda construită:</b></p><pre data-lang="Bash"><code>$ '+esc(cmd)+'</code></pre>';
    h+='<table><tr><th>FD</th><th>Rol</th><th>Destinație în acest experiment</th></tr>'+
       '<tr><td>0</td><td>stdin</td><td>terminal</td></tr>'+
       '<tr><td>1</td><td>stdout</td><td>'+esc(dest1)+'</td></tr>'+
       '<tr><td>2</td><td>stderr</td><td>'+esc(dest2)+'</td></tr></table>';
    h+='<p><b>Ce apare în terminal:</b></p><div class="term">'+(term.length?esc(term.join('\n')):'<span class="mm">(nimic)</span>')+'</div>';
    h+='<p><b>Fișiere:</b></p><ul>';
    h+='<li><code>rezultat.txt</code>: '+(rez===null?'neatins':(rez.length?'<code>'+esc(rez.join(' | '))+'</code> <span class="hint">(linii separate prin |)</span>':'creat/trunchiat, gol'))+'</li>';
    h+='<li><code>erori.txt</code>: '+(eri===null?'neatins':(eri.length?'<code>'+esc(eri.join(' | '))+'</code>':'creat/trunchiat, gol'))+'</li></ul>';
    if(s.err&&o2==='t'&&o1!=='t')h+='<div class="callout"><b>Observă:</b> mesajul de pe stderr a rămas în terminal. Operatorul <code>&gt;</code> a mutat doar FD 1.</div>';
    $('rx-out').innerHTML=h;
  }
  $('rx-run').addEventListener('click',compute);
  $('rx-reset').addEventListener('click',function(){$('rx-sc').value='ls';$('rx-o1').value='t';$('rx-o2').value='t';$('rx-pred').value='';$('rx-out').innerHTML='<p class="hint">Scrie mai întâi o predicție, apoi apasă „Rulează modelul”.</p>'});
})();
