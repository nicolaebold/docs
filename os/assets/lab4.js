/* Lab 4: simulator didactic local, evidențiere sintactică, navigare. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Un tokenizer minimal, fără biblioteci externe: HTML-ul din cod este escap-at înainte de colorare. */
function highlight(raw,lang){
 const js=lang==='Java',c=lang==='C',bash=lang==='Bash'; if(!(js||c||bash))return esc(raw);
 const keywords=new Set((bash?'if then else fi for in do done while case esac function select until return export local': 'if else for while do switch case break continue return new class public private protected static final void int long double float boolean char short byte String extends implements import package try catch throw throws true false null this super synchronized instanceof const struct typedef unsigned signed include').split(' '));
 const types=new Set('String Thread Process Queue List ArrayList PriorityQueue Deque ArrayDeque LinkedList Integer Comparator Request pid_t size_t'.split(' '));
 let out='',i=0;
 function span(cl,x){out+='<span class="hl-'+cl+'">'+esc(x)+'</span>'}
 while(i<raw.length){let z=raw.slice(i),m;
  if((bash||c||js)&&z[0]==='#' && (bash||z.startsWith('#include'))){m=z.match(/^[^\n]*/)[0];span(bash?'comment':'key',m);i+=m.length;continue}
  if((c||js)&&z.startsWith('//')){m=z.match(/^[^\n]*/)[0];span('comment',m);i+=m.length;continue}
  if((c||js)&&z.startsWith('/*')){let end=z.indexOf('*/');m=z.slice(0,end>=0?end+2:z.length);span('comment',m);i+=m.length;continue}
  if(z[0]==='"'||z[0]==="'"){let quote=z[0],j=1;while(j<z.length){if(z[j]==='\\'){j+=2;continue}if(z[j]===quote){j++;break}j++}span('string',z.slice(0,j));i+=j;continue}
  m=z.match(/^\b\d+(?:\.\d+)?\b/);if(m){span('num',m[0]);i+=m[0].length;continue}
  m=z.match(/^[A-Za-z_][A-Za-z_0-9]*/);if(m){let word=m[0];if(keywords.has(word))span('key',word);else if(types.has(word))span('type',word);else if(/^\s*\(/.test(z.slice(word.length)))span('fn',word);else out+=esc(word);i+=word.length;continue}
  out+=esc(raw[i++]);
 }
 return out;
}
$$('code[data-lang]').forEach(code=>{let lang=code.dataset.lang.toLowerCase();let language=lang==='java'?'Java':lang==='bash'?'Bash':lang==='c'?'C':'Other';if(language!=='Other'){let raw=code.textContent;code.innerHTML=highlight(raw,language)}});
function activate(id){let target=document.getElementById(id);if(!target)return;let chain=[],p=target;while(p){if(p.classList&&p.classList.contains('pane'))chain.unshift(p);p=p.parentElement}chain.forEach(p=>{let bar=p.parentElement.querySelector(':scope > .tabs');let btn=bar&&$('button[data-t="'+p.id+'"]',bar);if(btn&&btn.getAttribute('aria-selected')!=='true')btn.click()});$$('.side a[href^="#"]').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id))}
$$('.side a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').slice(1);if(!document.getElementById(id))return;e.preventDefault();activate(id);history.replaceState(null,'','#'+id);scrollTo({top:0})}));
$$('a[href="#bazin"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();activate('bazin');history.replaceState(null,'','#bazin');scrollTo({top:0})}));
window.addEventListener('hashchange',()=>activate(location.hash.slice(1)));if(location.hash)activate(location.hash.slice(1));

const write=(id,txt)=>{let x=$('#'+id);if(x)x.innerHTML=txt};
const showSlots=(n,used)=>'<div class="slots">'+Array.from({length:n},(_,i)=>'<span class="slot '+(i<used?'used':'')+'">'+(i<used?'ocupat':'liber')+'</span>').join('')+'</div>';
// KC1: intercalare deterministă a două incrementări
{
const steps=[
 ['Start','Contor global C = 0; T1 și T2 trebuie fiecare să adauge 1.'],
 ['T1 citește','T1 citește C = 0 în variabila sa locală r1.'],
 ['T2 citește','T2 citește C = 0 în r2 înainte ca T1 să scrie.'],
 ['T1 calculează','T1 calculează r1 + 1 = 1.'],
 ['T2 calculează','T2 calculează r2 + 1 = 1.'],
 ['T1 scrie','T1 scrie C = 1.'],
 ['T2 scrie','T2 suprascrie C = 1: una dintre două actualizări s-a pierdut.'] ];
let i=0;function draw(){write('race-view','<p class="step">Pas '+(i+1)+'/'+steps.length+' · '+steps[i][0]+'</p><p>'+steps[i][1]+'</p><p><b>Valoare așteptată: 2 · observată: '+(i<5?'0':1)+'</b></p>');$('#race-next').disabled=i===steps.length-1}
$('#race-next').onclick=()=>{i=Math.min(i+1,steps.length-1);draw()};$('#race-reset').onclick=()=>{i=0;draw()};draw();}
// KC2: mutex FIFO model
{
let owner=null,q=[],msg='Mutex disponibil.';function draw(){write('mutex-view','<p><b>Deținător:</b> '+(owner||'niciunul')+'</p><p><b>Așteaptă:</b> '+(q.join(' → ')||'nimeni')+'</p><p>'+msg+'</p>')}
function ask(id){if(owner===id||q.includes(id)){msg=id+' a solicitat deja acces.'}else if(owner===null){owner=id;msg=id+' a obținut mutexul.'}else{q.push(id);msg=id+' a intrat în așteptare.'}draw()}
$('#mt1').onclick=()=>ask('T1');$('#mt2').onclick=()=>ask('T2');$('#mrel').onclick=()=>{if(owner===null){msg='Nu există deținător.'}else {let old=owner;owner=q.shift()||null;msg=old+' a eliberat mutexul.'+(owner?' Acum intră '+owner+'.':'')}draw()};$('#mrst').onclick=()=>{owner=null;q=[];msg='Resetat.';draw()};draw();}
// KC3: semafor; cererile sunt respinse didactic (nu thread-uri blocate reale)
{
let used=0,waiting=0,cap=3,msg='';function draw(){write('sem-view','<p><strong>Permise disponibile:</strong> '+(cap-used)+'/'+cap+' · <strong>Cereri în așteptare:</strong> '+waiting+'</p>'+showSlots(cap,used)+'<p>'+msg+'</p>')}
$('#sem-in').onclick=()=>{if(used<cap){used++;msg='O activitate a primit un permis.'}else{waiting++;msg='Niciun permis liber: solicitarea așteaptă.'}draw()};$('#sem-out').onclick=()=>{if(used>0){if(waiting>0){waiting--;msg='Un permis eliberat este acordat următoarei activități.'}else {used--;msg='Un permis a fost eliberat.'}}else msg='Nu există canale ocupate.';draw()};$('#sem-reset').onclick=()=>{cap=Math.min(8,Math.max(1,Number($('#sem-cap').value)||3));used=waiting=0;msg='Resetat.';draw()};$('#sem-cap').onchange=()=>$('#sem-reset').click();draw();}
// KC4: buffer circular conceptual
{
let buffer=[],cap=4,seq=1,msg='';function draw(){write('buf-view','<p><strong>Elemente:</strong> '+buffer.length+'/'+cap+'</p><div class="slots">'+Array.from({length:cap},(_,i)=>'<span class="slot '+(i<buffer.length?'used':'')+'">'+(i<buffer.length?'E'+buffer[i]:'liber')+'</span>').join('')+'</div><p>'+msg+'</p>')}
$('#buf-add').onclick=()=>{if(buffer.length===cap)msg='Buffer plin: producătorul ar trebui să aștepte.';else {buffer.push(seq++);msg='Producătorul a introdus un element.'}draw()};$('#buf-take').onclick=()=>{if(!buffer.length)msg='Buffer gol: consumatorul ar trebui să aștepte.';else msg='Consumatorul a extras E'+buffer.shift()+'.';draw()};$('#buf-reset').onclick=()=>{cap=Math.min(8,Math.max(1,Number($('#buf-cap').value)||4));buffer=[];seq=1;msg='Resetat.';draw()};$('#buf-cap').onchange=()=>$('#buf-reset').click();draw();}
// KC5: RAG with explicit directed allocation/request relationships
{
let i=0;const events=[
 ['Pornire','Două procese P1/P2 și două resurse R1/R2, câte o instanță fiecare.'],
 ['R1 este alocată lui P1','R1 → P1 (muchie de alocare).'],
 ['R2 este alocată lui P2','R1 → P1; R2 → P2.'],
 ['P1 solicită R2','R1 → P1 → R2 → P2. P1 așteaptă resursa deținută de P2.'],
 ['P2 solicită R1','R1 → P1 → R2 → P2 → R1. Există un ciclu: ambele procese așteaptă.'] ];
function draw(){write('rag-view','<p class="step">Pas '+(i+1)+'/5: '+events[i][0]+'</p><p>'+events[i][1]+'</p>'+(i===4?'<p><strong>Deadlock:</strong> condițiile de impas sunt îndeplinite pentru două resurse exclusive cu câte o instanță.</p>':''));$('#rag-next').disabled=i===4}
$('#rag-next').onclick=()=>{i=Math.min(4,i+1);draw()};$('#rag-reset').onclick=()=>{i=0;draw()};draw();}
// KC6: safety demonstration, one resource type. Total 6, allocation P1=1 P2=2 P3=1, available 2, remaining need 3,1,2.
{
const p=[{id:'P1',allocation:1,max:4},{id:'P2',allocation:2,max:3},{id:'P3',allocation:1,max:3}];let done=[],work=2;
function draw(){let available=p.filter(x=>!done.includes(x.id) && x.max-x.allocation<=work);let list='<div class="tw"><table><thead><tr><th>Proces</th><th>Allocation</th><th>Max</th><th>Need</th><th>Stare</th></tr></thead><tbody>'+p.map(x=>'<tr><td>'+x.id+'</td><td>'+x.allocation+'</td><td>'+x.max+'</td><td>'+(x.max-x.allocation)+'</td><td>'+(done.includes(x.id)?'finalizat':(x.max-x.allocation<=work?'poate termina':'așteaptă'))+'</td></tr>').join('')+'</tbody></table></div>';write('safe-view','<p><strong>Work = '+work+'</strong> · secvență: '+(done.join(' → ')||'–')+'</p>'+list+'<p>'+(done.length===3?'Stare sigură: toate procesele pot termina în ordinea indicată.':'Proces eligibil: '+(available.length?available[0].id:'niciunul')+'.')+'</p>');$('#safe-next').disabled=done.length===3}
$('#safe-next').onclick=()=>{let x=p.find(x=>!done.includes(x.id)&&x.max-x.allocation<=work);if(x){done.push(x.id);work+=x.allocation}draw()};$('#safe-reset').onclick=()=>{done=[];work=2;draw()};draw();}
// KC8: simplified access policy, not a fair scheduler
{
let readers=0,writer=false,waiting=0,msg='';function draw(){write('rw-view','<p><strong>Cititori activi:</strong> '+readers+' · <strong>Scriitor activ:</strong> '+(writer?'da':'nu')+' · <strong>Cereri blocate:</strong> '+waiting+'</p><p>'+msg+'</p>')}
$('#rw-read').onclick=()=>{if(writer){waiting++;msg='Cititorul așteaptă scriitorul.'}else {readers++;msg='Cititorul a intrat simultan cu ceilalți cititori.'}draw()};$('#rw-write').onclick=()=>{if(writer||readers){waiting++;msg='Scriitorul trebuie să aștepte exclusivitatea.'}else {writer=true;msg='Scriitorul are acces exclusiv.'}draw()};$('#rw-free').onclick=()=>{readers=0;writer=false;waiting=0;msg='Accesurile au fost încheiate. Solicitările în așteptare sunt resetate în această simulare simplificată.';draw()};draw();}

})();
/* Extensie vizuală KC – reprezentări conceptuale din SO Lab 4, fără biblioteci externe. */
(function () {
'use strict';
const byId=id=>document.getElementById(id);
const set=(id,html)=>{const e=byId(id);if(e)e.innerHTML=html;};
const txt=(id,value)=>{const e=byId(id);if(e)e.textContent=value;};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function wizard(id,descriptions){let i=0;const track=byId(id+'-track');const prev=byId(id+'-prev'),next=byId(id+'-next'),reset=byId(id+'-reset');if(!track||!prev||!next||!reset)return;
 function draw(){[...track.children].forEach((el,k)=>{el.classList.toggle('v-current',k===i);el.classList.toggle('v-past',k<i)});prev.disabled=i===0;next.disabled=i===descriptions.length-1;txt(id+'-status','Pas '+(i+1)+'/'+descriptions.length+' — '+descriptions[i]);}
 prev.onclick=()=>{i=Math.max(0,i-1);draw()};next.onclick=()=>{i=Math.min(descriptions.length-1,i+1);draw()};reset.onclick=()=>{i=0;draw()};draw();}
const shared=byId('v-shared');if(shared){function chosen(key){shared.querySelectorAll('.v-thread').forEach(e=>e.classList.toggle('v-active',key==='both'||e.dataset.name===key));shared.querySelectorAll('[data-thread]').forEach(e=>e.classList.toggle('go',e.dataset.thread===key));txt('v-shared-status',key==='both'?'Ambele thread-uri pot utiliza aceeași memorie. Registrele și stivele de apel proprii sunt distincte; accesul conflictual necesită coordonare.':'Thread-ul '+key+' citește sau modifică o dată comună, folosind propriul flux de execuție.');}shared.querySelectorAll('[data-thread]').forEach(e=>e.onclick=()=>chosen(e.dataset.thread));chosen('T1')}
// Intercalarea din KC: C pornește de la 5, fiecare thread vrea să incrementeze o singură dată.
{
const choice=byId('v-race-order'),next=byId('v-race-next'),prev=byId('v-race-prev'),reset=byId('v-race-reset');if(choice&&next&&prev&&reset){let i=0;
const lost=[['A','citește C=5',5,5,null],['B','citește C=5',5,5,5],['A','calculează 6',5,6,5],['B','calculează 6',5,6,6],['A','scrie 6',6,6,6],['B','scrie 6',6,6,6]],
safe=[['A','citește C=5',5,5,null],['A','calculează 6',5,6,null],['A','scrie 6',6,6,null],['B','citește C=6',6,6,6],['B','calculează 7',6,6,7],['B','scrie 7',7,6,7]];
function draw(){const steps=choice.value==='safe'?safe:lost;let a='—',b='—',v=5;for(let j=0;j<i;j++){const x=steps[j];v=x[2];if(x[0]==='A')a=x[1];else b=x[1];}txt('v-race-a',a);txt('v-race-b',b);txt('v-race-c',v);set('v-race-track',steps.map((x,j)=>'<span class="v-event '+(j<i?'done ':'')+(j===i-1?'now':'')+'" title="'+esc(x[1])+'">'+(j+1)+' · '+x[0]+' '+esc(x[1])+'</span>').join(''));
 txt('v-race-status',i===0?'La început, memoria comună conține C=5.':i<6?'Pas '+i+'/6: '+steps[i-1][0]+' — '+steps[i-1][1]+'. Valoarea comună este C='+v+'.':choice.value==='safe'?'Rezultat C=7: două incrementări fără actualizare pierdută. Această ordine este posibilă, dar fără sincronizare nu este garantată.':'Rezultat C=6, deși două incrementări ar trebui să ducă la C=7: o actualizare a fost pierdută.');prev.disabled=i===0;next.disabled=i===6;}
choice.onchange=()=>{i=0;draw()};next.onclick=()=>{i=Math.min(6,i+1);draw()};prev.onclick=()=>{i=Math.max(0,i-1);draw()};reset.onclick=()=>{i=0;draw()};draw()}}
wizard('v-critical',['Thread-ul lucrează în secțiunea independentă: nu are nevoie de acces exclusiv.','Solicită mutexul. Dacă este deținut, trebuie să aștepte.','Deține mutexul și execută regiunea critică. Un alt thread incompatibil nu poate intra simultan.','Eliberează mutexul și permite altui thread să intre.']);
wizard('v-wait',['Thread-ul execută cod cu mutexul deținut.','La așteptarea condiției, eliberează mutexul în mod atomic față de intrarea în așteptare.','Nu consumă CPU pentru o buclă activă de verificare.','Notificarea îl face eligibil să continue, dar nu îi dă automat mutexul.','După redobândirea mutexului, reverifică predicatul și poate continua.']);
wizard('v-dependency',['Bufferul este gol: consumatorul nu poate extrage un element.','Producătorul pregătește E1 în afara bufferului.','E1 este introdus; un consumator blocat poate fi notificat.','Consumatorul preia E1; apare un loc disponibil.']);
wizard('v-detection',['Identifică procesele blocate și resursele deținute sau solicitate.','Construiește relațiile de așteptare și alocare.','Verifică modelul pentru condiția de impas; nu orice așteptare este deadlock.','O posibilă recuperare: terminarea unei activități sau retragerea controlată a unei resurse, în funcție de sistem.','După intervenție, verifică faptul că activitățile rămase pot progresa.']);
// Masa cu cinci filozofi: aceeași analogie ca în KC, schimbarea fiecărui deținător vizibilă.
{
const svg=byId('v-philo-svg'),prev=byId('v-philo-prev'),next=byId('v-philo-next'),reset=byId('v-philo-reset');if(svg&&prev&&next&&reset){let i=0;const ns='http://www.w3.org/2000/svg';function node(tag,attrs,content){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(content!==undefined)e.textContent=content;return e;}function draw(){svg.replaceChildren();svg.appendChild(node('circle',{cx:210,cy:145,r:112,fill:'var(--bg2)',stroke:'var(--bd)','stroke-width':2}));for(let p=0;p<5;p++){const angle=(-90+p*72)*Math.PI/180,x=210+112*Math.cos(angle),y=145+112*Math.sin(angle),fx=210+76*Math.cos(angle+.55),fy=145+76*Math.sin(angle+.55);const owned=i>=1;let color=owned?'#20845a':'#8994a1';svg.appendChild(node('rect',{x:fx-13,y:fy-11,width:26,height:22,rx:5,fill:owned?'#dcf4e6':'#edf0f3',stroke:color,'stroke-width':2}));svg.appendChild(node('text',{x:fx,y:fy+4,'text-anchor':'middle',fill:'#263e34','font-size':12},'F'+(p+1)));svg.appendChild(node('circle',{cx:x,cy:y,r:23,fill:owned?'#dcecff':'#f2f5f8',stroke:owned?'#468ad2':'#798797','stroke-width':2}));svg.appendChild(node('text',{x,y:y+4,'text-anchor':'middle',fill:'#213a56','font-size':13,'font-weight':700},'P'+(p+1)));if(i===2){svg.appendChild(node('line',{x1:x,y1:y,x2:fx,y2:fy,stroke:'#a06412','stroke-width':2,'stroke-dasharray':'4 3'}));}}
prev.disabled=i===0;next.disabled=i===2;txt('v-philo-status',['Pas 1/3: toate furculițele sunt libere; toate cele cinci activități ar putea încerca să mănânce.','Pas 2/3: fiecare filozof deține furculița din stânga. Nu a terminat încă achiziția ambelor resurse.','Pas 3/3: fiecare solicită furculița din dreapta, deținută de vecin. Apare un ciclu de așteptare și niciunul nu poate progresa.'][i]);}
prev.onclick=()=>{i=Math.max(0,i-1);draw()};next.onclick=()=>{i=Math.min(2,i+1);draw()};reset.onclick=()=>{i=0;draw()};draw();}}
// RAG: un tip de resursă = o singură instanță, în exact scenariul din simulatorul KC.
{
const svg=byId('v-rag-svg'),next=byId('rag-next'),reset=byId('rag-reset');if(svg&&next&&reset){let i=0;const ns='http://www.w3.org/2000/svg';function add(tag,a,text){const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(a))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;svg.appendChild(n);return n;}
function draw(){svg.replaceChildren();const defs=add('defs',{}),marker=document.createElementNS(ns,'marker');for(const [k,v]of Object.entries({id:'v-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'}))marker.setAttribute(k,v);const path=document.createElementNS(ns,'path');path.setAttribute('d','M 0 0 L 10 5 L 0 10 z');path.setAttribute('fill','#477eb9');marker.appendChild(path);defs.appendChild(marker);
const pts={P1:[125,70],R2:[450,70],P2:[450,195],R1:[125,195]};const edges=[['R1','P1','alocare'],['R2','P2','alocare'],['P1','R2','cerere'],['P2','R1','cerere']];const count=[0,1,2,3,4][i];for(let j=0;j<count;j++){const [from,to,kind]=edges[j],a=pts[from],b=pts[to];const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;const r0=from[0]==='P'?29:27,r1=to[0]==='P'?32:29;add('line',{x1:a[0]+ux*r0,y1:a[1]+uy*r0,x2:b[0]-ux*r1,y2:b[1]-uy*r1,stroke:kind==='cerere'?'#b66d2d':'#477eb9','stroke-width':3,'marker-end':'url(#v-arrow)'});}
for(const [key,[x,y]]of Object.entries(pts)){const isProc=key[0]==='P';if(isProc)add('circle',{cx:x,cy:y,r:29,fill:'#e1edfc',stroke:'#477eb9','stroke-width':2});else add('rect',{x:x-27,y:y-25,width:54,height:50,rx:3,fill:'#fff0d6',stroke:'#b58745','stroke-width':2});add('text',{x,y:y+5,'text-anchor':'middle',fill:'#213a56','font-weight':700,'font-size':16},key)}
set('rag-view','<p><b>Pas '+(i+1)+'/5.</b> '+['Procesele P1, P2 și resursele exclusive R1, R2 sunt disponibile.','R1 este alocată lui P1.','Și R2 este alocată lui P2.','P1 solicită R2, deja deținută de P2.','P2 solicită R1, deținută de P1: în modelul cu câte o instanță, ciclul indică deadlock.'][i]+'</p>');next.disabled=i===4;}
next.onclick=()=>{i=Math.min(4,i+1);draw()};reset.onclick=()=>{i=0;draw()};draw();}}
// Algoritmul bancherului: exemplul complet cu 5 procese, 3 resurse din KC-ul revizuit.
{
const next=byId('safe-next'),reset=byId('safe-reset');if(next&&reset){const data=[{id:'P0',a:[0,1,0],m:[7,5,3]},{id:'P1',a:[2,0,0],m:[3,2,2]},{id:'P2',a:[3,0,2],m:[9,0,2]},{id:'P3',a:[2,1,1],m:[2,2,2]},{id:'P4',a:[0,0,2],m:[4,3,3]}],initial=[3,3,2];let work=[...initial],done=[],steps=[];const vector=a=>'('+a.join(', ')+')';const need=p=>p.m.map((v,j)=>v-p.a[j]);const eligible=p=>!done.includes(p.id)&&need(p).every((v,j)=>v<=work[j]);
function draw(){const options=data.filter(eligible);set('safe-view','<p><b>Work = '+vector(work)+'</b> · secvență: '+(done.join(' → ')||'—')+'</p><div class="tw"><table class="v-bank-table"><thead><tr><th>Proces</th><th>Allocation</th><th>Max</th><th>Need = Max − Allocation</th><th>Condiție Need ≤ Work</th></tr></thead><tbody>'+data.map(p=>'<tr class="'+(done.includes(p.id)?'v-done':eligible(p)?'v-eligible':'v-blocked')+'"><td><b>'+p.id+'</b></td><td>'+vector(p.a)+'</td><td>'+vector(p.m)+'</td><td>'+vector(need(p))+'</td><td>'+(done.includes(p.id)?'Finalizat':eligible(p)?'Da — poate termina':'Nu — trebuie să aștepte')+'</td></tr>').join('')+'</tbody></table></div><p class="v-interpret">'+(done.length===5?'Există o secvență sigură completă: '+done.join(' → ')+'.':options.length?'Alege un proces eligibil: '+options.map(p=>p.id).join(', ')+'.':'Nu există niciun proces eligibil; starea este nesigură pentru datele analizate.')+'</p>');set('v-safe-progress',steps.length?'<div class="v-trace"><b>Traseul alocărilor</b>'+steps.map(x=>'<div>'+x+'</div>').join('')+'</div>':'<p class="hint">Apasă «Pasul următor» pentru a construi o secvență sigură.</p>');next.disabled=done.length===5||!options.length;}
next.onclick=()=>{const p=data.find(eligible);if(!p)return;const before=[...work];work=work.map((v,j)=>v+p.a[j]);done.push(p.id);steps.push(esc(p.id)+' poate termina: '+vector(need(p))+' ≤ '+vector(before)+'; eliberează '+vector(p.a)+' → Work = '+vector(work));draw()};reset.onclick=()=>{work=[...initial];done=[];steps=[];draw()};draw();}}
// Vizualizări sincrone cu simulatorul mutex și readers/writers existente.
{
const lock=byId('v-lockroom');if(lock){let owner=null,queue=[];function draw(){lock.innerHTML='<div class="v-room"><b>Regiune critică</b><strong>'+(owner||'liberă')+'</strong><small>În interior: maximum 1 thread</small></div><div class="v-queue"><b>Coada de așteptare</b><span>'+(queue.join(' → ')||'nimeni')+'</span></div>';}
for(const [button,id]of [['mt1','T1'],['mt2','T2']]){const btn=byId(button);if(btn)btn.addEventListener('click',()=>{if(!owner)owner=id;else if(owner!==id&&!queue.includes(id))queue.push(id);draw()})}byId('mrel').addEventListener('click',()=>{owner=queue.shift()||null;draw()});byId('mrst').addEventListener('click',()=>{owner=null;queue=[];draw()});draw()}
const rw=byId('v-rw-graphic');if(rw){let reader=0,writer=false,waiting=0;function draw(){rw.innerHTML='<div class="v-room"><b>Document partajat</b><strong>'+(writer?'Scriere exclusivă':reader?reader+' cititor(i) activ(i)':'Disponibil')+'</strong><small>'+(waiting?'Cereri în așteptare: '+waiting:'Fără cereri blocate')+'</small></div>';}byId('rw-read').addEventListener('click',()=>{if(writer)waiting++;else reader++;draw()});byId('rw-write').addEventListener('click',()=>{if(reader||writer)waiting++;else writer=true;draw()});byId('rw-free').addEventListener('click',()=>{reader=0;writer=false;waiting=0;draw()});draw()}}
})();
/* KC3 – condițiile Coffman; KC4 – conservarea resurselor. */
(function(){'use strict';
const root=document.getElementById('v-coffman');if(root){const checks=[...root.querySelectorAll('input[type=checkbox]')];const status=document.getElementById('v-coffman-status');function draw(){const n=checks.filter(c=>c.checked).length;status.textContent=n===4?'Sunt prezente toate cele patru condiții necesare. Impasul este posibil, dar trebuie verificată existența efectivă a unui ciclu de așteptare fără progres.':'Sunt prezente '+n+' din 4 condiții. În modelul clasic, absența cel puțin uneia dintre condițiile necesare exclude deadlock-ul de acest tip.';}checks.forEach(c=>c.onchange=draw);draw();}
const slots=document.getElementById('v-resource-slots');if(slots){let allocated=4;function draw(){slots.innerHTML=Array.from({length:6},(_,i)=>'<span class="'+(i<allocated?'v-allocated':'v-available')+'">R'+(i+1)+'<small>'+(i<allocated?'alocată':'liberă')+'</small></span>').join('');document.getElementById('v-resource-status').textContent='Total = '+allocated+' alocate + '+(6-allocated)+' disponibile = 6 instanțe. Valoarea totală este invariantă.';document.getElementById('v-resource-add').disabled=allocated>=6;document.getElementById('v-resource-free').disabled=allocated<=0;}
document.getElementById('v-resource-add').onclick=()=>{allocated=Math.min(6,allocated+1);draw()};document.getElementById('v-resource-free').onclick=()=>{allocated=Math.max(0,allocated-1);draw()};document.getElementById('v-resource-reset').onclick=()=>{allocated=4;draw()};draw();}
})();
