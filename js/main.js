// DEV QUEST — Início: monta o plano, abre a tela e conecta a nuvem.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ início ============ */
plan();checkAch(true);persistLocal();
if(/(^#|&)error(_code)?=/.test(location.hash)){const q=new URLSearchParams(location.hash.slice(1));const c=q.get('error_code')||'';
 toast(c==='otp_expired'?'Este link expirou ou já foi usado. Peça outro na tela de entrada.':'Não foi possível concluir pelo link: '+esc(q.get('error_description')||q.get('error')),'err');history.replaceState(null,'',location.pathname+location.search)}
route();
initCloud();
