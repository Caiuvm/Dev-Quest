// DEV QUEST — Eventos: cliques (ACT), formulários (FORMS) e teclado.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ eventos ============ */
function fErr(f,msg){const e=f.querySelector('[data-err]');if(e) e.textContent=msg;else toast(msg,'err');return false}
const int=(v,a,b)=>{const n=Math.round(+v);return Number.isFinite(n)&&String(v).trim()!==''&&n>=a&&n<=b?n:null};
const ACT={
 close:closeModal,
 quick:()=>quickModal(),
 back:()=>backToGame(),
 easeOff:()=>{S.ease=null;commit();toast('Ritmo normal restaurado. O plano foi refeito.')},
 skill:d=>skillModal(d.id),
 openLes:d=>{closeModal();go('trilha');setTimeout(()=>{openLesson(d.id);const el=[...document.querySelectorAll('details.les')].find(x=>x.open);if(el) el.scrollIntoView({block:'center'})},120)},
 evid:d=>evidModal(d.id),
 confirmOk:()=>{const fn=confirmBox.fn;closeModal();fn&&fn()},
 go:d=>go(d.v),
 start:d=>{closeModal();startMission(d.id)},
 complete:d=>completeModal(d.id),
 cant:d=>diffForm({missionId:d.id}),
 mission:d=>missionModal(d.id),
 retryM:d=>{const df=S.diffs.find(x=>x.missionId===d.id&&!x.resolved)||S.diffs.find(x=>x.missionId===d.id);closeModal();if(df) retryDiff(df.id);else toast('Registre a dificuldade primeiro.','err')},
 retryD:d=>retryDiff(d.id),
 resolveD:d=>{const x=S.diffs.find(y=>y.id===d.id);if(x){x.resolved=true;x.resolvedAt=Date.now();commit();toast('Dificuldade marcada como superada.')}},
 newDiff:()=>diffForm({}),
 lesDiff:d=>diffForm({lessonId:d.id}),
 cantBoss:d=>{const b=S.bosses.find(x=>x.id===d.id);diffForm({topic:b?.title||'Boss'})},
 newTask:d=>taskForm(d.date),
 delTask:d=>confirmBox('Excluir esta tarefa?','Excluir',()=>{S.missions=S.missions.filter(m=>m.id!==d.id);commit();toast('Tarefa excluída.')},true),
 bossWin:d=>{const b=S.bosses.find(x=>x.id===d.id);if(!b) return;confirmBox(`Você cumpriu todos os critérios do boss?<br><br>${b.criteria.map(c=>'• '+esc(c)).join('<br>')}`,'Sim, derrotar',()=>{
  if(b.status!=='active') return toast('Este boss não está ativo.','err');
  if(!b.steps.every(s=>s.done)) return toast('Marque todas as etapas primeiro.','err');
  b.status='done';b.doneAt=Date.now();const r=award('boss','b:'+b.id,b.title);if(b.special&&!S.titles.includes(b.special)) S.titles.push(b.special);
  S.lessons.filter(l=>l.phaseId===S.phases[b.pi]?.id&&l.practiceCount>0).forEach(l=>{l.project=true;addChallenge(l.tech,b.id)});
  const bo=streakBonus();commit();if(r){toast(ic('shield')+` Boss derrotado! <b>+${r.xp} XP</b> · <b>+${r.coins} moedas</b> · ${esc(b.special)}`,'gold');celebrate(r.xp,r.coins,Math.max(r.up,bo?.up||0),true)}})},
 bossSwap:d=>{const i=S.bosses.findIndex(x=>x.id===d.id);if(i<0) return;const o=S.bosses[i];const nb=makeBoss(o.month,!o.full);S.bosses[i]=nb;commit();toast('Boss ajustado para a versão '+(nb.full?'completa':'inicial')+'.')},
 calMode:d=>{cal.mode=d.m;render()},
 calToday:()=>{cal.date=today();render()},
 calMove:d=>{const n=+d.d;if(cal.mode==='mes'){const x=pd(cal.date);cal.date=ymd(new Date(x.getFullYear(),x.getMonth()+n,1))}else cal.date=addD(cal.date,n*(cal.mode==='semana'?7:1));render()},
 calDay:(d,el,e)=>{if(e.target.closest('.chip')) return;cal.date=d.d;cal.mode='dia';render()},
 addPhase:()=>openModal(`<h2>Nova fase</h2><form class="form" data-form="phase" style="margin-top:12px"><label class="f">Nome<input name="name" required maxlength="80" placeholder="Ex.: Fase 6 — Front-end com React"></label><div class="err" data-err></div><button class="btn pri">Criar fase</button></form>`),
 phEdit:d=>{const p=phase(d.id);openModal(`<h2>Renomear fase</h2><form class="form" data-form="phase" data-id="${p.id}" style="margin-top:12px"><label class="f">Nome<input name="name" required maxlength="80" value="${esc(p.name)}"></label><div class="err" data-err></div><button class="btn pri">Salvar</button></form>`)},
 phMove:d=>{const i=S.phases.findIndex(p=>p.id===d.id),j=i+ +d.d;if(i<0||j<0||j>=S.phases.length) return;[S.phases[i],S.phases[j]]=[S.phases[j],S.phases[i]];commit()},
 phDel:d=>{const p=phase(d.id),n=S.lessons.filter(l=>l.phaseId===d.id).length;confirmBox(`Excluir a fase “${esc(p.name)}”${n?` e seus ${n} conteúdos`:''}? O XP já ganho não muda.`,'Excluir fase',()=>{S.phases=S.phases.filter(x=>x.id!==d.id);S.lessons=S.lessons.filter(l=>l.phaseId!==d.id);commit();toast('Fase excluída.')},true)},
 lesNew:d=>lessonForm(null,d.id),
 lesEdit:d=>lessonForm(d.id),
 lesMove:d=>{const L=lesson(d.id);const same=S.lessons.map((l,i)=>[l,i]).filter(x=>x[0].phaseId===L.phaseId);const k=same.findIndex(x=>x[0]===L),o=same[k+ +d.d];if(!o) return;const a=same[k][1],b=o[1];[S.lessons[a],S.lessons[b]]=[S.lessons[b],S.lessons[a]];commit();openLesson(d.id)},
 lesDel:d=>{const L=lesson(d.id);confirmBox(`Excluir “${esc(L.title)}”? Missões futuras deste conteúdo serão replanejadas.`,'Excluir',()=>{S.lessons=S.lessons.filter(l=>l.id!==d.id);S.missions=S.missions.filter(m=>!(m.lessonId===d.id&&m.status==='pending'&&m.pinned&&m.kind!=='manual'));commit();toast('Conteúdo excluído.')},true)},
 lMaster:d=>{const L=lesson(d.id);if(!(L.practiceCount>=2&&L.project&&L.explain)) return toast('Ainda faltam critérios de domínio.','err');L.mastered=true;commit();openLesson(d.id);toast(ic('trophy')+' '+esc(L.title)+' dominado!','gold')},
 lUnmaster:d=>{const L=lesson(d.id);L.mastered=false;commit();openLesson(d.id)},
 buy:d=>{const it=S.shop.find(i=>i.id===d.id);if(!it) return;if(S.coins<it.price) return toast('Moedas insuficientes.','err');confirmBox(`Trocar <b>${it.price} moedas</b> por “${esc(it.name)}”?`,'Comprar',()=>{if(S.coins<it.price) return toast('Moedas insuficientes.','err');S.coins-=it.price;const p={id:uid(),itemId:it.id,name:it.name,price:it.price,at:Date.now(),status:'disponivel'};S.purchases.unshift(p);S.log.unshift({id:uid(),at:Date.now(),kind:'buy',ref:'p:'+p.id,label:'Compra: '+it.name,xp:0,coins:-it.price});commit();toast(ic('gift')+' Recompensa comprada e guardada para resgate.','gold')})},
 useP:d=>{const p=S.purchases.find(x=>x.id===d.id);if(!p||p.status!=='disponivel') return;p.status='usado';p.usedAt=Date.now();commit();toast('Aproveite! Recompensa marcada como utilizada.')},
 delItem:d=>{const it=S.shop.find(i=>i.id===d.id);confirmBox(`Remover “${esc(it.name)}” da loja? Compras já feitas continuam no histórico.`,'Remover',()=>{S.shop=S.shop.filter(i=>i.id!==d.id);commit()},true)},
 tpause:()=>{const t=S.timer;if(!t||!t.running) return;t.rem=tRem();t.running=false;save();render()},
 tresume:()=>{const t=S.timer;if(!t||t.running||t.rem<=0) return;t.since=Date.now();t.running=true;save();render()},
 tfinish:()=>{const t=S.timer;if(!t) return;const mid=t.missionId;const el=stopTimer(true);commit();toast(el>=30?'Sessão registrada: '+hm(el)+'.':'Sessão muito curta, não registrada.');const m=mById(mid);if(m&&m.status!=='done') completeModal(mid)},
 tdiscard:()=>confirmBox('Descartar o timer sem registrar o tempo?','Descartar',()=>{stopTimer(false);commit()},true),
 theme:d=>{S.theme=d.t;save();render()},
 export:()=>{const data=JSON.stringify(S,null,1),name='devquest-backup-'+today()+'.json';
  try{const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup baixado.')}
  catch(e){openModal(`<h2>Backup</h2><p class="small mute" style="margin:8px 0">Copie o texto abaixo e guarde em um arquivo .json.</p><textarea id="bk" style="min-height:240px" readonly>${esc(data)}</textarea><div class="acts"><button class="btn pri" data-act="copyJson">Copiar</button></div>`)}},
 authMode:d=>showAuth(d.m),
 authOpen:()=>showAuth('login'),
 playLocal:()=>{meta.mode='local';saveMeta();hideAuth();setSync('local');render()},
 syncNow:()=>{if(!navigator.onLine) return toast('Sem internet agora.','err');meta.dirty?flush():pullCloud()},
 history:()=>historyModal(),
 histRestore:d=>histRestore(d.id),
 logout:()=>logout(),
 copyJson:async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast('Dados copiados para a área de transferência.')}catch(e){const t=$('#bk');if(t){t.select();toast('Selecione e copie o texto manualmente.','err')}else{ACT.export()}}},
 addCommit:()=>{S.sched.commits.push({id:uid(),label:'Novo compromisso',days:[],start:'08:00',end:'09:00'});save();render()},
 delCommit:d=>{S.sched.commits.splice(+d.i,1);commit()},
 reset:()=>confirmBox('Apagar todo o progresso? XP, moedas, missões, compras e conquistas voltam ao início. Isso não pode ser desfeito.','Apagar tudo',()=>{S=fresh();S.updatedAt=Date.now();commit();toast('Progresso reiniciado.')},true)
};
function openLesson(id){const el=[...document.querySelectorAll('details.les')].find(x=>x.querySelector(`[data-id="${id}"]`));if(el) el.open=true}
function importObj(o){
 if(!o||typeof o!=='object'||!Array.isArray(o.lessons)||!Array.isArray(o.missions)||!o.player||typeof o.xp!=='number') throw new Error('Arquivo não parece um backup do DEV QUEST.');
 confirmBox('Substituir todos os dados atuais pelo backup?','Importar',async()=>{if(user) await addHistory(S,'before_import',S.updatedAt);S=migrate(o);S.updatedAt=Date.now();commit();toast(user?'Backup importado e enviado para a nuvem.':'Backup importado.')},true);
}
const FORMS={
 auth:(f,fd)=>authSubmit(f,fd),
 newpass:async(f,fd)=>{const p=String(fd.get('pass')||'');if(p.length<8) return fErr(f,'Use pelo menos 8 caracteres.');const {error}=await sb.auth.updateUser({password:p});if(error) return fErr(f,authErr(error));closeModal();toast('Senha atualizada.')},
 quick:(f,fd)=>{const t=+fd.get('t'),e=+fd.get('e'),l=+fd.get('l');if(![10,25,60].includes(t)||![1,2,3].includes(e)||![1,2,3].includes(l)) return fErr(f,'Escolha tempo, energia e dificuldade.');S.quick={t,e,l};closeModal();const m=quickPick(t,e,l);launch(m,Math.min(t,+m.minutes||t)*60,`Escolhida para ${t===60?'1 hora':t+' minutos'} com energia ${['','baixa','média','alta'][e]}.`)},
 evid:(f,fd)=>{const c=COMP.find(x=>x.id===f.dataset.id);if(!c) return;if(!compState(c).ok) return fErr(f,'Ainda faltam exercícios para esta competência.');if(c.ev.some((_,i)=>!fd.get('c'+i))) return fErr(f,'Confirme todos os critérios. Se algum ainda não funciona, termine o projeto e volte depois.');const u=String(fd.get('url')||'').trim(),n=String(fd.get('note')||'').trim();if(!safeUrl(u)) return fErr(f,'Informe um link que comece com https://');if(n.length<20) return fErr(f,'Explique em pelo menos 20 caracteres como você verificou.');S.comp[c.id]={at:Date.now(),url:u,note:n};closeModal();commit();toast(ic('trophy')+' Competência comprovada: <b>'+esc(c.n)+'</b>','gold')},
 complete:(f,fd)=>{if(!fd.get('ok')) return fErr(f,'Confirme que cumpriu o critério.');const mn=int(fd.get('min')||0,0,600);if(mn===null) return fErr(f,'Minutos entre 0 e 600.');closeModal();completeMission(f.dataset.id,!!fd.get('nohelp'),mn)},
 diff:(f,fd)=>{const reason=fd.get('reason');if(!reason) return fErr(f,'Escolha um motivo.');const mid=f.dataset.mission;const lid=fd.get('lesson')||'';if(!mid&&!lid&&!f.dataset.topic) return fErr(f,'Escolha o conteúdo.');closeModal();registerDiff({missionId:mid,lessonId:lid,reason,note:fd.get('note'),topic:f.dataset.topic||''})},
 resched:(f,fd)=>{const d=fd.get('date');if(!d||d<today()) return fErr(f,'Escolha hoje ou uma data futura.');const m=mById(f.dataset.id);if(!m) return;m.date=d;m.slot=-1;m.pinned=true;m.time=S.sched.days[dow(d)].on?S.sched.days[dow(d)].start:'';closeModal();commit();toast('Missão remarcada para '+fmtD(d)+(S.sched.days[dow(d)].on?'.':'. Atenção: é um dia de descanso.'))},
 task:(f,fd)=>{const t=String(fd.get('title')||'').trim(),d=fd.get('date'),mn=int(fd.get('min'),5,240);if(!t) return fErr(f,'Dê um título.');if(!d||d<today()) return fErr(f,'Escolha hoje ou uma data futura.');if(mn===null) return fErr(f,'Duração entre 5 e 240 minutos.');
  S.missions.push({id:'t-'+uid(),auto:false,pinned:true,kind:'manual',date:d,slot:-1,time:S.sched.days[dow(d)].on?S.sched.days[dow(d)].start:'',minutes:mn,status:'pending',key:'',diff:1,title:t,desc:String(fd.get('desc')||'').trim(),exercise:String(fd.get('desc')||'').trim()||'Tarefa definida por você.',criteria:'Tarefa feita como planejado.',project:!!fd.get('project'),source:'',url:'',hint:''});closeModal();commit();toast('Tarefa criada para '+fmtD(d)+'.')},
 lesson:(f,fd)=>{const g=k=>String(fd.get(k)||'').trim();const mn=int(fd.get('minutes'),5,600);
  if(!g('title')||!g('tech')||!g('objective')||!g('exercise')||!g('criteria')) return fErr(f,'Preencha nome, tecnologia, objetivo, exercício e critério.');
  if(mn===null) return fErr(f,'Duração entre 5 e 600 minutos.');if(g('url')&&!safeUrl(g('url'))) return fErr(f,'O link precisa começar com https://');
  if(!phase(g('phase'))) return fErr(f,'Escolha uma fase.');
  const v={title:g('title'),tech:g('tech'),minutes:mn,phaseId:g('phase'),objective:g('objective'),summary:g('summary'),source:g('source'),url:g('url'),hint:g('hint'),exercise:g('exercise'),criteria:g('criteria')};
  const id=f.dataset.id;if(id){Object.assign(lesson(id),v)}else S.lessons.push({id:'l'+uid(),...v,studyDone:0,practiceCount:0,project:false,explain:false,mastered:false});
  closeModal();commit();toast(id?'Conteúdo atualizado. O plano foi refeito.':'Conteúdo adicionado à trilha.')},
 phase:(f,fd)=>{const n=String(fd.get('name')||'').trim();if(!n) return fErr(f,'Dê um nome.');if(f.dataset.id) phase(f.dataset.id).name=n;else S.phases.push({id:'p'+uid(),name:n});closeModal();commit()},
 timer:(f,fd)=>{let m=fd.get('dur');if(!m) return fErr(f,'Escolha a duração.');if(m==='c'){m=int(fd.get('custom'),1,240);if(m===null) return fErr(f,'Minutos personalizados entre 1 e 240.')}const mid=fd.get('mission');const ms=mid?mById(mid):null;
  if(ms&&ms.status==='pending'){ms.status='started';ms.startedAt=Date.now()}startTimer(+m*60,mid,ms?ms.title:'Estudo livre');commit()},
 price:(f,fd)=>{const p=int(fd.get('price'),1,9999);if(p===null) return toast('Preço entre 1 e 9999 moedas.','err');const it=S.shop.find(i=>i.id===f.dataset.id);if(it){it.price=p;commit();toast('Preço atualizado.')}},
 item:(f,fd)=>{const n=String(fd.get('name')||'').trim(),p=int(fd.get('price'),1,9999);if(!n) return fErr(f,'Dê um nome à recompensa.');if(p===null) return fErr(f,'Preço entre 1 e 9999 moedas.');S.shop.push({id:'s'+uid(),name:n,price:p});commit();toast('Recompensa adicionada.')},
 player:(f,fd)=>{const n=String(fd.get('name')||'').trim(),c=fd.get('created');if(!n) return fErr(f,'Informe um nome.');if(!/^\d{4}-\d{2}-\d{2}$/.test(c||'')) return fErr(f,'Data inválida.');S.player.name=n;S.created=c;commit();toast('Perfil salvo.')},
 eco:(f,fd)=>{const nv={};for(const k of ['daily','weekly','boss']){const x=int(fd.get(k+'x'),0,1000),c=int(fd.get(k+'c'),0,1000);if(x===null||c===null) return fErr(f,'Use números inteiros entre 0 e 1000.');nv[k]={xp:x,coins:c}}const st=int(fd.get('streak'),0,1000);if(st===null) return fErr(f,'Bônus entre 0 e 1000.');Object.assign(S.eco,nv,{streak:st});commit();toast('Economia atualizada.')},
 routine:(f,fd)=>{
  const commits=[];for(let i=0;i<S.sched.commits.length;i++){const l=String(fd.get('cl'+i)||'').trim(),s=fd.get('cs'+i),e=fd.get('ce'+i);if(!l) return fErr(f,'Todo compromisso precisa de um nome.');if(!s||!e||toMin(e)<=toMin(s)) return fErr(f,`“${l}”: o fim precisa ser depois do início.`);commits.push({id:S.sched.commits[i].id,label:l,start:s,end:e,days:[0,1,2,3,4,5,6].filter(d=>fd.get(`cd${i}_${d}`))})}
  const days=[];for(let d=0;d<7;d++){const on=!!fd.get('on'+d),mn=int(fd.get('min'+d)||0,0,300),st=fd.get('st'+d)||'08:00';if(mn===null) return fErr(f,`${DOWL[d]}: minutos entre 0 e 300.`);
   if(on){if(mn<10) return fErr(f,`${DOWL[d]}: use pelo menos 10 minutos ou desmarque o dia.`);const a=toMin(st),b=a+mn;if(b>1440) return fErr(f,`${DOWL[d]}: o estudo passaria da meia-noite.`);const c=commits.find(c=>c.days.includes(d)&&a<toMin(c.end)&&b>toMin(c.start));if(c) return fErr(f,`${DOWL[d]}: ${st} + ${mn} min bate com ${c.label} (${c.start}–${c.end}).`)}
   days.push({on,min:mn,start:st})}
  const wmin=int(fd.get('wmin'),30,120),dmax=int(fd.get('dmax'),10,30);if(wmin===null) return fErr(f,'Desafio semanal entre 30 e 120 min.');if(dmax===null) return fErr(f,'Missão diária entre 10 e 30 min.');
  Object.assign(S.sched,{days,commits,weeklyDay:+fd.get('wday'),weeklyMin:wmin,dailyMax:dmax});
  S.missions.forEach(m=>{if(m.pinned&&m.status==='pending'&&m.kind!=='manual'&&m.date>=today()&&m.slot===-1&&m.time) m.time=S.sched.days[dow(m.date)].on?S.sched.days[dow(m.date)].start:''});
  commit();toast('Rotina salva. Plano refeito a partir de hoje, sem acumular nada.')},
 impText:(f,fd)=>{try{importObj(JSON.parse(String(fd.get('json')||'')))}catch(e){$('#impErr').textContent=e.message.startsWith('Arquivo')?e.message:'JSON inválido.'}}
};
document.addEventListener('click',e=>{
 if(e.target.id==='modal') return closeModal();
 if(e.target.closest('#lvl')){$('#lvl').hidden=true;return}
 const b=e.target.closest('[data-act]');if(!b||b.disabled) return;
 if(b.tagName==='BUTTON'||b.classList.contains('chip')||b.classList.contains('item')) e.preventDefault();
 const fn=ACT[b.dataset.act];if(!fn) return;
 if(b.dataset.act==='mission'&&b.closest('#sheet')) return;
 e.stopPropagation();fn(b.dataset,b,e);
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,fn=FORMS[f.dataset.form];if(fn) fn(f,new FormData(f))});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='impFile'&&el.files[0]){const r=new FileReader();r.onload=()=>{try{importObj(JSON.parse(r.result))}catch(err){$('#impErr').textContent=err.message.startsWith('Arquivo')?err.message:'Arquivo JSON inválido.'}};r.readAsText(el.files[0]);el.value='';return}
 const k=el.dataset.chg;if(!k) return;
 if(k==='bstep'){const b=S.bosses.find(x=>x.id===el.dataset.id);if(b&&b.status==='active'){b.steps[+el.dataset.i].done=el.checked;save();render()}}
 if(k==='lproj'||k==='lexp'){const L=lesson(el.dataset.id);if(L){L[k==='lproj'?'project':'explain']=el.checked;if(!el.checked) L.mastered=false;save();render();openLesson(L.id)}}
});
document.addEventListener('input',e=>{
 if(e.target.id!=='q'&&e.target.id!=='qt') return;
 const q=($('#q')?.value||'').toLowerCase().trim(),t=$('#qt')?.value||'';let any=0;
 document.querySelectorAll('details.les').forEach(d=>{const ok=(!q||d.dataset.text.includes(q))&&(!t||d.dataset.tech===t);d.hidden=!ok;if(ok) any++});
 document.querySelectorAll('section.phase').forEach(s=>s.hidden=!!(q||t)&&!s.querySelector('details.les:not([hidden])'));
 const n=$('#qnone');if(n) n.hidden=any>0;
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('li[data-act],.item[data-act]')){e.preventDefault();e.target.click();return}if(e.key==='Escape'){if(!$('#modal').hidden) closeModal();$('#lvl').hidden=true}});
window.addEventListener('hashchange',route);
let lastDay=today();
setInterval(()=>{tick();if(today()!==lastDay){lastDay=today();plan();persistLocal();render()}},1000);
