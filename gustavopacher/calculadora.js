/* Conta da calculadora de transação. Regras: Edital PGDAU 6/2026 (arts. 3º a 11), Edital 9/2026 e Lei 13.988/2020, art. 11. Conferidas em 30/12/2026. */
(function(g){
var FIM='2027-01-29T19:00:00-03:00';
// parte da dívida com um só prazo. ent: % de entrada; nE: parcelas da entrada; N: parcelas do saldo; teto: limite do desconto
function parte(X,p,o){
  var e=o.ent*X, resto=X-e, d=o.desc?Math.min((1-o.ent)*(X-p),o.teto*X):0;
  var nMin=o.prev?60-o.nE:o.N, nMax=(o.prev||o.semLongo)?60-o.nE:o.N;
  if(!o.desc) nMin=60-o.nE;
  return {entrada:e,saldoMin:resto-d,saldoMax:resto,nMin:nMin,nMax:nMax,parcMin:(resto-d)/nMin,parcMax:resto/nMax,
    vistaMin:X-(o.desc?Math.min(X-p,o.teto*X):0),vistaMax:X};
}
function calc(i){
  var r={editais:[],individual:null,avisos:[]},T=i.T,V=Math.min(i.V||0,T),semP=i.P==null;
  var peq=i.quem!=='geral',pv=i.quem==='pf'||i.quem==='mei'||i.quem==='me';
  var teto=peq||i.rj?.7:.65,P=semP?0:i.P;
  if(i.onde==='rfb'){r.avisos.push('rfb');return r}
  if(i.gar){
    if(i.data==='c')r.avisos.push('data');else if(T>45e6)r.avisos.push('limite');
    else r.editais.push({tipo:'garantida',linhas:[[.5,12],[.4,8],[.3,6]].map(function(x){return{ent:x[0],entrada:T*x[0],n:x[1],parcela:T*(1-x[0])/x[1]}}),total:T});
  }else if(i.data==='c')r.avisos.push('data');
  else{
    if(pv&&i.pv&&i.data!=='b'){
      var min=i.quem==='mei'?25:100;
      r.editais.push({tipo:'pequeno',vista:T*.5,entrada:T*.05,nE:5,linhas:[[7,.5],[12,.45],[30,.4],[55,.3]].map(function(x){
        var s=T*.95*(1-x[1]),n=Math.max(1,Math.min(x[0],Math.floor(s/min)));return{n:n,desc:x[1],saldo:s,parcela:s/n,total:T*.05+s}})});
    }
    if(T>45e6)r.avisos.push('limite');
    else{
      var irr=i.dificil||i.rj,o={ent:irr?.05:.06,nE:irr||peq?12:6,N:peq?133:irr?108:114,teto:teto,desc:irr||i.nota!=='ab',semLongo:!irr&&i.nota!=='cd'};
      var a=parte(T-V,P*(T-V)/T,o),b=V?parte(V,P*V/T,Object.assign({},o,{prev:true})):null,L=[a];if(b)L.push(b);
      function s(k){return L.reduce(function(t,x){return t+(x[k]||0)},0)}
      r.editais.push({tipo:irr?'dificil':'capacidade',semP:semP,desc:o.desc,teto:teto,entrada:s('entrada'),nE:o.nE,parcEntrada:s('entrada')/o.nE,
        totalMin:s('entrada')+s('saldoMin'),totalMax:s('entrada')+s('saldoMax'),vistaMin:s('vistaMin'),vistaMax:s('vistaMax'),
        parcMin:s('parcMin'),parcMax:s('parcMax'),nMin:V===T?b.nMin:a.nMin,nMax:V===T?b.nMax:a.nMax,nPrev:V&&V<T?b.nMin:0});
    }
  }
  var ind=T>10e6||i.rj||i.falida||(i.gar&&T>1e6)?'individual':T>1e6?'simplificada':null;
  if(ind)r.individual={tipo:ind,teto:teto,descMax:semP?teto*T:Math.min(T-P,teto*T),meses:peq?145:120,prev:V>0};
  return r;
}
function parecidos(L,i,tem){
  return L.map(function(a){var s=0;if(tem.indexOf(a.tem)>=0)s+=6;if(i.rj&&/recuperação judicial/.test(a.nome))s+=2;
    s-=/aditivo/.test(a.divida)?3:Math.abs(Math.log(a.v/Math.max(i.T,1)))/2;return{a:a,s:s}}).sort(function(x,y){return y.s-x.s}).slice(0,3).map(function(x){return x.a});
}
g.CalcTransacao={calc:calc,parecidos:parecidos};
if(typeof document==='undefined')return;
var f=document.getElementById('form-calc');if(!f)return;f.hidden=false;
var saida=document.getElementById('res-calc'),EX=JSON.parse(document.getElementById('dados-acordos').textContent),feito=false;
function din(v){return'R$\u00a0'+Math.round(v).toLocaleString('pt-BR')}
function faixa(a,b){return Math.round(a)===Math.round(b)?din(a):'de '+din(a)+' a '+din(b)}
function num(n){var d=f.elements[n].value.replace(/\D/g,'');return d===''?null:+d}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
['T','P','V'].forEach(function(n){f.elements[n].addEventListener('input',function(){var d=this.value.replace(/\D/g,'').slice(0,12);this.value=d?(+d).toLocaleString('pt-BR'):''})});
function mostra(){var q=f.elements.quem.value,ok=q==='pf'||q==='mei'||q==='me';document.getElementById('campo-pv').hidden=!ok}
f.elements.quem.addEventListener('change',mostra);mostra();
function linha(r,v,n){return'<div><dt>'+r+'</dt><dd>'+v+(n?'<small>'+n+'</small>':'')+'</dd></div>'}
function erro(n,t){var c=f.elements[n],p=document.getElementById('erro-'+n);p.textContent=t;c.setAttribute('aria-invalid',t?'true':'false');return!!t}
function roda(foca){
  var i={T:num('T'),P:num('P'),V:num('V')||0,quem:f.elements.quem.value,nota:f.elements.nota.value,onde:f.elements.onde.value,data:f.elements.data.value};
  ['rj','falida','dificil','gar','pv'].forEach(function(k){i[k]=f.elements[k].checked});if(i.falida)i.dificil=true;
  var e1=erro('T',!i.T?'Informe o total da dívida.':''),e2=erro('P',i.P!=null&&i.T&&i.P>i.T?'O imposto original não pode ser maior que o total.':''),e3=erro('V',i.T&&i.V>i.T?'A previdência não pode ser maior que o total.':'');
  if(e1||e2||e3){saida.hidden=true;if(foca)f.querySelector('[aria-invalid=true]').focus();return}
  var r=calc(i),h='',fechou=new Date()>=new Date(FIM);
  h+='<p class="estimativa"><b>Estimativa.</b> Tudo pode ser ajustado e depende da concordância da PGFN ou da Receita. Os valores não incluem a Selic, que corrige as parcelas.</p>';
  h+='<h3>Pelos editais</h3>';if(fechou&&r.editais.length)h+='<p class="alerta">O prazo destes editais terminou em 29/1/2027. Veja na PGFN se foi prorrogado.</p>';
  r.editais.forEach(function(x){
    if(x.tipo==='pequeno'){
      h+='<div class="rc"><p class="num">Edital '+(i.quem==='mei'&&i.T<=2e4?'9':'6')+'/2026</p><h4>Pequeno valor</h4><p class="grande">À vista: '+din(x.vista)+'</p><p>Ou entrada de '+din(x.entrada)+', em até 5 parcelas, e o saldo assim:</p><ul class="op">'+x.linhas.map(function(l){return'<li><b>'+l.n+(l.n>1?' parcelas':' parcela')+' de '+din(l.parcela)+'</b><span>'+Math.round(l.desc*100)+'% de desconto no saldo. Total: '+din(l.total)+'</span></li>'}).join('')+'</ul><p class="cond">Só para inscrição feita até 1º/10/2025, de até R$\u00a097.260 cada (60 salários mínimos de 2026).</p><a href="#edital-pequeno">Ver as regras</a></div>';
    }else if(x.tipo==='garantida'){
      h+='<div class="rc"><p class="num">Edital 6/2026</p><h4>Dívida com seguro garantia ou carta fiança</h4><p class="grande">Sem desconto: '+din(x.total)+'</p><ul class="op">'+x.linhas.map(function(l){return'<li><b>Entrada de '+din(l.entrada)+'</b><span>Mais '+l.n+' parcelas de '+din(l.parcela)+'</span></li>'}).join('')+'</ul><p class="cond">Para dívida inscrita até 3/7/2026.</p><a href="#edital-garantida">Ver as regras</a></div>';
    }else{
      var n=x.nMin===x.nMax?'Em até '+x.nMin+' parcelas':'Em até '+x.nMin+' parcelas, com o maior desconto, ou até '+x.nMax+', sem desconto';
      h+='<div class="rc"><p class="num">Edital 6/2026</p><h4>'+(x.tipo==='dificil'?'Dívida difícil de recuperar':'Conforme o que a empresa consegue pagar')+'</h4><p class="rot">Total estimado, parcelado</p><p class="grande">'+faixa(x.totalMin,x.totalMax)+'</p><dl>'+
       linha('Entrada',din(x.entrada),x.nE+' parcelas de '+din(x.parcEntrada))+linha('Depois da entrada',faixa(x.parcMin,x.parcMax)+' por mês',n+(x.nPrev?'; a parte da previdência acaba em '+x.nPrev:''))+linha('À vista',faixa(x.vistaMin,x.vistaMax),'Sem entrada')+'</dl><p class="cond">'+
       (!x.desc?'Com nota A ou B, não há desconto.':'O valor menor supõe o maior desconto que o edital permite. O maior supõe desconto zero. Quem define é a PGFN.')+(x.semP&&x.desc?' Como o imposto original não foi informado, usamos o teto de '+Math.round(x.teto*100)+'%. O desconto real pode ser bem menor.':'')+(i.data==='ns'?' Confirme a data: só vale para dívida inscrita até 3/7/2026.':'')+'</p><a href="#edital-'+(x.tipo==='dificil'?'dificil':'capacidade')+'">Ver as regras</a></div>';
    }});
  if(r.avisos.indexOf('rfb')>=0)h+='<p class="alerta">Estes editais são só para dívida ativa, na PGFN. Os da Receita tinham prazo até 30/12/2026. Veja na Receita se há edital novo.</p>';
  if(r.avisos.indexOf('data')>=0)h+='<p class="alerta">Dívida inscrita depois de 3/7/2026 não entra nestes editais. Vale acompanhar: as datas costumam mudar.</p>';
  if(r.avisos.indexOf('limite')>=0)h+='<p class="alerta">Acima de R$\u00a045 milhões, o edital não vale. O caminho é a proposta própria.</p>';
  if(r.individual){var d=r.individual,s=d.tipo==='simplificada';
    h+='<h3>Pela proposta própria</h3><div class="rc"><p class="num">Transação individual'+(s?' simplificada':'')+'</p><h4>A empresa propõe, e a PGFN decide</h4><p>Pelo que você informou, a empresa pode apresentar proposta. Aqui não há conta pronta: só os limites da lei.</p><dl>'+
     linha('Desconto máximo na lei',din(d.descMax),'Teto, não previsão')+linha('Prazo máximo','até '+d.meses+' meses',d.prev?'Previdência: até 60 meses':'')+(s?'':linha('Prejuízo fiscal','até 70% do saldo','Depois dos descontos, e só se a PGFN aceitar'))+'</dl><p><b>O que a empresa precisa apresentar:</b></p><ul class="req">'+
     (s?['Plano de pagamento, com entrada, parcelas e desconto pedido','Declaração de receita, para medir o que ela consegue pagar','Bens que podem servir de garantia','Documentos que provem o que foi dito']:['As causas da crise e o que ela consegue pagar','Plano para quitar a dívida','Lista de bens e direitos para garantia','Dados dos sócios e das empresas do grupo','Documentos que provem o que foi dito e as declarações exigidas']).map(function(t){return'<li>'+t+'</li>'}).join('')+'</ul><a href="#proposta">Ver as regras</a></div>'}
  var tem=[].filter.call(f.querySelectorAll('[name=tem]:checked'),function(){return true}).map(function(x){return x.value});
  h+='<h3>Acordos para conhecer</h3><p>'+(tem.length?'Escolhidos pelo que a empresa tem e pelo tamanho da dívida.':'Escolhidos pelo tamanho da dívida. Marque o que a empresa tem para aproximar mais.')+(i.T<5e6?' São dívidas bem maiores que a informada.':'')+' Mostram o que foi oferecido, não o que a sua empresa vai conseguir.</p><ul class="pare">'+
    parecidos(EX,i,tem).map(function(a){return'<li><a href="#'+a.id+'">'+esc(a.nome)+'</a><span>'+esc(a.regra)+'.</span><small>Dívida de '+esc(a.divida)+'. Prazo: '+esc(a.prazo)+'</small></li>'}).join('')+'</ul>';
  h+='<p class="fim-calc">Conteúdo didático. Nenhuma decisão deve se basear só nesta conta. Consulte um advogado especialista. A simulação oficial é feita no Regularize, da PGFN.</p>';
  saida.innerHTML=h;saida.hidden=false;feito=true;if(foca){saida.focus({preventScroll:true});saida.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
}
f.addEventListener('submit',function(e){e.preventDefault();roda(true)});
f.addEventListener('change',function(){if(feito)roda(false)});
saida.addEventListener('click',function(e){var a=e.target.closest('.pare a');if(a){var b=document.querySelector('.chips button');if(b)b.click()}});
})(typeof window==='undefined'?globalThis:window);
