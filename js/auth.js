// DEV QUEST — Conta: login, cadastro, senha, sair, cópias de segurança.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ---------- conta (Supabase Auth) ---------- */
function keyProblem(k){
 if(!k||/COLE_AQUI/.test(k)) return 'missing';
 if(/^sb_secret_/.test(k)) return 'secret';
 try{const p=JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(p.role&&p.role!=='anon') return 'secret'}catch(e){}
 return '';
}
async function onLogin(u){
 if(user&&user.id===u.id) return;
 user=u;
 if(meta.owner&&meta.owner!==u.id){S=fresh();meta={owner:u.id,rev:null,dirty:false}}  // cache era de outra conta
 else if(!meta.owner) meta={owner:u.id,rev:null,dirty:false,claim:true};          // progresso feito sem conta
 meta.mode='cloud';saveMeta();plan();persistLocal();hideAuth();render();
 await pullCloud();
}
function onLogout(){
 user=null;clearTimeout(wTimer);
 try{localStorage.removeItem(LS);localStorage.removeItem(LSM)}catch(e){}
 meta={};S=fresh();plan();persistLocal();render();setSync('local');showAuth('login');
}
async function initCloud(){try{await initCloud0()}catch(e){console.error(e);setSync('local')}render()}
async function initCloud0(){
 const p=keyProblem(CFG.supabaseKey);
 if(!CFG.supabaseUrl||/SEU-PROJETO/.test(CFG.supabaseUrl)||p==='missing'){cfgErr='config';return setSync('local')}
 if(p==='secret'){cfgErr='secret';console.error('DEV QUEST: config.js tem uma chave secreta (service_role/secret). Use só a publishable/anon key.');toast('Chave secreta no config.js! Troque pela publishable (anon) key e gere uma nova chave secreta no Supabase.','err');return setSync('local')}
 if(!window.supabase||!window.supabase.createClient){cfgErr='lib';return setSync(meta.owner?'offline':'local')}
 sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 sb.auth.onAuthStateChange((ev,session)=>{setTimeout(()=>{
  if(ev==='PASSWORD_RECOVERY') return newPassModal();
  if(session&&session.user) onLogin(session.user);
  else if(ev==='SIGNED_OUT'&&user){user=null;setSync('local');showAuth('login','Sua sessão terminou. Entre de novo para continuar sincronizando. Nada foi apagado deste navegador.')}
 },0)});
 const {data}=await sb.auth.getSession();
 if(data&&data.session) await onLogin(data.session.user);
 else if(meta.owner){showAuth('login',`Sua sessão expirou. Entre de novo para continuar sincronizando.`)}
 else if(meta.mode!=='local') showAuth('login');
 else setSync('local');
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible') pullCloud()});
 window.addEventListener('online',()=>{meta.dirty?flush():pullCloud()});
 window.addEventListener('offline',()=>{if(user) setSync('offline')});
 setInterval(()=>{if(user&&meta.dirty&&!writing) flush()},60000);
}
function authErr(e){
 const m=String(e&&e.message||e||'');const c=e&&e.code||'';
 if(isNet(e)) return 'Sem conexão com o servidor. Verifique a internet.';
 if(c==='invalid_credentials'||/invalid login/i.test(m)) return 'E-mail ou senha incorretos.';
 if(c==='email_not_confirmed'||/not confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar: abra o link que enviamos (olhe também o spam).';
 if(c==='weak_password'||/password/i.test(m)&&/least|weak|short/i.test(m)) return 'Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.';
 if(c==='user_already_exists'||/already registered/i.test(m)) return 'Este e-mail já tem conta. Use Entrar.';
 if(e&&e.status===429||/rate limit/i.test(m)) return 'Muitas tentativas ou e-mails enviados. Espere alguns minutos e tente de novo.';
 return 'Não deu certo: '+esc(m||'erro desconhecido');
}
function showAuth(mode,note){
 authMode=mode||authMode;const a=$('#auth');
 const T={login:['Entrar','Entre para salvar seu progresso na nuvem e usar em qualquer aparelho.'],signup:['Criar conta','Crie uma conta com seu e-mail. Enviaremos um link de confirmação.'],reset:['Recuperar senha','Enviaremos um link para você criar uma senha nova.']}[authMode];
 a.innerHTML=`<div class="authbox card"><div class="logo" style="padding:0 0 6px">${ic('shield',22)}<span>DEV <b>QUEST</b></span></div><h2>${T[0]}</h2><p class="small mute">${note?esc(note):T[1]}</p>
 <form class="form" data-form="auth" novalidate><label class="f">E-mail<input type="email" name="email" autocomplete="email" required maxlength="200"></label>
 ${authMode!=='reset'?`<label class="f">Senha<input type="password" name="pass" autocomplete="${authMode==='signup'?'new-password':'current-password'}" required minlength="${authMode==='signup'?8:1}" maxlength="72"></label>`:''}
 <div class="err" data-err></div><div class="ok small" data-ok></div><button class="btn pri">${T[0]}</button></form>
 <div class="row small" style="margin-top:12px;justify-content:space-between">${authMode==='login'?`<button class="btn ghost sm" data-act="authMode" data-m="signup">Criar conta</button><button class="btn ghost sm" data-act="authMode" data-m="reset">Esqueci a senha</button>`:`<button class="btn ghost sm" data-act="authMode" data-m="login">Voltar para Entrar</button>`}</div>
 <hr><button class="btn ghost sm" data-act="playLocal" style="width:100%">Usar sem conta (só neste navegador)</button></div>`;
 a.hidden=false;const f=a.querySelector('input');if(f) f.focus();
}
function hideAuth(){const a=$('#auth');a.hidden=true;a.innerHTML=''}
function newPassModal(){openModal(`<h2>Criar nova senha</h2><form class="form" data-form="newpass" style="margin-top:12px"><label class="f">Nova senha<input type="password" name="pass" autocomplete="new-password" minlength="8" maxlength="72" required></label><div class="err" data-err></div><button class="btn pri">Salvar senha</button></form>`)}
async function authSubmit(f,fd){
 const email=String(fd.get('email')||'').trim(),pass=String(fd.get('pass')||'');
 const err=f.querySelector('[data-err]'),ok=f.querySelector('[data-ok]'),btn=f.querySelector('button.pri');err.textContent='';ok.textContent='';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err.textContent='Digite um e-mail válido.';
 if(authMode!=='reset'&&!pass) return err.textContent='Digite a senha.';
 if(authMode==='signup'&&pass.length<8) return err.textContent='A senha precisa ter pelo menos 8 caracteres.';
 if(!sb) return err.textContent='A nuvem não está configurada (config.js).';
 btn.disabled=true;
 try{
  if(authMode==='login'){const {error}=await sb.auth.signInWithPassword({email,password:pass});if(error) throw error}
  else if(authMode==='signup'){
   const {data,error}=await sb.auth.signUp({email,password:pass,options:{emailRedirectTo:REDIR}});if(error) throw error;
   if(!data.session){ok.textContent=data.user&&data.user.identities&&data.user.identities.length===0?'Este e-mail já tem conta. Use Entrar ou Esqueci a senha.':'Conta criada! Abra o link que enviamos para '+email+' (olhe o spam) e depois entre aqui.'}
  }else{const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:REDIR});if(error) throw error;ok.textContent='Se existir uma conta com este e-mail, o link chega em alguns minutos.'}
 }catch(e){err.innerHTML=authErr(e)}
 finally{btn.disabled=false}
}
async function logout(){
 if(meta.dirty){await flush()}
 const go=async()=>{try{await sb.auth.signOut({scope:'local'})}catch(e){}onLogout()};
 if(meta.dirty) confirmBox('Há alterações que ainda não chegaram à nuvem (sem internet?). Se sair agora, elas se perdem. Sair mesmo assim?','Sair',go,true);else go();
}
async function historyModal(){
 openModal(`<h2>Cópias de segurança</h2><p class="small mute" style="margin:6px 0 12px">Versões guardadas automaticamente na nuvem (até 30): uma por hora de uso e as que perderam algum conflito.</p><div class="list" id="histList"><div class="empty">Carregando…</div></div>`);
 try{
  const r=await sb.from(HIST).select('id,created_at,reason,client_updated_at,state->xp,state->coins').order('created_at',{ascending:false}).limit(30);if(r.error) throw r.error;
  const R={auto:'Automática',conflict_local:'Deste aparelho (conflito)',conflict_remote:'Da nuvem (conflito)',pre_login_local:'Antes do login',before_import:'Antes de importar'};
  const el=$('#histList');if(!el) return;
  el.innerHTML=r.data.map(h=>`<div class="item"><div class="grow"><div>${R[h.reason]||esc(h.reason)}</div><div class="small mute">${dt(Date.parse(h.created_at))} · ${+h.xp||0} XP · ${+h.coins||0} moedas</div></div><button class="btn sm" data-act="histRestore" data-id="${h.id}">Restaurar</button></div>`).join('')||'<div class="empty">Nenhuma cópia ainda.</div>';
 }catch(e){const el=$('#histList');if(el) el.innerHTML=`<div class="empty">${isNet(e)?'Sem internet agora.':'Não foi possível carregar.'}</div>`}
}
async function histRestore(id){
 try{const r=await sb.from(HIST).select('state').eq('id',id).single();if(r.error) throw r.error;
  confirmBox('Substituir o progresso atual por esta cópia? O atual também fica guardado nas cópias.','Restaurar',async()=>{await addHistory(S,'before_import',S.updatedAt);S=migrate(r.data.state);S.updatedAt=Date.now();commit();toast('Cópia restaurada.')},true);
 }catch(e){toast(isNet(e)?'Sem internet agora.':'Não foi possível restaurar.','err')}
}
function accountCard(){
 if(user) return `<div class="card form"><h3>Conta e nuvem</h3><p class="small">Conectado como <b>${esc(user.email)}</b></p><p class="small mute" id="acctSync">${syncLabel()}</p><div class="row"><button class="btn" data-act="syncNow">Sincronizar agora</button><button class="btn" data-act="history">Cópias de segurança</button><button class="btn ghost" data-act="logout">Sair</button></div></div>`;
 if(sb) return `<div class="card form"><h3>Conta e nuvem</h3><p class="small mute">Você está usando sem conta: o progresso fica só neste navegador. Entre para salvar na nuvem; se a conta for nova, o progresso daqui vai junto.</p><div class="row"><button class="btn pri" data-act="authOpen">Entrar ou criar conta</button></div></div>`;
 return `<div class="card form"><h3>Conta e nuvem</h3><p class="small mute">${cfgErr==='secret'?'O config.js tem uma chave secreta. Troque pela publishable (anon) key.':cfgErr==='lib'?'Não foi possível carregar a biblioteca do Supabase (sem internet?). Tudo continua salvo neste navegador.':'A nuvem ainda não foi configurada (config.js). Tudo fica salvo só neste navegador.'}</p></div>`;
}
