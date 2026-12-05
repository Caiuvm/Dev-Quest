// DEV QUEST — Regras do jogo: níveis, planejador, missões, bosses, timer.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ regras do jogo ============ */
function level(xp){let lv=1,need=100,rest=xp;while(rest>=need){rest-=need;lv++;need=100+(lv-1)*50}return{lv,cur:rest,need}}
const lesson=id=>S.lessons.find(l=>l.id===id);
const phase=id=>S.phases.find(p=>p.id===id);
const parts=L=>Math.max(1,Math.ceil((+L.minutes||20)/25));
function lstatus(L){return L.mastered?'dominado':L.practiceCount>0?'praticado':L.studyDone>0?'estudando':'novo'}
const LST={novo:['Novo','mute'],estudando:['Estudando','st-started'],praticado:['Praticado','st-done'],dominado:['Dominado','st-done']};
function orderedLessons(){const ix={};S.phases.forEach((p,i)=>ix[p.id]=i);return S.lessons.map((l,i)=>[l,i]).sort((a,b)=>((ix[a[0].phaseId]??99)-(ix[b[0].phaseId]??99))||a[1]-b[1]).map(x=>x[0])}
function techLessons(t){return orderedLessons().filter(l=>l.tech===t)}
const chCount=t=>S.challenges.filter(c=>c.tech===t).length;
function skillReqs(L,v){
 const prac=id=>v?v.prac.has(id):(lesson(id)?.practiceCount>0),ch=t=>chCount(t)+(v?.ch[t]||0);
 const tl=techLessons(L.tech),i=tl.indexOf(L),r=[];
 if(i>0) r.push({t:`Exercício de “${tl[i-1].title}” concluído`,ok:prac(tl[i-1].id),kind:'prev'});
 else (TECHREQ[L.tech]||[]).forEach(t=>{const a=techLessons(t);if(a.length) r.push({t:`Pelo menos 1 exercício de ${t} concluído`,ok:a.some(x=>prac(x.id)),kind:'tech'})});
 const need=Math.floor(Math.max(0,i)/3);
 if(need>0) r.push({t:`${need} desafio(s) de ${L.tech} concluído(s): semanal, boss ou de desbloqueio (${Math.min(ch(L.tech),need)}/${need})`,ok:ch(L.tech)>=need,kind:'ch'});
 return r;
}
function unlocked(L,v){if(L.studyDone>0||L.practiceCount>0||L.mastered) return true;return skillReqs(L,v).every(r=>r.ok)}
function skillState(L){return L.mastered?'dominada':(L.studyDone>0||L.practiceCount>0)?'andamento':unlocked(L)?'disponivel':'bloqueada'}
function mLocked(m){if(!m||m.kind==='review'||m.kind==='manual') return null;const L=lesson(m.lessonId);if(!L||unlocked(L)) return null;return skillReqs(L).filter(r=>!r.ok)}
const isTech=(m,ts)=>ts.some(t=>String(m.tech||'').split(',').map(x=>x.trim()).includes(t));
function exCount(ts,noHelp){return S.missions.filter(m=>m.status==='done'&&m.step!=='study'&&m.kind!=='manual'&&isTech(m,ts)&&(!noHelp||m.noHelp)).length}
function addChallenge(tech,ref){if(tech&&!S.challenges.some(c=>c.ref===ref&&c.tech===tech)) S.challenges.push({tech,ref,at:Date.now()})}
function easeOn(d){return S.ease&&(d||today())<=S.ease.until}
function lastActive(){let t=0;S.missions.forEach(m=>{if(m.doneAt>t) t=m.doneAt});S.sessions.forEach(s=>{if(s.at>t) t=s.at});S.diffs.forEach(d=>{if(d.at>t) t=d.at});return t}
function idleDays(){const la=lastActive();const from=la?ymd(new Date(la)):S.created;return Math.round((pd(today())-pd(from))/864e5)}
function award(kind,ref,label){
 if(S.paid.includes(ref)) return null;
 const e=kind==='bonus'?{xp:+S.eco.streak||0,coins:0}:S.eco[kind];
 const before=level(S.xp).lv;
 S.xp+=+e.xp||0;S.coins+=+e.coins||0;S.paid.push(ref);
 const wk=wkStart(today());S.xpw[wk]=(S.xpw[wk]||0)+(+e.xp||0);
 S.log.unshift({id:uid(),at:Date.now(),kind,ref,label,xp:+e.xp||0,coins:+e.coins||0});
 return {xp:+e.xp||0,coins:+e.coins||0,up:level(S.xp).lv>before?level(S.xp).lv:0};
}
function slotsFor(d,noWeekly){
 const day=S.sched.days[dow(d)];
 if(!day||!day.on||(+day.min||0)<10) return {weekly:0,daily:[]};
 const easy=easeOn(d);let rem=easy?Math.min(+day.min,45):+day.min,weekly=0;
 if(!noWeekly&&dow(d)===+S.sched.weeklyDay&&rem>=30){weekly=Math.min(easy?30:(+S.sched.weeklyMin||60),rem);rem-=weekly}
 const out=[];
 if(rem>=10){const n=Math.ceil(rem/(easy?15:(+S.sched.dailyMax||30)));const each=Math.max(10,Math.floor(rem/n/5)*5);for(let i=0;i<n;i++) out.push(each)}
 return {weekly,daily:out};
}
function buildQueue(useBusy=true){
 const busy=new Set(useBusy?S.missions.filter(m=>m.key&&(m.status==='started'||(m.status==='pending'&&(m.pinned||!m.auto)))).map(m=>m.key):[]);
 const q=[];
 S.diffs.filter(d=>!d.resolved).forEach(d=>{const k='rev:'+d.id;if(!busy.has(k)) q.push({type:'review',key:k,d})});
 const v={prac:new Set(S.lessons.filter(l=>l.practiceCount>0).map(l=>l.id)),ch:{}};
 let todo=orderedLessons().filter(L=>!(L.mastered||L.practiceCount>0));
 for(let pass=0;pass<2&&todo.length;pass++){
  const later=[];
  for(const L of todo){
   if(!unlocked(L,v)){
    const bad=skillReqs(L,v).filter(r=>!r.ok);
    if(bad.every(r=>r.kind==='ch')){const key='u:'+L.tech+':'+(chCount(L.tech)+(v.ch[L.tech]||0));if(!busy.has(key)) q.push({type:'unlock',key,tech:L.tech,L});v.ch[L.tech]=(v.ch[L.tech]||0)+1}
    else{later.push(L);continue}
   }
   const n=parts(L);
   for(let k=L.studyDone;k<n;k++){const key=L.id+':s:'+k;if(!busy.has(key)) q.push({type:'study',key,L,part:k,n})}
   const pk=L.id+':p';if(!busy.has(pk)) q.push({type:'practice',key:pk,L});
   v.prac.add(L.id);
  }
  todo=later;
 }
 return q;
}
function stepMission(st,date,slot,min,time){
 const b={id:'m-'+date+'-'+slot+'-'+uid(),auto:true,pinned:false,date,slot,time,minutes:min,status:'pending',key:st.key,kind:'daily'};
 if(st.type==='review'){
  const d=st.d,L=lesson(d.lessonId),light=d.reason==='tempo'||d.reason==='cansado',t=L?L.title:(d.topic||'o conteúdo');
  return {...b,kind:'review',diffId:d.id,lessonId:d.lessonId,minutes:Math.min(min,light?10:15),diff:1,title:(light?'Missão curta: ':'Revisão: ')+t,desc:REASONS[d.reason].sug,exercise:REASONS[d.reason].act(t),criteria:'Você faz a atividade sem travar e consegue explicar o que fez.',source:L?.source||'',url:L?.url||'',hint:L?.hint||'',tech:L?.tech||''};
 }
 const L=st.L;
 if(st.type==='unlock'){const done=techLessons(st.tech).filter(l=>l.practiceCount>0).slice(-3).map(l=>'“'+l.title+'”').join(', ')||'os conteúdos já vistos';
  return {...b,step:'unlock',unlockTech:st.tech,lessonId:'',diff:2,title:'Desafio de desbloqueio: '+st.tech,desc:`Prove o que já sabe de ${st.tech} para liberar “${L.title}” na árvore de habilidades.`,exercise:`Sem consultar o material, resolva 2 exercícios que combinem ${done}. Dica: refaça um exercício que você já resolveu mudando uma regra.`,criteria:'Os 2 exercícios funcionam sem consulta e você explica as escolhas.',source:L.source,url:L.url,hint:L.hint,tech:st.tech};}
 if(st.type==='study') return {...b,step:'study',part:st.part,lessonId:L.id,diff:1,title:'Estudar: '+L.title+(st.n>1?` (parte ${st.part+1} de ${st.n})`:''),desc:L.objective+' '+(L.summary||''),exercise:'Anote 3 ideias principais com suas palavras e reproduza um exemplo da aula sem copiar.',criteria:'Você consegue explicar em 1 minuto o que estudou nesta parte.',source:L.source,url:L.url,hint:L.hint,tech:L.tech};
 return {...b,step:'practice',lessonId:L.id,diff:2,title:'Praticar: '+L.title,desc:'Aplique o que estudou. '+L.objective,exercise:L.exercise,criteria:L.criteria,source:L.source,url:L.url,hint:L.hint,tech:L.tech};
}
function weeklyMission(date,min,time,ids){
 const ls=ids.map(lesson).filter(Boolean);
 const names=ls.map(l=>l.title).join(', ')||'os conteúdos da semana';
 const ph=ls.length?S.phases.findIndex(p=>p.id===ls[ls.length-1].phaseId):0;
 const n=Math.floor(pd(date).getTime()/6048e5)%3;
 const T=[
  {title:'Desafio: 3 exercícios sem consultar',desc:`Verifique se consegue aplicar o que estudou em: ${names}.`,exercise:'Crie 3 variações dos exercícios das aulas (mude entradas, regras ou o formato da saída) e resolva sem consultar respostas.',criteria:'Os 3 exercícios funcionam e nenhum foi copiado.'},
  {title:'Desafio: reproduza sem copiar',desc:`Escolha um exemplo visto em ${names} e reescreva do zero.`,exercise:'Feche o material, reescreva o exemplo de memória e depois compare com o original.',criteria:'O código roda e você explica cada linha.'},
  {title:'Desafio: construa uma funcionalidade pequena',desc:`Use o que viu em ${names}.`,exercise:'Construa '+WEEKLY_BUILD[Math.max(0,Math.min(4,ph))]+'.',criteria:'A funcionalidade funciona do início ao fim e você explica como.'}][n];
 return {id:'w-'+wkStart(date)+'-'+uid(),auto:true,pinned:false,date,slot:'w',time,minutes:min,status:'pending',key:'w:'+wkStart(date),kind:'weekly',diff:2,lessons:ids.slice(),...T,source:ls[0]?.source||'',url:ls[0]?.url||'',hint:'',tech:[...new Set(ls.map(l=>l.tech))].join(', ')};
}
const HOR=63;
function plan(){
 const t=today();
 for(const m of S.missions) if(m.status==='pending'&&m.auto&&!m.pinned&&m.date<t) m.status='missed';
 S.missions=S.missions.filter(m=>!(m.auto&&!m.pinned&&m.status==='pending'&&m.date>=t));
 const q=buildQueue();
 const seen=orderedLessons().filter(l=>l.practiceCount>0).map(l=>l.id).slice(-3);
 for(let i=0;i<HOR;i++){
  const d=addD(t,i);let sl=slotsFor(d);if(!sl.weekly&&!sl.daily.length) continue;
  let off=toMin(S.sched.days[dow(d)].start);
  if(sl.weekly){
   const k='w:'+wkStart(d),has=S.missions.some(m=>m.key===k),ids=[...new Set(seen)].slice(-3);
   if(!has&&!ids.length) sl=slotsFor(d,true); // nada estudado ainda: sem desafio, o tempo vira missões diárias
   else{if(!has) S.missions.push(weeklyMission(d,sl.weekly,fromMin(off),ids));off+=sl.weekly}
  }
  sl.daily.forEach((min,si)=>{
   if(!S.missions.some(m=>m.date===d&&m.slot===si)){const st=q.shift();if(st){S.missions.push(stepMission(st,d,si,min,fromMin(off)));if(st.type==='practice') seen.push(st.L.id)}}
   off+=min;
  });
 }
 ensureBoss();
}
function bossDue(mk){const[y,m]=mk.split('-').map(Number);let d=ymd(new Date(y,m,0));for(let i=0;i<10;i++){const day=S.sched.days[dow(d)];if(day.on&&day.min>=10) return d;d=addD(d,-1)}return ymd(new Date(y,m,0))}
function bossPhase(){const q=buildQueue(false);const L=q.find(s=>s.L)?.L||orderedLessons().slice(-1)[0];return Math.max(0,S.phases.findIndex(p=>p.id===L?.phaseId))}
function makeBoss(mk,heavy){
 const pi=Math.min(4,bossPhase()),pid=S.phases[pi]?.id;
 const inPh=S.lessons.filter(l=>l.phaseId===pid),done=inPh.filter(l=>l.practiceCount>0).length;
 const full=heavy===undefined?(inPh.length&&done/inPh.length>=.5):heavy;
 const T=BOSSES[pi][full?1:0];
 return {id:'b-'+mk,month:mk,pi,full:!!full,title:'Boss: '+T.t,objective:T.o,reqs:T.r.slice(),criteria:T.c.slice(),steps:T.s.map(s=>({t:s,done:false})),special:T.sp,status:'active',due:bossDue(mk)};
}
function ensureBoss(){
 const mk=today().slice(0,7);
 S.bosses.forEach(b=>{if(b.status==='active'&&b.month<mk) b.status='expired'});
 if(!S.bosses.some(b=>b.month===mk)) S.bosses.push(makeBoss(mk));
}
const curBoss=()=>S.bosses.find(b=>b.month===today().slice(0,7));
function doneMissions(){return S.missions.filter(m=>m.status==='done')}
function streakWeeks(){
 const w=new Set(doneMissions().map(m=>wkStart(ymd(new Date(m.doneAt)))));
 S.bosses.filter(b=>b.status==='done'&&b.doneAt).forEach(b=>w.add(wkStart(ymd(new Date(b.doneAt)))));
 let k=wkStart(today()),n=0;if(!w.has(k)) k=addD(k,-7);
 while(w.has(k)){n++;k=addD(k,-7)}return n;
}
function weekComplete(){
 const by={},cur=wkStart(today());
 S.missions.forEach(m=>{const w=wkStart(m.date);(by[w]=by[w]||[]).push(m)});
 return Object.entries(by).some(([w,a])=>a.length>=2&&a.every(m=>m.status==='done')&&(w<cur||true)&&(w<cur||a.every(m=>m.date<=today())));
}
function techMastered(){const by={};S.lessons.forEach(l=>{(by[l.tech]=by[l.tech]||[]).push(l)});return Object.entries(by).filter(([,a])=>a.length&&a.every(l=>l.mastered)).map(([t])=>t)}
const studiedSec=()=>S.sessions.reduce((a,s)=>a+(+s.sec||0),0);
const ACH=[
 ['primeira-missao','Primeira missão','Conclua sua primeira missão.','sword',()=>doneMissions().length>=1],
 ['semana-completa','Primeira semana completa','Conclua todas as missões planejadas de uma semana.','cal',weekComplete],
 ['sem-ajuda','Por conta própria','Resolva um exercício sem consultar a resposta.','bolt',()=>doneMissions().some(m=>m.noHelp)],
 ['primeiro-projeto','Primeiro projeto','Finalize um projeto: um boss ou uma tarefa marcada como projeto.','star',()=>S.bosses.some(b=>b.status==='done')||doneMissions().some(m=>m.project)],
 ['primeiro-boss','Boss derrotado','Derrote seu primeiro boss mensal.','shield',()=>S.bosses.some(b=>b.status==='done')],
 ['tres-semanas','Três semanas de consistência','Conclua missões em três semanas seguidas.','flame',()=>streakWeeks()>=3],
 ['tecnologia','Primeira tecnologia dominada','Domine todos os conteúdos de uma tecnologia.','trophy',()=>techMastered().length>0],
 ['erro-aprendizado','Erro vira aprendizado','Conclua uma revisão criada a partir de uma dificuldade.','heal',()=>S.diffs.some(d=>d.resolved)],
 ['fundamentos','Fundamentos praticados','Pratique todos os conteúdos da primeira fase.','book',()=>{const a=S.lessons.filter(l=>l.phaseId===S.phases[0]?.id);return a.length>0&&a.every(l=>l.practiceCount>0)}],
 ['nivel-5','Nível 5','Alcance o nível 5.','star',()=>level(S.xp).lv>=5],
 ['dez-horas','10 horas de estudo','Registre 10 horas de estudo.','clock',()=>studiedSec()>=36000],
 ['primeira-recompensa','Recompensa merecida','Compre sua primeira recompensa na loja.','gift',()=>S.purchases.length>0]
];
function checkAch(quiet){
 const got=[];
 for(const a of ACH) if(!S.ach[a[0]]&&a[4]()){S.ach[a[0]]=Date.now();got.push(a[1])}
 for(const c of COMP) if(!c.ev&&!S.comp[c.id]&&compState(c).ok){S.comp[c.id]={at:Date.now(),auto:true};got.push(c.n)}
 if(!quiet) got.forEach(n=>toast(ic('trophy')+' Conquista desbloqueada: <b>'+esc(n)+'</b>','gold'));
}
function streakBonus(){
 const n=streakWeeks();
 if(n>0&&n%3===0){const r=award('bonus','streak:'+wkStart(today()),'Bônus: '+n+' semanas seguidas');if(r){toast(ic('flame')+` Bônus de consistência: +${r.xp} XP`,'gold');return r}}
 return null;
}
function commit(){plan();checkAch();save();render()}

/* ============ ações de missão ============ */
const mById=id=>S.missions.find(m=>m.id===id);
function reward(m){return m.kind==='weekly'?S.eco.weekly:S.eco.daily}
function startMission(id){
 const m=mById(id);if(!m) return toast('Missão não encontrada.','err');
 if(m.status==='done') return toast('Essa missão já foi concluída.','err');
 const lk=mLocked(m);if(lk) return toast(ic('lock')+' Habilidade bloqueada. Falta: '+esc(lk[0].t),'err');
 m.status='started';m.startedAt=Date.now();
 if(!S.timer||S.timer.missionId!==id) startTimer((+m.minutes||15)*60,id,m.title);
 commit();toast(ic('play')+' Missão iniciada. O timer está correndo.');
}
function missionSec(id){return S.sessions.filter(s=>s.missionId===id).reduce((a,s)=>a+s.sec,0)}
function completeMission(id,noHelp,minutes){
 const m=mById(id);
 if(!m) return toast('Missão não encontrada.','err');
 if(m.status==='done'||m.rewarded) return toast('Essa missão já foi concluída. A recompensa não é concedida duas vezes.','err');
 const lk=mLocked(m);if(lk) return toast(ic('lock')+' Habilidade bloqueada. Falta: '+esc(lk[0].t),'err');
 if(S.timer&&S.timer.missionId===id) stopTimer(true);
 const t=today();
 m.status='done';m.doneAt=Date.now();m.noHelp=!!noHelp;
 if(m.date>t){m.date=t;m.slot=-1;m.pinned=true}
 const L=lesson(m.lessonId);
 if(L&&m.step==='study') L.studyDone=Math.max(L.studyDone,(m.part||0)+1);
 if(L&&m.step==='practice'){L.practiceCount++;L.studyDone=parts(L)}
 if(m.kind==='weekly') (m.lessons||[]).forEach(i=>{const l=lesson(i);if(l){l.practiceCount++;addChallenge(l.tech,m.id)}});
 if(m.step==='unlock') addChallenge(m.unlockTech,m.id);
 if(m.kind==='review'){const d=S.diffs.find(x=>x.id===m.diffId);if(d&&!d.resolved){d.resolved=true;d.resolvedAt=Date.now()}}
 const want=Math.max(0,Math.round(+minutes||0))*60,have=missionSec(id);
 if(want>have) S.sessions.push({at:Date.now(),sec:want-have,missionId:id,lessonId:m.lessonId||'',tech:m.tech||L?.tech||'',src:'conclusão'});
 const r=award(m.kind==='weekly'?'weekly':'daily','m:'+m.id,m.title);m.rewarded=true;
 const b=streakBonus();
 commit();
 if(r) celebrate(r.xp,r.coins,Math.max(r.up,b?.up||0));
}
function celebrate(xp,coins,up,quiet){
 if(!quiet) toast(`${ic('check')} Missão concluída! <b>+${xp} XP</b> · <b>+${coins} moedas</b>`);
 if(up){$('#lvlN').textContent=up;$('#lvl').hidden=false;clearTimeout(celebrate.t);celebrate.t=setTimeout(()=>$('#lvl').hidden=true,2600)}
}
function registerDiff({missionId,lessonId,reason,note,topic}){
 if(!REASONS[reason]) return toast('Escolha um motivo.','err');
 const m=missionId?mById(missionId):null;
 const d={id:uid(),at:Date.now(),missionId:missionId||'',lessonId:lessonId||m?.lessonId||'',reason,note:String(note||'').slice(0,500),topic:topic||m?.title||lesson(lessonId)?.title||'',resolved:false};
 const RL=lesson(d.lessonId);d.skill=RL?RL.tech+' · '+RL.title:(m?.tech||'');
 S.diffs.unshift(d);
 if(m&&m.status!=='done'){m.status='blocked';m.blockedAt=Date.now();if(S.timer&&S.timer.missionId===m.id) stopTimer(true)}
 const open=S.diffs.filter(x=>!x.resolved).length,easy=reason==='tempo'||reason==='cansado'||open>=2;
 if(easy) S.ease={until:addD(today(),6),why:reason==='tempo'||reason==='cansado'?REASONS[reason].l:'Várias dificuldades em aberto'};
 commit();
 toast('Dificuldade registrada'+(d.skill?' em <b>'+esc(d.skill)+'</b>':'')+'. Uma atividade de reforço entrou no plano'+(easy?' e o modo leve está ativo por 7 dias (missões de até 15 min)':'')+'. Seu XP e suas moedas não mudam.');
}
function retryDiff(id){
 const d=S.diffs.find(x=>x.id===id);if(!d) return;
 const o=d.missionId?mById(d.missionId):null;const L=lesson(d.lessonId);
 let m;
 if(o) m={...o,id:'r-'+uid(),status:'pending',date:today(),slot:-1,pinned:true,rewarded:false,doneAt:null,startedAt:null,title:o.title.replace(/^(Nova tentativa: )?/,'Nova tentativa: ')};
 else if(L) m={id:'r-'+uid(),auto:false,pinned:true,date:today(),slot:-1,time:'',minutes:15,status:'pending',key:L.id+':retry:'+uid(),kind:'daily',step:'practice',lessonId:L.id,diff:2,title:'Nova tentativa: '+L.title,desc:L.objective,exercise:L.exercise,criteria:L.criteria,source:L.source,url:L.url,hint:L.hint,tech:L.tech};
 else return toast('Não há missão ou conteúdo ligado a essa dificuldade.','err');
 S.missions.push(m);commit();toast('Nova tentativa marcada para hoje.');go('painel');
}

/* ============ timer ============ */
function tRem(){const t=S.timer;if(!t) return 0;return Math.max(0,t.running?t.rem-(Date.now()-t.since)/1000:t.rem)}
function startTimer(sec,missionId,label){
 if(S.timer) stopTimer(true);
 S.timer={total:sec,rem:sec,since:Date.now(),running:true,missionId:missionId||'',label:label||'Estudo livre'};
}
function stopTimer(log){
 const t=S.timer;if(!t) return 0;
 const el=Math.round(t.total-tRem());
 if(log&&el>=30){const m=mById(t.missionId);S.sessions.push({at:Date.now(),sec:el,missionId:t.missionId,lessonId:m?.lessonId||'',tech:m?.tech||'',src:'timer'})}
 S.timer=null;return el;
}
function tick(){
 const t=S.timer,bar=$('#tbar');
 if(!t){bar.hidden=true;return}
 const r=tRem(),s=Math.ceil(r),txt=pad(Math.floor(s/60))+':'+pad(s%60);
 if(t.running&&r<=0){t.rem=0;t.running=false;save();toast(ic('clock')+' Tempo encerrado. Finalize para registrar o estudo e conclua a missão quando terminar a atividade.','gold');render()}
 const c=$('#clock');if(c) c.textContent=txt;
 const fc=$('#fclock');if(fc) fc.textContent=txt;
 if(view==='timer'){bar.hidden=true;return}
 bar.hidden=false;
 const html=`${ic('timer')}<span class="tm">${txt}</span><span class="lb">${esc(t.label)}</span>${t.running?`<button class="btn sm" data-act="tpause">${ic('pause')}Pausar</button>`:`<button class="btn sm" data-act="tresume" ${r<=0?'disabled':''}>${ic('play')}Continuar</button>`}<button class="btn sm" data-act="tfinish">Finalizar</button>`;
 if(bar.dataset.k!==(t.running+'|'+(r<=0))){bar.innerHTML=html;bar.dataset.k=t.running+'|'+(r<=0)}else bar.querySelector('.tm').textContent=txt;
}
