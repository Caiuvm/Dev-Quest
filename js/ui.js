// DEV QUEST — Peças de interface: navegação, modais, toasts, tema.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ UI base ============ */
const NAV=[['painel','Painel','home'],['missoes','Missões','sword'],['calendario','Calendário','cal'],['trilha','Trilha e aulas','book'],['habilidades','Habilidades','tree'],['revisao','Revisão','heal'],['timer','Timer','timer'],['loja','Loja','shop'],['conquistas','Conquistas','trophy'],['relatorios','Relatórios','chart'],['ajustes','Ajustes','gear']];
let view='painel';
const cal={mode:'mes',date:today()};
function go(v){if(location.hash!=='#'+v) location.hash=v;else{view=v;render()}}
function route(){const h=location.hash.slice(1);view=NAV.some(n=>n[0]===h)?h:'painel';render();window.scrollTo(0,0)}
function toast(html,cls){const d=document.createElement('div');d.className='toast '+(cls||'');d.innerHTML=html;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),cls==='err'?6000:4200)}
function openModal(html){$('#sheet').innerHTML=`<button class="btn icon ghost x" data-act="close" aria-label="Fechar">${ic('x')}</button>`+html;$('#modal').hidden=false;const f=$('#sheet input:not([type=checkbox]):not([type=radio]),#sheet textarea,#sheet select');if(f&&matchMedia('(min-width:700px)').matches) f.focus()}
function closeModal(){$('#modal').hidden=true;$('#sheet').innerHTML=''}
function confirmBox(text,ok,fn,danger){confirmBox.fn=fn;openModal(`<h2>Confirmar</h2><p style="margin:14px 0 18px">${text}</p><div class="acts"><button class="btn ${danger?'danger':'pri'}" data-act="confirmOk">${esc(ok)}</button><button class="btn ghost" data-act="close">Cancelar</button></div>`)}
function applyTheme(){document.documentElement.classList.toggle('light',S.theme==='light')}
function renderSide(){
 $('#side').innerHTML=`<div class="logo">${ic('shield',22)}<span>DEV <b>QUEST</b></span></div>`+NAV.map(([k,l,i])=>`<a class="nav ${view===k?'on':''}" href="#${k}">${ic(i)}<span>${l}</span></a>`).join('')+`<div class="sync" id="sync">${syncLabel()}</div>`;
}
function topBar(title){
 const L=level(S.xp);
 return `<div class="top"><h1>${title}</h1><span class="pill">${ic('star')} Nível ${L.lv}</span><span class="pill">${L.cur}/${L.need} XP</span><span class="pill coin">${ic('coin')} ${S.coins} moedas</span></div>`;
}
function missionMeta(m){const r=reward(m);return `<div class="meta"><span>${ic('clock')} ${m.minutes} min</span><span>${ic('bolt')} ${DIFF[m.diff||1]}</span><span class="st-done">${ic('star')} +${r.xp} XP</span><span style="color:var(--warn)">${ic('coin')} +${r.coins} moedas</span>${m.tech?`<span class="mute">${esc(m.tech)}</span>`:''}</div>`}
function material(m){
 const u=safeUrl(m.url);
 return `<div class="box"><h4>${ic('book')} Material de estudo</h4>${m.source?`<p><b>${esc(m.source)}</b></p>`:''}${u?`<p><a href="${esc(u)}" target="_blank" rel="noopener">${ic('link')} Abrir material oficial</a></p>`:'<p class="mute">Sem link cadastrado.</p>'}${m.hint?`<p class="small mute">Procure no canal ou na documentação por: ${esc(m.hint)}</p>`:''}</div>`;
}
function missionActions(m,big){
 const late=m.date<today();
 if(m.status==='done') return `<span class="tag st-done">${ic('check')} Concluída</span>`;
 if(m.status==='missed') return `<span class="tag">Não realizada, conteúdo reprogramado sem dívida</span>`;
 if(m.status==='blocked') return `<span class="tag st-blocked">Com dificuldade</span><button class="btn sm" data-act="retryM" data-id="${m.id}">Tentar novamente</button>`;
 const lk=mLocked(m);if(lk) return `<span class="tag">${ic('lock')} Bloqueada</span><span class="small mute">Falta: ${esc(lk[0].t)}</span><a class="btn sm" href="#habilidades">Ver árvore</a>`;
 return `${m.status!=='started'?`<button class="btn ${big?'pri':'sm pri'}" data-act="start" data-id="${m.id}">${ic('play')} COMEÇAR</button>`:`<span class="tag st-started">${ic('timer')} Em andamento</span>`}<button class="btn ${big?'pri':'sm'}" data-act="complete" data-id="${m.id}">${ic('check')} CONCLUIR</button><button class="btn ${big?'':'sm'} ghost" data-act="cant" data-id="${m.id}">Não consegui</button>${big?`<button class="btn ghost" data-act="mission" data-id="${m.id}">Remarcar</button>`:''}${late&&!big?'<span class="tag" style="color:var(--bad)">Atrasada</span>':''}`;
}
function missionItem(m){
 return `<div class="item clk" data-act="mission" data-id="${m.id}"><span class="tag k-${m.kind}">${KIND[m.kind]}</span><div class="grow"><div style="font-weight:600">${esc(m.title)}</div><div class="small mute">${fmtD(m.date)}${m.time?' · '+m.time:''} · ${m.minutes} min${m.status!=='pending'?' · <span class="st-'+m.status+'">'+STATUS[m.status]+'</span>':''}${m.status==='pending'&&m.date<today()?' · <span style="color:var(--bad)">atrasada</span>':''}</div></div></div>`;
}
function recommended(){
 const t=today(),act=S.missions.filter(m=>m.status==='pending'||m.status==='started');
 const by=(a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99'));
 const st=act.filter(m=>m.status==='started').sort(by)[0];if(st) return {m:st,why:'Você já começou esta missão.'};
 const td=act.filter(m=>m.date===t).sort(by)[0];if(td) return {m:td,why:'Missão de hoje.'};
 const od=act.filter(m=>m.date<t).sort(by)[0];if(od) return {m:od,why:'Ficou de outro dia. Sem dívida: faça quando puder.'};
 const nx=act.filter(m=>m.date>t).sort(by)[0];if(nx) return {m:nx,why:`Hoje é dia de descanso. A próxima é ${fmtD(nx.date)}. Se quiser, pode adiantar.`};
 return null;
}
function lightMission(time,L,label){
 L=L||orderedLessons().filter(l=>l.studyDone>0||l.practiceCount>0).slice(-1)[0]||buildQueue(false).find(x=>x.L)?.L;
 const t=L?L.title:'seus estudos',fresh=L&&!(L.studyDone>0||L.practiceCount>0);
 return {id:'q-'+uid(),auto:false,pinned:true,kind:'review',date:today(),slot:-1,time:'',minutes:time,status:'pending',key:'quick:'+uid(),diff:1,lessonId:L?.id||'',
  title:(label||'Missão leve')+': '+t,desc:'Uma atividade curta para manter o ritmo, sem pressão.',
  exercise:!L?'Revise suas anotações e escreva uma dúvida para a próxima sessão.':fresh?`Leia ou assista os primeiros ${time} minutos de “${t}” e anote 3 ideias com suas palavras.`:`Releia o resumo de “${t}” e refaça só a primeira parte deste exercício: ${L.exercise}`,
  criteria:'Você fez a atividade e anotou o que lembrou.',source:L?.source||'',url:L?.url||'',hint:L?.hint||'',tech:L?.tech||''};
}
function quickPick(time,energy,lvl){
 const t=today(),cap=Math.min(energy,lvl),by=(a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99'));
 const c=S.missions.filter(m=>(m.status==='pending'||m.status==='started')&&m.date<=addD(t,14)&&!mLocked(m)).sort(by);
 let fit=c.filter(m=>(+m.minutes||0)<=time&&(m.diff||1)<=cap);
 if(lvl===3) fit=fit.slice().sort((a,b)=>(b.diff||1)-(a.diff||1)||by(a,b));
 else if(energy===1) fit=fit.slice().sort((a,b)=>(a.diff||1)-(b.diff||1)||by(a,b));
 let m=fit[0];
 if(!m){const base=c.find(x=>x.lessonId&&x.step==='study'&&(x.diff||1)<=cap);
  if(base){m=base;m.minutes=time}
  else{m=lightMission(time,lesson(c.find(x=>x.lessonId)?.lessonId),energy===1?'Missão leve':'Missão rápida');S.missions.push(m)}}
 if(m.date>t){m.date=t;m.slot=-1;m.pinned=true;m.time=''}
 return m;
}
function launch(m,sec,why){
 if(m.status!=='started'){m.status='started';m.startedAt=Date.now()}
 if(!S.timer||S.timer.missionId!==m.id) startTimer(sec||(+m.minutes||10)*60,m.id,m.title);
 commit();focusModal(m.id,why);
}
function quickModal(){
 const q=S.quick||{t:25,e:2,l:2};
 const o=(n,v,l,sub)=>`<label class="qopt"><input type="radio" name="${n}" value="${v}" ${+q[n]===v?'checked':''}><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
 openModal(`<h2>Qual é minha próxima missão?</h2><p class="mute" style="margin:6px 0 14px">Escolha e o DEV QUEST abre a missão certa, com material, exercício e timer.</p>
 <form class="form" data-form="quick">
  <div><h4>Quanto tempo você tem?</h4><div class="qgrid">${o('t',10,'Tenho 10 minutos')}${o('t',25,'Tenho 25 minutos')}${o('t',60,'Tenho 1 hora')}</div></div>
  <div><h4>Como está sua energia?</h4><div class="qgrid">${o('e',1,'Baixa','só algo leve')}${o('e',2,'Média','')}${o('e',3,'Alta','quero um desafio')}</div></div>
  <div><h4>Dificuldade</h4><div class="qgrid">${o('l',1,'Leve','estudar e revisar')}${o('l',2,'Normal','')}${o('l',3,'Desafiadora','prática e desafios')}</div></div>
  <button class="btn pri" style="min-height:54px">${ic('play')} COMEÇAR AGORA</button></form>`);
}
function focusModal(id,why){
 const m=mById(id);if(!m) return;const u=safeUrl(m.url);
 openModal(`<span class="tag k-${m.kind}">${KIND[m.kind]}</span><h2 style="margin:10px 0 4px">${esc(m.title)}</h2>${why?`<p class="small mute">${esc(why)}</p>`:''}${missionMeta(m)}
 <div class="focus-clock"><span class="row">${ic('timer')} Tempo restante</span><b id="fclock">--:--</b></div>
 <div class="box" style="margin-top:10px"><h4>${ic('book')} 1. Material</h4>${m.source?`<p><b>${esc(m.source)}</b></p>`:''}${u?`<a class="btn pri" href="${esc(u)}" target="_blank" rel="noopener" style="margin:6px 0">${ic('link')} ABRIR MATERIAL</a>`:'<p class="mute">Esta missão não precisa de material externo.</p>'}${m.hint?`<p class="small mute">Procure por: ${esc(m.hint)}</p>`:''}</div>
 <div class="box" style="margin-top:10px"><h4>${ic('edit')} 2. Exercício</h4><p>${esc(m.exercise)}</p></div>
 <div class="box" style="margin-top:10px"><h4>${ic('check')} 3. Para concluir</h4><p>${esc(m.criteria)}</p></div>
 <div class="acts"><button class="btn pri" data-act="complete" data-id="${m.id}">${ic('check')} CONCLUIR</button><button class="btn ghost" data-act="cant" data-id="${m.id}">Não consegui</button><button class="btn ghost" data-act="quick">Trocar missão</button></div>`);
 tick();
}
function backToGame(){
 const ex=S.missions.find(m=>m.key==='back:'+today()&&(m.status==='pending'||m.status==='started'));
 const L=orderedLessons().filter(l=>l.studyDone>0||l.practiceCount>0).slice(-1)[0];
 let m=ex;
 if(!m){m=lightMission(10,L,'Voltar ao jogo');m.key='back:'+today();m.desc='Bem-vindo de volta. Sem cobrança e sem dívida: só 10 minutos para retomar.';S.missions.push(m)}
 S.ease={until:addD(today(),6),why:'Retomada depois de uma pausa'};
 launch(m,600,'Uma única missão curta. Depois dela o plano segue em ritmo leve por alguns dias.');
}
function easeBanner(){return easeOn()?`<div class="banner">${ic('heal')}<span style="flex:1">Modo leve ativo até ${fmtD(S.ease.until)} (${esc(S.ease.why)}): missões de até 15 min e desafio semanal de 30 min.</span><button class="btn sm ghost" data-act="easeOff">Voltar ao ritmo normal</button></div>`:''}
function projection(){
 const end=addD(S.created,89),t=today();if(t>end) return null;
 let slots=0;for(let d=t;d<=end;d=addD(d,1)) slots+=slotsFor(d).daily.length;
 const q=buildQueue(false);if(!q.length) return {done:true};
 let L=null;for(let i=Math.min(slots,q.length)-1;i>=0;i--) if(q[i].L){L=q[i].L;break}
 return L?{L,end}:null;
}
