// DEV QUEST — Estado do jogo, cache no navegador e sincronização com o Supabase.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ estado e persistência ============
   Camadas:
   1) S (memória)  2) localStorage (cache offline, sempre)  3) Supabase (nuvem, quando logado)
   Conflito: cada gravação na nuvem informa a "revision" que este aparelho conhece.
   Se outro aparelho gravou antes, a revision não bate e nada é sobrescrito às cegas:
   vence a versão alterada por último (updatedAt) e a perdedora vai para state_history. */
const LS='devquest.v1',LSM='devquest.v1.meta',TBL='game_states',HIST='state_history';
let S,meta;
try{meta=JSON.parse(localStorage.getItem(LSM)||'null')||{}}catch(e){meta={}}
try{const raw=localStorage.getItem(LS);S=raw?migrate(JSON.parse(raw)):fresh()}catch(e){S=fresh()}
function saveMeta(){try{localStorage.setItem(LSM,JSON.stringify(meta))}catch(e){}}
const CFG=window.DEVQUEST_CONFIG||{};
const REDIR=location.origin+location.pathname;
let sb=null,user=null,cfgErr='',writing=false,again=false,wTimer=null,syncState='local',authMode='login';
function setSync(s){syncState=s;const el=$('#sync');if(el) el.textContent=syncLabel();const a=$('#acctSync');if(a) a.textContent=syncLabel()}
function syncLabel(){return {local:user?'Salvo neste navegador':sb?'Sem conta: salvo só neste navegador':'Salvo só neste navegador',cloud:'Salvo na nuvem',saving:'Salvando na nuvem…',pending:'Alterações esperando envio…',offline:'Sem internet. Salvo neste navegador; envio quando a conexão voltar.',error:'Falha ao salvar na nuvem. Cópia local mantida.'}[syncState]}
function trim(){if(S.log.length>800) S.log.length=800;if(S.sessions.length>1500) S.sessions=S.sessions.slice(-1500);const old=addD(today(),-200);S.missions=S.missions.filter(m=>m.date>=old||m.status==='done');if(S.missions.length>1500) S.missions=S.missions.slice(-1500)}
function persistLocal(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function save(){S.updatedAt=Date.now();trim();persistLocal();if(user){meta.dirty=true;saveMeta();setSync('pending')}cloudSave()}
function cloudSave(){if(!user) return;clearTimeout(wTimer);wTimer=setTimeout(flush,800)}
const isNet=e=>!navigator.onLine||/fetch|network|load failed|timeout/i.test(String(e&&(e.message||e))||'');
function failed(e){if(isNet(e)) setSync('offline');else{console.error(e);setSync('error')}}

async function fetchRemote(){
 const r=await sb.from(TBL).select('state,client_updated_at,revision').eq('user_id',user.id).maybeSingle();
 if(r.error) throw r.error;return r.data;
}
async function addHistory(state,reason,at){
 try{const r=await sb.from(HIST).insert({user_id:user.id,state,client_updated_at:at||0,reason});if(r.error) console.warn(r.error)}catch(e){console.warn(e)}
}
function adopt(d){S=migrate(d.state);meta.rev=d.revision;meta.dirty=false;meta.claim=false;saveMeta();plan();persistLocal();applyTheme();render();setSync('cloud')}

// Envia o estado atual. Só grava se a nuvem ainda estiver na revision que conhecemos.
async function pushState(depth){
 depth=depth||0;const sent=S.updatedAt||0,body={state:S,client_updated_at:sent};let r;
 if(meta.rev==null){
  r=await sb.from(TBL).insert({user_id:user.id,...body}).select('revision').single();
  if(r.error&&r.error.code==='23505') return resolveConflict(depth);   // a linha já existe
 }else{
  r=await sb.from(TBL).update(body).eq('user_id',user.id).eq('revision',meta.rev).select('revision').maybeSingle();
  if(!r.error&&!r.data) return resolveConflict(depth);                  // outro aparelho gravou antes
 }
 if(r.error) throw r.error;
 meta.rev=r.data.revision;meta.claim=false;if((S.updatedAt||0)===sent) meta.dirty=false;saveMeta();
 setSync(meta.dirty?'pending':'cloud');if(meta.dirty) cloudSave();
}
async function resolveConflict(depth){
 if(depth>3) throw new Error('conflito repetido');
 const d=await fetchRemote();
 if(!d){meta.rev=null;saveMeta();return pushState(depth+1)}
 if((d.client_updated_at||0)>(S.updatedAt||0)){
  await addHistory(S,'conflict_local',S.updatedAt);adopt(d);
  toast('Havia uma versão mais nova feita em outro aparelho. Ela foi carregada; a deste aparelho ficou nas cópias de segurança (Ajustes).','gold');
 }else{
  await addHistory(d.state,'conflict_remote',d.client_updated_at);meta.rev=d.revision;saveMeta();return pushState(depth+1);
 }
}
async function flush(){
 if(!user||!sb||!meta.dirty) return; if(writing){again=true;return}
 if(!navigator.onLine) return setSync('offline');
 writing=true;setSync('saving');
 try{await pushState(0)}catch(e){failed(e)}
 finally{writing=false;if(again){again=false;flush()}}
}
// Busca a versão da nuvem e decide quem vence.
async function pullCloud(){
 if(!user||!sb||writing) return;
 try{
  const d=await fetchRemote();
  if(!d){meta.rev=null;meta.dirty=true;saveMeta();return flush()}           // primeira vez desta conta: envia o progresso local
  if(meta.claim){                                                             // progresso feito sem conta + conta que já tem dados
   if(S.updatedAt) await addHistory(S,'pre_login_local',S.updatedAt);
   adopt(d);if(S.updatedAt) toast('Carregamos o progresso da sua conta. O que estava só neste navegador ficou nas cópias de segurança (Ajustes).','gold');return;
  }
  if(d.revision===meta.rev) return meta.dirty?flush():setSync('cloud');       // nada mudou na nuvem
  if(!meta.dirty) return adopt(d);                                            // nuvem mudou, aqui não: carrega a nuvem
  if((d.client_updated_at||0)>(S.updatedAt||0)){await addHistory(S,'conflict_local',S.updatedAt);adopt(d);toast('Seu outro aparelho tinha mudanças mais novas. Elas foram carregadas; as deste aparelho ficaram nas cópias de segurança.','gold')}
  else{await addHistory(d.state,'conflict_remote',d.client_updated_at);meta.rev=d.revision;saveMeta();flush()}
 }catch(e){failed(e)}
}
