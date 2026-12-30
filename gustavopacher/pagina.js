(function(){
function antigo(t){return new Promise(function(ok,no){var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();var f=false;try{f=document.execCommand('copy')}catch(e){}a.remove();f?ok():no()})}
function copiar(t){return navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t).catch(function(){return antigo(t)}):antigo(t)}
document.querySelectorAll('.botoes').forEach(function(d){
 var u=d.dataset.url,t=d.dataset.titulo,c=d.querySelector('[data-copiar]'),m=d.querySelector('[data-mais]'),r=c.querySelector('span'),z;
 c.addEventListener('click',function(){copiar(u).then(function(){r.textContent='Link copiado';c.classList.add('ok');clearTimeout(z);z=setTimeout(function(){r.textContent='Copiar link';c.classList.remove('ok')},2500)},function(){prompt('Copie o link:',u)})});
 if(navigator.share){m.hidden=false;m.addEventListener('click',function(){navigator.share({title:t,text:t,url:u}).catch(function(){})})}
});
document.querySelectorAll('.teste').forEach(function(q){
 var k='lista:'+q.id,c=[].slice.call(q.querySelectorAll('input')),f=q.querySelector('.fim'),l=q.querySelector('.limpar'),s=[];
 try{s=JSON.parse(localStorage.getItem(k))||[]}catch(e){}
 c.forEach(function(x,i){x.checked=s.indexOf(i)>-1});
 function pinta(){var n=c.filter(function(x){return x.checked}).length;l.hidden=!n;f.textContent=!n?'As marcas ficam só neste aparelho.':n===c.length?'Tudo marcado. Leve esta lista para a conversa com um advogado da sua confiança.':n+' de '+c.length+' marcados. As marcas ficam só neste aparelho.'}
 function guarda(){try{localStorage.setItem(k,JSON.stringify(c.map(function(x,i){return x.checked?i:-1}).filter(function(i){return i>-1})))}catch(e){}pinta()}
 q.addEventListener('change',guarda);l.addEventListener('click',function(){c.forEach(function(x){x.checked=false});guarda();c[0].focus()});pinta();
});
var s=document.getElementById('todos');
if(s){
 var fs=[].slice.call(s.querySelectorAll('.formatos button')),vs=[].slice.call(s.querySelectorAll('.vistas button')),filas=s.querySelector('.filas'),grade=s.querySelector('.grade'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function medir(){s.querySelectorAll('.fila').forEach(function(f){var u=f.querySelector('ul'),b=f.querySelectorAll('.setas button'),c=u.scrollWidth<=u.clientWidth+4;f.querySelector('.setas').hidden=c;b[0].disabled=u.scrollLeft<4;b[1].disabled=u.scrollLeft+u.clientWidth>=u.scrollWidth-4})}
 function ver(v){s.dataset.vista=v;vs.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.v===v)});medir()}
 vs.forEach(function(b){b.addEventListener('click',function(){ver(b.dataset.v);try{localStorage.setItem('vista',b.dataset.v)}catch(e){}})});
 fs.forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.f,t=k==='tudo';fs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});filas.hidden=!t;grade.hidden=t;
  s.querySelectorAll('.grade li,.listagem li').forEach(function(l){l.hidden=!t&&l.dataset.f!==k});
  s.querySelectorAll('.grupo').forEach(function(g){g.hidden=!g.querySelector('li:not([hidden])')});medir()})});
 s.querySelectorAll('.fila').forEach(function(f){var u=f.querySelector('ul');u.addEventListener('scroll',medir,{passive:true});f.querySelectorAll('.setas button').forEach(function(b){b.addEventListener('click',function(){u.scrollBy({left:b.dataset.d*u.clientWidth*.7,behavior:calmo?'auto':'smooth'})})})});
 addEventListener('resize',medir);var g;try{g=localStorage.getItem('vista')}catch(e){}ver(g==='lista'?'lista':'mosaico');
}
document.querySelectorAll('.ed[data-fim]').forEach(function(x){var f=new Date(x.dataset.fim),h=new Date(),s=x.querySelector('.falta');
 if(h>=f){x.classList.add('fechou');s.textContent='Prazo encerrado. Veja se foi prorrogado';return}
 function dia(d){return Date.parse(d.toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))}
 var n=Math.round((dia(f)-dia(h))/864e5);s.textContent=n===0?'Termina hoje':n===1?'Falta 1 dia':'Faltam '+n+' dias'});
var ch=document.querySelector('.chips');
if(ch){ch.hidden=false;var bs=[].slice.call(ch.querySelectorAll('button')),ac=[].slice.call(document.querySelectorAll('.gac .ac')),av=document.querySelector('.achou');
 bs.forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.t,n=0;bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  ac.forEach(function(x){x.hidden=!!k&&x.dataset.tem!==k;if(!x.hidden)n++});
  document.querySelectorAll('.gac').forEach(function(g){g.hidden=!g.querySelector('.ac:not([hidden])')});
  av.textContent=k?(n===1?'1 acordo':n+' acordos')+' com essa característica.':''})})}
var a=window.ANCORAS;if(a&&a[location.hash.slice(1)])location.replace(a[location.hash.slice(1)]);
})();
