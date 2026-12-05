// DEV QUEST — Funções auxiliares: datas, texto, ícones SVG.
// Carregado por index.html na ordem certa; ver README (Estrutura do código).
/* ============ utilitários ============ */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-5);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date());
const dow=s=>pd(s).getDay();
const wkStart=s=>{const d=pd(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)};
const DOW=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const DOWL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MESL=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const fmtD=s=>{const d=pd(s);return DOW[d.getDay()]+', '+d.getDate()+' '+MES[d.getMonth()]};
const toMin=t=>{const[h,m]=String(t||'0:0').split(':').map(Number);return (h||0)*60+(m||0)};
const fromMin=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60);
const safeUrl=u=>/^https:\/\/[^\s"'<>]+$/i.test(u||'')?u:'';
const dt=ms=>{const d=new Date(ms);return d.getDate()+' '+MES[d.getMonth()]+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const hm=sec=>{const m=Math.round(sec/60);return m<60?m+' min':Math.floor(m/60)+'h'+(m%60?pad(m%60):'')};
const P={home:'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',sword:'M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2',cal:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',book:'M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM4 17a3 3 0 0 1 3-3h11',shop:'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',heal:'M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11zM12 9v6M9 12h6',trophy:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 21h6M10 17h4v4h-4z',timer:'M12 9v4l3 2M9 2h6M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',coin:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM14.5 9.5c0-1-1.1-1.7-2.5-1.7s-2.5.7-2.5 1.7 1.1 1.5 2.5 1.8 2.5.8 2.5 1.8-1.1 1.8-2.5 1.8-2.5-.8-2.5-1.8M12 6.3v1.5M12 16.2v1.5',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',play:'M7 4l13 8-13 8z',check:'M4 12l5 5L20 6',x:'M6 6l12 12M18 6L6 18',alert:'M12 3l10 18H2zM12 10v4M12 17.5v.5',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2',link:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',plus:'M12 5v14M5 12h14',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',flame:'M12 21c-4 0-7-3-7-7 0-4 4-6 4-10 3 2 4 4 4 6 1-1 2-2 2-4 2 2 3 5 3 8 0 4-3 7-6 7z',pause:'M7 4h4v16H7zM14 4h4v16h-4z',bolt:'M13 2L4 14h7l-1 8 9-12h-7z',tree:'M12 21v-6M12 15l-6-4M12 15l6-4M6 11V7M18 11V7M12 9V3M4 5h4v2H4zM16 5h4v2h-4zM10 1h4v2h-4z',lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',gift:'M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z'};
const ic=(n,s)=>`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''} aria-hidden="true"><path d="${P[n]}"/></svg>`;
