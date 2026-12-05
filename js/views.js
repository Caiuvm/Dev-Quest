// DEV QUEST — Telas: painel, missões, calendário, trilha, loja, ajustes...
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ telas ============ */
function vPainel(){
 const L=level(S.xp),rec=recommended(),t=today(),wk=wkStart(t);
 const day=Math.min(90,Math.max(1,Math.round((pd(t)-pd(S.created))/864e5)+1));
 const prac=S.lessons.filter(l=>l.practiceCount>0).length,tot=S.lessons.length||1;
 const wkM=S.missions.filter(m=>wkStart(m.date)===wk);
 const pend=wkM.filter(m=>m.status==='pending'||m.status==='started').length,done=wkM.filter(m=>m.status==='done').length;
 const weekly=S.missions.filter(m=>m.kind==='weekly'&&(m.status==='pending'||m.status==='started')).sort((a,b)=>a.date.localeCompare(b.date))[0];
 const boss=curBoss(),bd=boss?boss.steps.filter(s=>s.done).length:0;
 const items=S.shop.slice().sort((a,b)=>a.price-b.price),next=items.find(i=>i.price>S.coins),can=items.filter(i=>i.price<=S.coins);
 const open=S.diffs.filter(d=>!d.resolved);
 const pr=projection(),sw=streakWeeks();
 const up=S.missions.filter(m=>m.date>t&&m.status==='pending').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,4);
 const hero=rec?(()=>{const m=rec.m;return `<section class="card hero"><div class="row between"><span class="tag k-${m.kind}">${ic('sword')} ${KIND[m.kind]} · missão recomendada</span><span class="small mute">${m.date===t?'Hoje':fmtD(m.date)}${m.time?' · '+m.time:''}</span></div>
  <h2>${esc(m.title)}</h2><p class="mute">${esc(rec.why)} ${esc(m.desc)}</p>${missionMeta(m)}
  <div class="grid g2">${material(m)}<div class="box"><h4>${ic('edit')} Exercício prático</h4><p>${esc(m.exercise)}</p><p class="small mute" style="margin-top:8px">Para concluir: ${esc(m.criteria)}</p></div></div>
  <div class="acts">${missionActions(m,true)}</div></section>`})():`<section class="card hero"><h2>Nenhuma missão pendente</h2><p class="mute">Toda a trilha planejada está em dia. Adicione conteúdos na Trilha ou crie uma tarefa no Calendário.</p><div class="acts"><a class="btn pri" href="#trilha">Abrir trilha</a></div></section>`;
 const idle=idleDays(),back=idle>=4&&!S.missions.some(m=>m.key==='back:'+today())?`<section class="card hero"><span class="tag k-review">${ic('heal')} VOLTAR AO JOGO</span><h2>Faz ${idle} dias desde sua última atividade</h2><p class="mute">Tudo bem. Nada ficou acumulado. Uma única missão de 10 minutos é o bastante para voltar.</p><div class="acts"><button class="btn pri" data-act="back">${ic('play')} VOLTAR AO JOGO</button></div></section>`:'';
 return topBar('Olá, '+esc(S.player.name))+`<div class="dash"><div class="stack">${back}<button class="btn pri quickbtn" data-act="quick">${ic('bolt',22)} QUAL É MINHA PRÓXIMA MISSÃO?</button>${easeBanner()}${hero}
 <div class="grid g4">
  <div class="card stat"><span class="small mute">Pendentes na semana</span><b>${pend}</b></div>
  <div class="card stat"><span class="small mute">Concluídas na semana</span><b>${done}</b></div>
  <div class="card stat"><span class="small mute">Missões concluídas</span><b>${doneMissions().length}</b></div>
  <div class="card stat"><span class="small mute">Tempo estudado</span><b>${hm(studiedSec())}</b></div>
 </div>
 <div class="grid g2">
  <div class="card"><h4>${ic('sword')} Próximo desafio semanal</h4>${weekly?`<p style="font-weight:600;margin-top:6px">${esc(weekly.title)}</p><p class="small mute">${fmtD(weekly.date)} · ${weekly.minutes} min · +${S.eco.weekly.xp} XP · +${S.eco.weekly.coins} moedas</p><button class="btn sm" style="margin-top:8px" data-act="mission" data-id="${weekly.id}">Ver desafio</button>`:'<p class="mute">Nenhum desafio semanal pendente. Confira o dia do desafio em Ajustes.</p>'}</div>
  <div class="card"><h4>${ic('shield')} Boss do mês</h4>${boss?`<p style="font-weight:600;margin-top:6px">${esc(boss.title)}</p><p class="small mute">Prazo ${fmtD(boss.due)} · ${bd}/${boss.steps.length} etapas · ${boss.status==='done'?'derrotado':'+'+S.eco.boss.xp+' XP'}</p><div class="bar sm" style="margin:8px 0"><i style="width:${boss.steps.length?bd/boss.steps.length*100:0}%"></i></div><a class="btn sm" href="#missoes">Ver boss</a>`:''}</div>
 </div>
 <div class="card"><div class="row between"><h3>Próximas missões</h3><a class="btn sm ghost" href="#calendario">Calendário</a></div><div class="list" style="margin-top:10px">${up.map(missionItem).join('')||'<div class="empty">Nada agendado nos próximos dias.</div>'}</div></div>
 </div>
 <div class="stack">
  <div class="card"><div class="row" style="gap:14px"><div class="lv">${L.lv}</div><div class="grow" style="flex:1"><h3>${esc(S.player.name)}</h3><p class="small mute">${S.titles.length?esc(S.titles[S.titles.length-1]):'Nível '+L.lv+' · aventureiro'}</p></div></div>
   <div class="row between small" style="margin:14px 0 6px"><span>XP do nível</span><span>${L.cur} / ${L.need}</span></div><div class="bar"><i id="xpbar" style="width:${L.cur/L.need*100}%"></i></div>
   <div class="grid g2" style="margin-top:14px;gap:10px">
    <div class="box stat"><span class="small mute">Moedas</span><b style="color:var(--warn)">${S.coins}</b></div>
    <div class="box stat"><span class="small mute">XP total</span><b>${S.xp}</b></div>
    <div class="box stat"><span class="small mute">Semanas seguidas</span><b>${ic('flame',20)} ${sw}</b></div>
    <div class="box stat"><span class="small mute">Campanha</span><b>Dia ${day}<span class="small mute">/90</span></b></div>
   </div>
   <div class="row between small" style="margin:14px 0 6px"><span>Trilha praticada</span><span>${prac} de ${tot} conteúdos</span></div><div class="bar"><i style="width:${prac/tot*100}%"></i></div>
   ${pr&&pr.L?`<p class="small mute" style="margin-top:10px">No seu ritmo atual, até o dia 90 você deve chegar em <b>${esc(pr.L.title)}</b>. Projeção conservadora, sem compensar dias perdidos.</p>`:''}
  </div>
  <div class="card"><h4>${ic('gift')} Próxima recompensa</h4>${next?`<p style="margin-top:6px">Faltam <b>${next.price-S.coins} moedas</b> para <b>${esc(next.name)}</b>.</p><div class="bar sm" style="margin-top:8px"><i style="width:${S.coins/next.price*100}%"></i></div>`:''}${can.length?`<p class="small" style="margin-top:8px">Você já pode trocar: ${can.map(i=>esc(i.name)).join(', ')}.</p>`:''}${!items.length?'<p class="mute">A loja está vazia.</p>':''}<a class="btn sm" href="#loja" style="margin-top:10px">Abrir loja</a></div>
  <div class="card"><h4>${ic('heal')} Precisa revisar</h4>${open.length?`<div class="list" style="margin-top:8px">${open.slice(0,3).map(d=>`<div class="item"><div class="grow"><div style="font-weight:600">${esc(d.topic)}</div><div class="small mute">${esc(REASONS[d.reason].l)}</div></div></div>`).join('')}</div><a class="btn sm" href="#revisao" style="margin-top:10px">Ver revisões</a>`:'<p class="mute" style="margin-top:6px">Nada pendente. Quando algo travar, use “Não consegui” na missão.</p>'}</div>
 </div></div>`;
}
function bossCard(b){
 const n=b.steps.filter(s=>s.done).length,all=n===b.steps.length;
 return `<section class="card" style="border-color:color-mix(in srgb,var(--boss) 45%,var(--line))"><div class="row between"><span class="tag k-boss">${ic('shield')} Boss mensal · ${MESL[+b.month.slice(5)-1]}</span><span class="small mute">Prazo ${fmtD(b.due)}</span></div>
 <h2 style="margin:10px 0 4px">${esc(b.title)}</h2><p>${esc(b.objective)}</p>
 <div class="meta"><span class="st-done">${ic('star')} +${S.eco.boss.xp} XP</span><span style="color:var(--warn)">${ic('coin')} +${S.eco.boss.coins} moedas</span><span>${ic('gift')} ${esc(b.special)}</span><span class="mute">Versão ${b.full?'completa':'inicial'}</span></div>
 <div class="grid g2"><div class="box"><h4>Requisitos</h4><ul style="margin:0;padding-left:18px">${b.reqs.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div><div class="box"><h4>Critérios de conclusão</h4><ul style="margin:0;padding-left:18px">${b.criteria.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div></div>
 <h4 style="margin:14px 0 4px">Etapas (${n}/${b.steps.length})</h4>
 ${b.steps.map((s,i)=>`<label class="chk"><input type="checkbox" data-chg="bstep" data-id="${b.id}" data-i="${i}" ${s.done?'checked':''} ${b.status!=='active'?'disabled':''}><span>${esc(s.t)}</span></label>`).join('')}
 <div class="acts">${b.status==='done'?`<span class="tag st-done">${ic('check')} Derrotado</span>`:b.status==='expired'?'<span class="tag">Encerrado sem penalidade</span>':`<button class="btn pri" data-act="bossWin" data-id="${b.id}" ${all?'':'disabled'}>${ic('shield')} DERROTAR BOSS</button>${n===0?`<button class="btn ghost" data-act="bossSwap" data-id="${b.id}">Trocar para versão ${b.full?'inicial':'completa'}</button>`:''}<button class="btn ghost" data-act="cantBoss" data-id="${b.id}">Registrar dificuldade</button>`}</div>
 ${!all&&b.status==='active'?'<p class="small mute" style="margin-top:8px">Marque todas as etapas para liberar a vitória.</p>':''}</section>`;
}
function vMissoes(){
 const t=today(),by=(a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''));
 const act=S.missions.filter(m=>m.status==='pending'||m.status==='started');
 const td=act.filter(m=>m.date===t).sort(by),late=act.filter(m=>m.date<t).sort(by),wk=act.filter(m=>m.date>t&&m.date<=addD(t,7)).sort(by);
 const blocked=S.missions.filter(m=>m.status==='blocked').sort(by).reverse().slice(0,6);
 const done=doneMissions().sort((a,b)=>b.doneAt-a.doneAt).slice(0,12);
 const missed=S.missions.filter(m=>m.status==='missed').sort(by).reverse().slice(0,6);
 const boss=curBoss();const past=S.bosses.filter(b=>b!==boss).slice(-3).reverse();
 const sec=(h,a,e)=>`<div class="sec"><h2>${h}</h2></div><div class="list">${a.map(missionItem).join('')||`<div class="empty">${e}</div>`}</div>`;
 return topBar('Missões')+easeBanner()+`<div class="row" style="margin-top:12px"><button class="btn pri" data-act="newTask">${ic('plus')} Nova tarefa manual</button><span class="small mute">Diária: +${S.eco.daily.xp} XP/+${S.eco.daily.coins} · Semanal: +${S.eco.weekly.xp} XP/+${S.eco.weekly.coins} · Boss: +${S.eco.boss.xp} XP/+${S.eco.boss.coins}</span></div>`
 +sec('Hoje',td,'Sem missões para hoje. Dia de descanso ou tudo feito.')
 +(late.length?sec('Pendentes de outros dias',late,''):'')
 +sec('Próximos 7 dias',wk,'Nada agendado.')
 +`<div class="sec"><h2>Boss do mês</h2></div>${boss?bossCard(boss):''}`
 +(blocked.length?sec('Com dificuldade',blocked,''):'')
 +sec('Concluídas recentemente',done,'Nenhuma missão concluída ainda. A primeira está no Painel.')
 +(missed.length?`<div class="sec"><h2>Não realizadas</h2><span class="small mute">O conteúdo voltou para o plano automaticamente. Nada vira dívida.</span></div><div class="list">${missed.map(missionItem).join('')}</div>`:'')
 +(past.length?`<div class="sec"><h2>Bosses anteriores</h2></div><div class="list">${past.map(b=>`<div class="item"><span class="tag k-boss">${MESL[+b.month.slice(5)-1]}</span><div class="grow">${esc(b.title)}</div><span class="small ${b.status==='done'?'st-done':'mute'}">${b.status==='done'?'Derrotado':'Encerrado'}</span></div>`).join('')}</div>`:'');
}
function missionModal(id){
 const m=mById(id);if(!m) return;
 const editable=m.status==='pending'||m.status==='started'||m.status==='blocked';
 openModal(`<span class="tag k-${m.kind}">${KIND[m.kind]}</span> <span class="tag st-${m.status}">${STATUS[m.status]}</span>
 <h2 style="margin:12px 0 6px">${esc(m.title)}</h2><p class="mute">${fmtD(m.date)}${m.time?' · '+m.time:''}</p><p>${esc(m.desc||'')}</p>${missionMeta(m)}
 <div class="grid" style="gap:10px">${material(m)}<div class="box"><h4>${ic('edit')} Exercício prático</h4><p>${esc(m.exercise||'—')}</p><p class="small mute" style="margin-top:6px">Para concluir: ${esc(m.criteria||'—')}</p></div></div>
 <div class="acts">${missionActions(m,false)}</div>
 ${editable&&m.status!=='blocked'?`<form class="form" data-form="resched" data-id="${m.id}" style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px"><h4>Remarcar</h4><div class="row"><input type="date" name="date" min="${today()}" value="${m.date<today()?today():m.date}" required style="max-width:200px"><button class="btn">Remarcar</button></div><div class="err" data-err></div></form>`:''}
 ${m.kind==='manual'?`<div class="acts"><button class="btn sm danger" data-act="delTask" data-id="${m.id}">${ic('trash')} Excluir tarefa</button></div>`:''}`);
}
function completeModal(id){
 const m=mById(id);if(!m) return;
 const sec=missionSec(id)+(S.timer&&S.timer.missionId===id?Math.round(S.timer.total-tRem()):0);
 const pre=sec>=60?Math.round(sec/60):m.minutes;const r=reward(m);
 openModal(`<h2>Concluir missão</h2><p class="mute" style="margin:6px 0 12px">${esc(m.title)}</p>
 <form class="form" data-form="complete" data-id="${m.id}">
  <div class="box"><h4>Critério de conclusão</h4><p>${esc(m.criteria||'Atividade realizada.')}</p></div>
  <label class="chk"><input type="checkbox" name="ok" required><span>Fiz a atividade e cumpri o critério acima.</span></label>
  ${m.step==='study'?'':`<label class="chk"><input type="checkbox" name="nohelp"><span>Resolvi sem consultar a resposta.</span></label>`}
  <label class="f">Minutos estudados<input type="number" name="min" min="0" max="600" value="${pre}" inputmode="numeric"></label>
  <p class="small mute">Recompensa: +${r.xp} XP e +${r.coins} moedas. O tempo sozinho não dá XP; conta a atividade concluída.</p>
  <div class="err" data-err></div>
  <div class="acts"><button class="btn pri">${ic('check')} Confirmar conclusão</button><button type="button" class="btn ghost" data-act="cant" data-id="${m.id}">Não consegui</button></div>
 </form>`);
}
function diffForm({missionId='',lessonId='',topic=''}){
 const ls=orderedLessons();
 openModal(`<h2>O que aconteceu?</h2><p class="mute" style="margin:6px 0 12px">Sem punição. Vamos transformar isso em uma revisão do tamanho certo.</p>
 <form class="form" data-form="diff" data-mission="${esc(missionId)}" data-topic="${esc(topic)}">
  ${missionId?'':`<label class="f">Conteúdo<select name="lesson" required><option value="">Escolha…</option>${ls.map(l=>`<option value="${l.id}" ${l.id===lessonId?'selected':''}>${esc(l.title)}</option>`).join('')}</select></label>`}
  <div>${Object.entries(REASONS).map(([k,r])=>`<label class="chk"><input type="radio" name="reason" value="${k}" required><span>${esc(r.l)}</span></label>`).join('')}</div>
  <label class="f">Detalhes (opcional)<textarea name="note" maxlength="500" placeholder="Ex.: travei na parte do laço dentro do laço"></textarea></label>
  <div class="err" data-err></div>
  <div class="acts"><button class="btn pri">Registrar e criar revisão</button></div>
 </form>`);
}
function taskForm(date){
 openModal(`<h2>Nova tarefa manual</h2><form class="form" data-form="task" style="margin-top:12px">
  <label class="f">Título<input name="title" required maxlength="120" placeholder="Ex.: Revisar anotações de vetores"></label>
  <div class="grid g2"><label class="f">Data<input type="date" name="date" min="${today()}" value="${date&&date>=today()?date:today()}" required></label><label class="f">Duração (min)<input type="number" name="min" min="5" max="240" value="20" required></label></div>
  <label class="f">Descrição<textarea name="desc" maxlength="500"></textarea></label>
  <label class="chk"><input type="checkbox" name="project"><span>É um projeto (conta para a conquista “Primeiro projeto”).</span></label>
  <p class="small mute">Tarefas manuais valem a recompensa de missão diária (+${S.eco.daily.xp} XP, +${S.eco.daily.coins} moedas).</p>
  <div class="err" data-err></div><div class="acts"><button class="btn pri">Criar tarefa</button></div></form>`);
}
function busyBlocks(d){const w=dow(d);return S.sched.commits.filter(c=>c.days.includes(w)).sort((a,b)=>toMin(a.start)-toMin(b.start))}
function chipsFor(d){
 const ms=S.missions.filter(m=>m.date===d).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 const b=S.bosses.filter(x=>x.due===d&&x.status!=='expired');
 return {ms,b};
}
function vCal(){
 const t=today(),c=cal.date;
 const nav=`<div class="row between" style="margin-bottom:14px"><div class="tabs">${[['mes','Mês'],['semana','Semana'],['dia','Dia']].map(([k,l])=>`<button class="btn sm ${cal.mode===k?'on':''}" data-act="calMode" data-m="${k}">${l}</button>`).join('')}</div><div class="row"><button class="btn icon" data-act="calMove" data-d="-1" aria-label="Anterior">${ic('up').replace('<svg','<svg style="transform:rotate(-90deg)"')}</button><button class="btn sm" data-act="calToday">Hoje</button><button class="btn icon" data-act="calMove" data-d="1" aria-label="Próximo">${ic('up').replace('<svg','<svg style="transform:rotate(90deg)"')}</button><button class="btn sm pri" data-act="newTask" data-date="${c}">${ic('plus')} Tarefa</button></div></div>`;
 const chip=m=>{const late=(m.status==='pending'||m.status==='started')&&m.date<t;return `<div class="chip ${m.kind} ${m.status} ${late?'late':''}" data-act="mission" data-id="${m.id}" title="${esc(m.title)}">${m.time?m.time+' ':''}${esc(m.title)}</div>`};
 const bchip=b=>`<div class="chip boss" data-act="go" data-v="missoes">${esc(b.title)}</div>`;
 let body='',title='';
 if(cal.mode==='mes'){
  const d0=pd(c),first=ymd(new Date(d0.getFullYear(),d0.getMonth(),1)),start=wkStart(first),mon=d0.getMonth();
  title=MESL[mon]+' '+d0.getFullYear();
  body=`<div class="cal">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>`<div class="h">${x}</div>`).join('')}`;
  for(let i=0;i<42;i++){const d=addD(start,i),day=S.sched.days[dow(d)],{ms,b}=chipsFor(d),rest=!day.on;
   body+=`<div class="day ${pd(d).getMonth()!==mon?'out':''} ${d===t?'today':''} ${rest?'rest':''}" data-act="calDay" data-d="${d}"><div class="n"><span>${pd(d).getDate()}</span>${rest?'<span class="mute" style="font-weight:400">descanso</span>':''}</div>${b.map(bchip).join('')}${ms.slice(0,3).map(chip).join('')}${ms.length>3?`<div class="small mute">+${ms.length-3}</div>`:''}</div>`}
  body+='</div><p class="small mute" style="margin-top:10px">Verde: diária · Azul: desafio semanal · Amarelo: revisão · Laranja: boss · Vermelho: atrasada. Toque em um dia para ver detalhes.</p>';
 } else if(cal.mode==='semana'){
  const s=wkStart(c);title='Semana de '+fmtD(s);
  body='<div class="list">';
  for(let i=0;i<7;i++){const d=addD(s,i),day=S.sched.days[dow(d)],{ms,b}=chipsFor(d);
   body+=`<div class="card" style="padding:14px;${d===t?'border-color:var(--acc)':''}"><div class="row between"><b class="clk" data-act="calDay" data-d="${d}" style="cursor:pointer">${fmtD(d)}</b><span class="small mute">${day.on?'Estudo '+day.start+' · '+day.min+' min':'Descanso'}${busyBlocks(d).length?' · '+busyBlocks(d).map(x=>esc(x.label)).join(', '):''}</span></div>${(b.length||ms.length)?`<div class="list" style="margin-top:8px">${b.map(x=>`<div class="item"><span class="tag k-boss">Prazo do boss</span><div class="grow">${esc(x.title)}</div></div>`).join('')}${ms.map(missionItem).join('')}</div>`:''}</div>`}
  body+='</div>';
 } else {
  const day=S.sched.days[dow(c)],{ms,b}=chipsFor(c);title=DOWL[dow(c)]+', '+pd(c).getDate()+' de '+MESL[pd(c).getMonth()];
  const rows=[...busyBlocks(c).map(x=>({t:x.start,h:`<div class="blk"><b>${esc(x.label)}</b> · ${x.start}–${x.end} · sem estudos neste horário</div>`})),
   ...(day.on?[{t:day.start,h:`<div class="box"><b>Janela de estudo</b> · ${day.min} min</div>`}]:[]),
   ...ms.map(m=>({t:m.time||'—',h:missionItem(m)})),...b.map(x=>({t:'—',h:`<div class="item"><span class="tag k-boss">Prazo do boss</span><div class="grow">${esc(x.title)}</div></div>`}))].sort((a,b)=>a.t.localeCompare(b.t));
  body=`${day.on?'':'<div class="empty" style="margin-bottom:12px">Dia de descanso. Nada é cobrado hoje.</div>'}<div class="tl">${rows.map(r=>`<div class="t">${r.t}</div><div>${r.h}</div>`).join('')||'<div></div><div class="empty">Sem compromissos.</div>'}</div>`;
 }
 return topBar('Calendário')+`<h2 style="margin-bottom:12px">${title}</h2>`+nav+body;
}
const SS={dominada:['Dominada','check'],andamento:['Em andamento','play'],disponivel:['Disponível','star'],bloqueada:['Bloqueada','lock']};
function vArvore(){
 const techs=[];orderedLessons().forEach(l=>{if(!techs.includes(l.tech)) techs.push(l.tech)});
 const cnt={dominada:0,andamento:0,disponivel:0,bloqueada:0};S.lessons.forEach(l=>cnt[skillState(l)]++);
 return topBar('Árvore de habilidades')+`<p class="mute" style="max-width:72ch">Cada tecnologia sobe por níveis. Uma habilidade só desbloqueia com exercícios e desafios concluídos, não com XP. Toque em uma habilidade para ver o que falta.</p>
 <div class="row" style="margin:12px 0 18px">${Object.entries(SS).map(([k,[l,i]])=>`<span class="tag sk-${k}">${ic(i)} ${l}: ${cnt[k]}</span>`).join('')}</div>
 <div class="tree">${techs.map(t=>{const ls=techLessons(t),dom=ls.filter(l=>l.mastered).length,req=(TECHREQ[t]||[]).filter(x=>techLessons(x).length);
  return `<section class="card"><div class="row between"><h3>${esc(t)}</h3><span class="small mute">${dom}/${ls.length} dominadas</span></div>${req.length?`<p class="small mute">Requer: ${req.map(esc).join(', ')}</p>`:''}
  <ol class="nodes">${ls.map((l,i)=>{const st=skillState(l);return `<li class="node sk-${st}" data-act="skill" data-id="${l.id}" tabindex="0" role="button" aria-label="${esc(l.title)}: ${SS[st][0]}"><span class="dot">${ic(SS[st][1])}</span><span class="nt"><small>Nv ${i+1} · ${SS[st][0]}</small>${esc(l.title)}</span></li>`}).join('')}</ol></section>`}).join('')||'<div class="empty">Nenhuma habilidade. Adicione conteúdos na trilha.</div>'}</div>`;
}
function skillModal(id){
 const L=lesson(id);if(!L) return;const st=skillState(L),rs=skillReqs(L),i=techLessons(L.tech).indexOf(L);
 const mast=[['2 exercícios ou desafios concluídos ('+L.practiceCount+'/2)',L.practiceCount>=2],['Usada em um projeto',L.project],['Consegue explicar sem consultar',L.explain]];
 openModal(`<span class="tag sk-${st}">${ic(SS[st][1])} ${SS[st][0]}</span><h2 style="margin:10px 0 4px">${esc(L.title)}</h2><p class="mute">${esc(L.tech)} · Nível ${i+1} · ${esc(L.objective)}</p>
 <div class="box" style="margin-top:12px"><h4>${ic('lock')} Para desbloquear</h4>${rs.length?rs.map(r=>`<p class="req ${r.ok?'ok':''}">${ic(r.ok?'check':'x')}<span>${esc(r.t)}</span></p>`).join(''):'<p class="small mute">Sem pré-requisitos: é o ponto de partida.</p>'}${st!=='bloqueada'&&rs.some(r=>!r.ok)?'<p class="small mute">Já liberada porque você começou a estudar este conteúdo.</p>':''}</div>
 <div class="box" style="margin-top:10px"><h4>${ic('trophy')} Para dominar</h4>${mast.map(([t,ok])=>`<p class="req ${ok?'ok':''}">${ic(ok?'check':'x')}<span>${esc(t)}</span></p>`).join('')}</div>
 <div class="acts"><button class="btn" data-act="openLes" data-id="${L.id}">Ver na trilha</button></div>`);
}
function vTrilha(){
 const techs=[...new Set(S.lessons.map(l=>l.tech))].sort();
 return topBar('Trilha e aulas')+`<p class="mute" style="max-width:70ch">Conteúdos em ordem. O plano segue esta ordem: estudar em partes curtas, depois praticar. Um conteúdo só fica <b>dominado</b> com pelo menos 2 práticas, uso em projeto e a capacidade de explicar.</p>
 <div class="row" style="margin:14px 0"><input id="q" placeholder="Buscar conteúdo…" style="max-width:300px" aria-label="Buscar"><select id="qt" style="max-width:200px" aria-label="Tecnologia"><option value="">Todas as tecnologias</option>${techs.map(t=>`<option>${esc(t)}</option>`).join('')}</select><button class="btn" data-act="addPhase">${ic('plus')} Nova fase</button></div>`
 +S.phases.map((p,pi)=>{const ls=S.lessons.filter(l=>l.phaseId===p.id);const pr=ls.filter(l=>l.practiceCount>0).length;
  return `<section class="phase" style="margin-top:22px"><div class="sec" style="margin-top:0"><h2>${esc(p.name)}</h2><span class="small mute">${pr}/${ls.length} praticados</span>
  <button class="btn icon sm" data-act="phMove" data-id="${p.id}" data-d="-1" ${pi===0?'disabled':''} aria-label="Subir fase">${ic('up')}</button><button class="btn icon sm" data-act="phMove" data-id="${p.id}" data-d="1" ${pi===S.phases.length-1?'disabled':''} aria-label="Descer fase">${ic('down')}</button><button class="btn sm" data-act="phEdit" data-id="${p.id}">${ic('edit')} Renomear</button><button class="btn sm danger" data-act="phDel" data-id="${p.id}">${ic('trash')}</button><button class="btn sm" data-act="lesNew" data-id="${p.id}">${ic('plus')} Conteúdo</button></div>
  <div class="list">${ls.map((l,i)=>{const st=lstatus(l),u=safeUrl(l.url);return `<details class="les" data-text="${esc((l.title+' '+l.tech+' '+l.source).toLowerCase())}" data-tech="${esc(l.tech)}"><summary><span class="tag ${LST[st][1]}">${LST[st][0]}</span><span style="flex:1;font-weight:600">${esc(l.title)}</span><span class="small mute">${esc(l.tech)} · ${l.minutes} min</span></summary><div class="body">
   <dl class="kv"><dt>Objetivo</dt><dd>${esc(l.objective)}</dd><dt>Resumo</dt><dd>${esc(l.summary)}</dd><dt>Fonte</dt><dd>${esc(l.source)}</dd><dt>Link</dt><dd>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a>`:'—'}</dd>${l.hint?`<dt>Termos de busca</dt><dd>${esc(l.hint)}</dd>`:''}<dt>Exercício</dt><dd>${esc(l.exercise)}</dd><dt>Critério</dt><dd>${esc(l.criteria)}</dd><dt>Progresso</dt><dd>Estudo ${Math.min(l.studyDone,parts(l))}/${parts(l)} partes · ${l.practiceCount} prática(s)</dd></dl>
   <div class="box"><h4>Domínio</h4><label class="chk"><input type="checkbox" disabled ${l.practiceCount>=2?'checked':''}><span>2 práticas ou mais (${l.practiceCount} até agora; desafios semanais contam)</span></label><label class="chk"><input type="checkbox" data-chg="lproj" data-id="${l.id}" ${l.project?'checked':''}><span>Usei em um projeto</span></label><label class="chk"><input type="checkbox" data-chg="lexp" data-id="${l.id}" ${l.explain?'checked':''}><span>Consigo explicar sem consultar</span></label>
   ${l.mastered?`<span class="tag st-done">${ic('check')} Dominado</span> <button class="btn sm ghost" data-act="lUnmaster" data-id="${l.id}">Desfazer</button>`:`<button class="btn sm pri" data-act="lMaster" data-id="${l.id}" ${l.practiceCount>=2&&l.project&&l.explain?'':'disabled'}>Marcar como dominado</button>`}</div>
   <div class="row"><button class="btn sm" data-act="lesEdit" data-id="${l.id}">${ic('edit')} Editar</button><button class="btn icon sm" data-act="lesMove" data-id="${l.id}" data-d="-1" ${i===0?'disabled':''} aria-label="Subir">${ic('up')}</button><button class="btn icon sm" data-act="lesMove" data-id="${l.id}" data-d="1" ${i===ls.length-1?'disabled':''} aria-label="Descer">${ic('down')}</button><button class="btn sm" data-act="lesDiff" data-id="${l.id}">Registrar dificuldade</button><button class="btn sm danger" data-act="lesDel" data-id="${l.id}">${ic('trash')} Excluir</button></div>
  </div></details>`}).join('')||'<div class="empty">Fase vazia. Adicione um conteúdo.</div>'}</div></section>`}).join('')
 +(S.phases.length?'':'<div class="empty">Nenhuma fase. Crie uma para começar.</div>')+'<div class="empty" id="qnone" hidden>Nenhum conteúdo encontrado.</div>';
}
function lessonForm(id,phaseId){
 const l=id?lesson(id):{title:'',tech:'',minutes:30,objective:'',summary:'',exercise:'',criteria:'',source:'',url:'',hint:'',phaseId};
 openModal(`<h2>${id?'Editar conteúdo':'Novo conteúdo'}</h2><form class="form" data-form="lesson" data-id="${id||''}" style="margin-top:12px">
 <label class="f">Nome do conteúdo<input name="title" required maxlength="120" value="${esc(l.title)}"></label>
 <div class="grid g3"><label class="f">Tecnologia<input name="tech" required maxlength="40" value="${esc(l.tech)}"></label><label class="f">Duração (min)<input type="number" name="minutes" min="5" max="600" required value="${l.minutes}"></label><label class="f">Fase<select name="phase">${S.phases.map(p=>`<option value="${p.id}" ${p.id===l.phaseId?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label></div>
 <label class="f">Objetivo de aprendizagem<input name="objective" required maxlength="300" value="${esc(l.objective)}"></label>
 <label class="f">Resumo do que será aprendido<textarea name="summary" maxlength="600">${esc(l.summary)}</textarea></label>
 <div class="grid g2"><label class="f">Professor ou fonte<input name="source" maxlength="120" value="${esc(l.source)}"></label><label class="f">Link (https://)<input name="url" type="url" maxlength="400" value="${esc(l.url)}" placeholder="https://"></label></div>
 <label class="f">Termos de busca no canal/documentação<input name="hint" maxlength="160" value="${esc(l.hint)}"></label>
 <label class="f">Exercício prático<textarea name="exercise" required maxlength="600">${esc(l.exercise)}</textarea></label>
 <label class="f">Critérios para concluir<input name="criteria" required maxlength="300" value="${esc(l.criteria)}"></label>
 <div class="err" data-err></div><div class="acts"><button class="btn pri">Salvar</button></div></form>`);
}
function vRevisao(){
 const open=S.diffs.filter(d=>!d.resolved),done=S.diffs.filter(d=>d.resolved).slice(0,10);
 const cnt={};S.diffs.forEach(d=>cnt[d.reason]=(cnt[d.reason]||0)+1);const mx=Math.max(1,...Object.values(cnt));
 const row=d=>`<div class="card" style="padding:14px"><div class="row between"><b>${esc(d.topic)}</b><span class="small mute">${dt(d.at)}</span></div><p class="small row"><span class="tag k-review">${esc(REASONS[d.reason].l)}</span>${d.skill?`<span class="tag">${ic('tree')} ${esc(d.skill)}</span>`:''}</p>${d.note?`<p class="small mute">“${esc(d.note)}”</p>`:''}<p class="small" style="margin-top:6px"><b>Sugestão:</b> ${esc(REASONS[d.reason].sug)}</p>${d.resolved?`<p class="small st-done">${ic('check')} Superada em ${dt(d.resolvedAt)}</p>`:`<div class="acts" style="margin-top:10px"><button class="btn sm" data-act="retryD" data-id="${d.id}">Tentar novamente hoje</button><button class="btn sm ghost" data-act="resolveD" data-id="${d.id}">Marcar como superada</button></div>`}</div>`;
 return topBar('Revisão e recuperação')+`<p class="mute" style="max-width:70ch">Errar faz parte. Cada dificuldade vira uma revisão mais simples no seu plano, sem perder XP. Ao concluir a revisão, a dificuldade fica como superada.</p>${easeBanner()}<div class="row" style="margin:14px 0"><button class="btn pri" data-act="newDiff">${ic('plus')} Registrar dificuldade</button></div>
 <div class="sec"><h2>Em aberto</h2></div><div class="grid g2">${open.map(row).join('')||'<div class="empty">Nada em aberto.</div>'}</div>
 <div class="sec"><h2>Motivos mais comuns</h2></div><div class="card"><div class="list">${Object.entries(REASONS).map(([k,r])=>`<div class="hrow"><span class="small">${esc(r.l)}</span><div class="bar"><i style="width:${(cnt[k]||0)/mx*100}%"></i></div><span class="v">${cnt[k]||0}</span></div>`).join('')}</div></div>
 ${done.length?`<div class="sec"><h2>Superadas</h2></div><div class="grid g2">${done.map(row).join('')}</div>`:''}`;
}
function vTimer(){
 const t=S.timer,act=S.missions.filter(m=>m.status==='pending'||m.status==='started').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,20);
 const rem=t?Math.ceil(tRem()):0;
 const recent=S.sessions.slice(-8).reverse();
 return topBar('Timer de estudos')+`<div class="grid g2"><div class="card">
 ${t?`<p class="mute" style="text-align:center">${esc(t.label)}</p><div class="clock" id="clock">${pad(Math.floor(rem/60))}:${pad(rem%60)}</div><div class="bar" style="margin-bottom:16px"><i style="width:${(1-tRem()/t.total)*100}%"></i></div>
  <div class="acts" style="justify-content:center">${t.running?`<button class="btn pri" data-act="tpause">${ic('pause')} Pausar</button>`:`<button class="btn pri" data-act="tresume" ${rem<=0?'disabled':''}>${ic('play')} Continuar</button>`}<button class="btn" data-act="tfinish">Finalizar</button><button class="btn ghost danger" data-act="tdiscard">Descartar</button></div>
  <p class="small mute" style="text-align:center;margin-top:12px">O tempo continua contando mesmo se você atualizar a página. Finalizar registra o tempo; o XP vem só ao concluir a missão.</p>`
 :`<form class="form" data-form="timer"><label class="f">Missão<select name="mission"><option value="">Estudo livre</option>${act.map(m=>`<option value="${m.id}">${esc(fmtD(m.date)+' · '+m.title)}</option>`).join('')}</select></label>
  <div><span class="small mute">Duração</span><div class="row" style="margin-top:6px">${[10,15,25,45].map((n,i)=>`<label class="btn sm" style="gap:6px"><input type="radio" name="dur" value="${n}" ${i===1?'checked':''}>${n} min</label>`).join('')}<label class="btn sm" style="gap:6px"><input type="radio" name="dur" value="c">Personalizado</label></div></div>
  <label class="f">Minutos personalizados<input type="number" name="custom" min="1" max="240" placeholder="Ex.: 20"></label><div class="err" data-err></div>
  <button class="btn pri">${ic('play')} Iniciar timer</button></form>`}
 </div><div class="card"><h3>Sessões recentes</h3><p class="small mute">Total estudado: ${hm(studiedSec())}</p><div class="list" style="margin-top:10px">${recent.map(s=>{const m=mById(s.missionId);return `<div class="item"><div class="grow"><div style="font-weight:600">${esc(m?m.title:'Estudo livre')}</div><div class="small mute">${dt(s.at)} · ${s.src}</div></div><b>${hm(s.sec)}</b></div>`}).join('')||'<div class="empty">Nenhuma sessão ainda.</div>'}</div></div></div>`;
}
function vLoja(){
 const avail=S.purchases.filter(p=>p.status==='disponivel'),used=S.purchases.filter(p=>p.status==='usado').slice(0,15);
 return topBar('Loja de recompensas')+`<div class="grid g3">${S.shop.map(i=>`<div class="card"><div class="row between"><h3>${esc(i.name)}</h3><span class="pill coin">${ic('coin')} ${i.price}</span></div>
  <div class="acts"><button class="btn pri" data-act="buy" data-id="${i.id}" ${S.coins<i.price?'disabled':''}>${S.coins<i.price?'Faltam '+(i.price-S.coins)+' moedas':'Comprar'}</button></div>
  <form class="row" data-form="price" data-id="${i.id}" style="margin-top:10px"><input type="number" name="price" min="1" max="9999" value="${i.price}" style="max-width:110px" aria-label="Preço"><button class="btn sm">Salvar preço</button><button type="button" class="btn sm danger" data-act="delItem" data-id="${i.id}" aria-label="Remover">${ic('trash')}</button></form></div>`).join('')||'<div class="empty">A loja está vazia. Adicione uma recompensa abaixo.</div>'}</div>
 <div class="sec"><h2>Nova recompensa</h2></div><form class="card row" data-form="item"><input name="name" required maxlength="80" placeholder="Ex.: Pedir uma pizza" style="flex:2;min-width:200px"><input type="number" name="price" required min="1" max="9999" placeholder="Preço" style="max-width:120px"><button class="btn pri">${ic('plus')} Adicionar</button><div class="err" data-err style="flex-basis:100%"></div></form>
 <div class="sec"><h2>Disponíveis para resgate</h2></div><div class="list">${avail.map(p=>`<div class="item"><span class="tag k-daily">Disponível</span><div class="grow"><b>${esc(p.name)}</b><div class="small mute">Comprado em ${dt(p.at)} por ${p.price} moedas</div></div><button class="btn sm pri" data-act="useP" data-id="${p.id}">Usar agora</button></div>`).join('')||'<div class="empty">Nenhuma recompensa guardada.</div>'}</div>
 <div class="sec"><h2>Histórico de compras</h2></div><div class="list">${used.map(p=>`<div class="item"><span class="tag">Utilizada</span><div class="grow">${esc(p.name)}<div class="small mute">Comprada ${dt(p.at)} · usada ${dt(p.usedAt)}</div></div><span class="small">${p.price} moedas</span></div>`).join('')||'<div class="empty">Nada utilizado ainda.</div>'}</div>`;
}
function compState(c){const a=c.auto.map(([t,f,n])=>{const v=f();return {t,v,n,ok:v>=n}});return {a,ok:a.every(x=>x.ok),done:S.comp[c.id]}}
function evidModal(id){
 const c=COMP.find(x=>x.id===id);if(!c) return;
 openModal(`<h2>Provar competência</h2><p class="mute" style="margin:6px 0 12px">${esc(c.n)}: ${esc(c.d)}</p><form class="form" data-form="evid" data-id="${c.id}">
 <div><h4>Confirme cada critério</h4>${c.ev.map((e,i)=>`<label class="chk"><input type="checkbox" name="c${i}"><span>${esc(e)}</span></label>`).join('')}</div>
 <label class="f">Link do projeto (GitHub, CodePen, página publicada…)<input type="url" name="url" required placeholder="https://"></label>
 <label class="f">Como você verificou? (mínimo 20 caracteres)<textarea name="note" required maxlength="600" placeholder="Ex.: abri no celular em 360px e no notebook; a media query muda o menu para coluna."></textarea></label>
 <div class="err" data-err></div><button class="btn pri">Desbloquear conquista</button></form>`);
}
function vConq(){
 const n=ACH.filter(a=>S.ach[a[0]]).length,cn=COMP.filter(c=>S.comp[c.id]).length;
 const comp=`<div class="sec"><h2>Conquistas por competência</h2><span class="small mute">${cn} de ${COMP.length}</span></div><p class="mute" style="max-width:72ch">Só desbloqueiam com prova prática: exercícios concluídos aqui e, quando indicado, o link do seu projeto e a confirmação de cada critério.</p>
 <div class="grid g2" style="margin-top:12px">${COMP.map(c=>{const st=compState(c),d=st.done;return `<div class="card ach ${d?'on':'off'}" style="align-items:flex-start"><div class="ico">${ic(d?'trophy':'lock',22)}</div><div style="flex:1"><b>${esc(c.n)}</b><div class="small mute">${esc(c.d)}</div>
  ${st.a.map(x=>`<p class="req small ${x.ok?'ok':''}">${ic(x.ok?'check':'x')}<span>${esc(x.t)} (${Math.min(x.v,x.n)}/${x.n})</span></p>`).join('')}
  ${c.ev?`<p class="req small ${d?'ok':''}">${ic(d?'check':'x')}<span>Prova do projeto: ${c.ev.map(esc).join('; ')}</span></p>`:''}
  ${d?`<div class="small st-done">Conquistada em ${dt(d.at)}${d.url&&safeUrl(d.url)?` · <a href="${esc(d.url)}" target="_blank" rel="noopener">ver projeto</a>`:''}</div>`:c.ev?`<button class="btn sm ${st.ok?'pri':''}" data-act="evid" data-id="${c.id}" ${st.ok?'':'disabled'} style="margin-top:6px">${st.ok?'Enviar prova':'Complete os exercícios primeiro'}</button>`:''}</div></div>`}).join('')}</div>`;
 return topBar('Conquistas')+`<p class="mute">${n} de ${ACH.length} conquistas de jornada desbloqueadas.</p>${S.titles.length?`<p style="margin-top:6px">Títulos de boss: ${S.titles.map(esc).join(' · ')}</p>`:''}<div class="grid g2" style="margin-top:14px">${ACH.map(a=>{const on=S.ach[a[0]];return `<div class="card ach ${on?'on':'off'}"><div class="ico">${ic(on?a[3]:'shield',22)}</div><div><b>${esc(a[1])}</b><div class="small mute">${esc(a[2])}</div><div class="small ${on?'st-done':'mute'}">${on?'Desbloqueada em '+dt(on):'Bloqueada'}</div></div></div>`}).join('')}</div>`+comp;
}
function vRel(){
 const wk=wkStart(today()),weeks=[];for(let i=7;i>=0;i--) weeks.push(addD(wk,-7*i));
 const dm=doneMissions(),cnt={},sec={};dm.forEach(m=>{const w=wkStart(ymd(new Date(m.doneAt)));cnt[w]=(cnt[w]||0)+1});
 S.sessions.forEach(s=>{const w=wkStart(ymd(new Date(s.at)));sec[w]=(sec[w]||0)+s.sec});
 const mxX=Math.max(1,...weeks.map(w=>S.xpw[w]||0)),mxS=Math.max(1,...weeks.map(w=>sec[w]||0));
 const by={};S.lessons.forEach(l=>{const b=by[l.tech]=by[l.tech]||{n:0,e:0,p:0,d:0,s:0};b.n++;const st=lstatus(l);if(st==='estudando')b.e++;if(st==='praticado')b.p++;if(st==='dominado')b.d++});
 S.sessions.forEach(s=>{const t=(s.tech||'').split(',')[0].trim();if(t&&by[t]) by[t].s+=s.sec});
 const studied=Object.entries(by).filter(([,b])=>b.e+b.p+b.d>0||b.s>0);
 const dc={};S.diffs.forEach(d=>dc[d.reason]=(dc[d.reason]||0)+1);const topD=Object.entries(dc).sort((a,b)=>b[1]-a[1]);
 const bosses=S.bosses.filter(b=>b.status==='done');
 return topBar('Relatórios')+`<div class="grid g4"><div class="card stat"><span class="small mute">XP total</span><b>${S.xp}</b></div><div class="card stat"><span class="small mute">Missões concluídas</span><b>${dm.length}</b></div><div class="card stat"><span class="small mute">Horas estudadas</span><b>${(studiedSec()/3600).toFixed(1).replace('.',',')}h</b></div><div class="card stat"><span class="small mute">Bosses derrotados</span><b>${bosses.length}</b></div></div>
 <div class="grid g2" style="margin-top:16px"><div class="card"><h3>XP por semana</h3><div class="list" style="margin-top:12px">${weeks.map(w=>`<div class="hrow"><span class="small mute">${fmtD(w).split(', ')[1]}</span><div class="bar"><i style="width:${(S.xpw[w]||0)/mxX*100}%"></i></div><span class="v small">${S.xpw[w]||0} XP · ${cnt[w]||0} missões</span></div>`).join('')}</div></div>
 <div class="card"><h3>Tempo de estudo por semana</h3><div class="list" style="margin-top:12px">${weeks.map(w=>`<div class="hrow"><span class="small mute">${fmtD(w).split(', ')[1]}</span><div class="bar"><i style="width:${(sec[w]||0)/mxS*100}%;background:var(--info)"></i></div><span class="v small">${hm(sec[w]||0)}</span></div>`).join('')}</div></div></div>
 <div class="card" style="margin-top:16px"><h3>Evolução das habilidades</h3><p class="small mute">Por tecnologia: conteúdos estudando, praticados e dominados.</p><div class="list" style="margin-top:12px">${studied.map(([t,b])=>`<div class="hrow"><span class="small"><b>${esc(t)}</b></span><div class="bar" style="display:flex"><i style="width:${b.d/b.n*100}%;border-radius:0"></i><i style="width:${b.p/b.n*100}%;border-radius:0;opacity:.55"></i><i style="width:${b.e/b.n*100}%;border-radius:0;background:var(--info);opacity:.6"></i></div><span class="v small">${b.d} dom · ${b.p} prat · ${b.e} est / ${b.n}${b.s?' · '+hm(b.s):''}</span></div>`).join('')||'<div class="empty">Nenhuma tecnologia estudada ainda. Conclua sua primeira missão.</div>'}</div></div>
 <div class="grid g2" style="margin-top:16px"><div class="card"><h3>Principais dificuldades</h3><div class="list" style="margin-top:10px">${topD.map(([k,n])=>`<div class="item"><div class="grow">${esc(REASONS[k].l)}</div><b>${n}</b></div>`).join('')||'<div class="empty">Nenhuma dificuldade registrada.</div>'}</div></div>
 <div class="card"><h3>Bosses</h3><div class="list" style="margin-top:10px">${S.bosses.slice().reverse().map(b=>`<div class="item"><span class="tag k-boss">${MESL[+b.month.slice(5)-1]}</span><div class="grow">${esc(b.title)}</div><span class="small ${b.status==='done'?'st-done':'mute'}">${{done:'Derrotado',active:'Em andamento',expired:'Encerrado'}[b.status]}</span></div>`).join('')||'<div class="empty">Nenhum boss ainda.</div>'}</div></div></div>
 <div class="card" style="margin-top:16px"><h3>Histórico de atividades</h3><div class="list" style="margin-top:10px">${S.log.slice(0,40).map(e=>`<div class="item"><div class="grow"><div>${esc(e.label)}</div><div class="small mute">${dt(e.at)}</div></div><span class="small" style="white-space:nowrap">${e.xp?'+'+e.xp+' XP ':''}${e.coins?(e.coins>0?'+':'')+e.coins+' moedas':''}</span></div>`).join('')||'<div class="empty">Sem atividades ainda.</div>'}</div></div>`;
}
function vAjustes(){
 const s=S.sched,e=S.eco;
 return topBar('Ajustes')+accountCard()+`<div class="grid g2" style="margin-top:16px">
 <form class="card form" data-form="player"><h3>Jogador</h3><label class="f">Nome do jogador<input name="name" required maxlength="30" value="${esc(S.player.name)}"></label><label class="f">Início da campanha de 90 dias<input type="date" name="created" value="${S.created}" required></label><div class="err" data-err></div><button class="btn pri">Salvar</button></form>
 <div class="card form"><h3>Tema visual</h3><div class="tabs"><button class="btn ${S.theme!=='light'?'on':''}" data-act="theme" data-t="dark">Escuro</button><button class="btn ${S.theme==='light'?'on':''}" data-act="theme" data-t="light">Claro</button></div>
 <h3 style="margin-top:10px">Backup</h3><p class="small mute">Exporte um arquivo .json para guardar uma cópia. Para trazer o progresso da versão antiga, exporte lá e importe aqui.</p><div class="row"><button class="btn" data-act="export">Baixar backup (.json)</button><button class="btn" data-act="copyJson">Copiar dados</button></div>
 <label class="f">Importar backup<input type="file" accept=".json,application/json" id="impFile"></label><details><summary class="small mute" style="cursor:pointer">Ou cole o JSON</summary><form class="form" data-form="impText" style="margin-top:8px"><textarea name="json" placeholder="{ ... }"></textarea><button class="btn">Importar texto</button></form></details><div class="err" id="impErr"></div></div>
 </div>
 <form class="card form" data-form="routine" style="margin-top:16px"><h3>Rotina de estudos</h3><p class="small mute">Dias, duração e horário de início. O sistema não deixa marcar estudo em cima de trabalho ou faculdade.</p>
 ${[1,2,3,4,5,6,0].map(d=>`<div class="dayrow"><label class="chk" style="padding:0"><input type="checkbox" name="on${d}" ${s.days[d].on?'checked':''}><span>${DOW[d]}</span></label><input type="number" name="min${d}" min="0" max="300" value="${s.days[d].min}" aria-label="Minutos ${DOWL[d]}"><input type="time" name="st${d}" value="${s.days[d].start}" aria-label="Início ${DOWL[d]}"><span class="small mute">${busyBlocks(addD(wkStart(today()),(d+6)%7)).map(c=>esc(c.label)+' '+c.start+'–'+c.end).join(' · ')||'Sem compromissos'}</span></div>`).join('')}
 <div class="grid g3"><label class="f">Dia do desafio semanal<select name="wday">${[1,2,3,4,5,6,0].map(d=>`<option value="${d}" ${+s.weeklyDay===d?'selected':''}>${DOWL[d]}</option>`).join('')}</select></label><label class="f">Duração do desafio (min)<input type="number" name="wmin" min="30" max="120" value="${s.weeklyMin}"></label><label class="f">Máximo por missão diária (min)<input type="number" name="dmax" min="10" max="30" value="${s.dailyMax}"></label></div>
 <h3 style="margin-top:8px">Compromissos fixos</h3>
 ${s.commits.map((c,i)=>`<div class="box form" style="gap:8px"><div class="row"><input name="cl${i}" value="${esc(c.label)}" maxlength="40" style="flex:1;min-width:140px" aria-label="Nome"><input type="time" name="cs${i}" value="${c.start}" style="max-width:130px" aria-label="Início"><input type="time" name="ce${i}" value="${c.end}" style="max-width:130px" aria-label="Fim"><button type="button" class="btn icon sm danger" data-act="delCommit" data-i="${i}" aria-label="Remover compromisso">${ic('trash')}</button></div><div class="row">${[1,2,3,4,5,6,0].map(d=>`<label class="chk" style="padding:0 6px 0 0"><input type="checkbox" name="cd${i}_${d}" ${c.days.includes(d)?'checked':''}><span class="small">${DOW[d]}</span></label>`).join('')}</div></div>`).join('')}
 <div class="row"><button type="button" class="btn sm" data-act="addCommit">${ic('plus')} Compromisso</button></div>
 <div class="err" data-err></div><button class="btn pri">Salvar rotina e replanejar</button></form>
 <form class="card form" data-form="eco" style="margin-top:16px"><h3>Economia do jogo</h3><p class="small mute">Vale para recompensas futuras. O que já foi ganho não muda.</p>
 <div class="grid g3">${[['daily','Missão diária'],['weekly','Missão semanal'],['boss','Boss mensal']].map(([k,l])=>`<div class="box form" style="gap:8px"><b>${l}</b><label class="f">XP<input type="number" name="${k}x" min="0" max="1000" value="${e[k].xp}"></label><label class="f">Moedas<input type="number" name="${k}c" min="0" max="1000" value="${e[k].coins}"></label></div>`).join('')}</div>
 <label class="f" style="max-width:280px">Bônus de 3 semanas seguidas (XP)<input type="number" name="streak" min="0" max="1000" value="${e.streak}"></label><div class="err" data-err></div><button class="btn pri">Salvar economia</button></form>
 <div class="card" style="margin-top:16px"><h3>Recomeçar</h3><p class="small mute">Apaga todo o progresso e volta ao início. Exporte um backup antes.</p><button class="btn danger" data-act="reset">Apagar progresso</button></div>`;
}
function render(){
 applyTheme();renderSide();
 const V={painel:vPainel,missoes:vMissoes,calendario:vCal,trilha:vTrilha,habilidades:vArvore,revisao:vRevisao,timer:vTimer,loja:vLoja,conquistas:vConq,relatorios:vRel,ajustes:vAjustes};
 try{$('#main').innerHTML=(V[view]||vPainel)()}catch(err){console.error(err);$('#main').innerHTML='<div class="empty">Algo deu errado ao mostrar esta tela. Seus dados estão salvos. Tente outra aba ou exporte um backup em Ajustes.</div>'}
 $('#tbar').dataset.k='';tick();
}
