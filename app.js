'use strict';
const SUB={eon:['언어논리',5,60],ja:['자료해석',5,60],sang:['상황판단',5,60],hun:['헌법',4,25],hbl:['행정법',4,25],hhk:['행정학',4,25],eco:['경제학',4,25]};
const CN='①②③④⑤',$=s=>document.querySelector(s),V=$('#v');
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s)%60).padStart(2,'0')}`;
const mg=y=>y.endsWith('m'),jb=y=>y.endsWith('j'),kd=y=>mg(y)?'m':jb(y)?'j':'7',yl=y=>y.endsWith('x')?y.slice(0,4)+' 추가채용':jb(y)?y.slice(0,4)+' 지방직':mg(y)?y.slice(0,4)+' 민간경력자':y;
const TAGS=['지문을 잘못 읽음','발문 방향이 뒤집힘','확신한 뒤에도 계속 읽음','남은 선지를 안 읽음','지문 밖 추측','조건문 방향 혼동','표나 도표를 안 채움','읽는 데 시간 초과','조건 정리에 시간 초과','계산 실수','몰랐던 내용','비슷한 개념과 헷갈림'];
let IX,Q={},P={},S=load('gc.s',null),A=load('gc.a',[]),B=load('gc.b',{}),X=load('gc.x',[]),H=load('gc.h',[]),N=load('gc.n',{}),WR=load('gc.r',{}),O=load('gc.o',{}),Y=load('gc.y',{}),ST=load('gc.t',{}),LK=[],LQ={},tick=0;
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){if(/^gc\.[abxhnoryt]$/.test(k)){clearTimeout(save.t);save.t=setTimeout(bak,1500)}try{localStorage.setItem(k,JSON.stringify(v))}catch{say('저장 공간이 찼습니다. 기록 화면에서 내보낸 뒤 비워 주세요.')}}
const all=()=>({v:1,a:A,b:B,x:X,h:H,n:N,r:WR,o:O,y:Y,t:ST});
async function bak(){const d=await db;if(d&&(A.length||X.length||Object.keys(N).length||Object.keys(WR).length))d.transaction('ink','readwrite').objectStore('ink').put(all(),'_bak')}
async function restore(){if(A.length||H.length||X.length)return;const j=await inkGet('_bak');if(!j.a)return;A=j.a;B=j.b;X=j.x;H=j.h;N=j.n;WR={...j.r,...WR};O=j.o;Y=j.y;ST=j.t||ST;look();for(const [k,v] of Object.entries({a:A,b:B,x:X,h:H,n:N,r:WR,o:O,y:Y,t:ST}))save('gc.'+k,v);if(A.length)say('지워진 기록을 기기 안 사본에서 되살렸습니다.')}
const stale=()=>{const k=load('gc.bk',{d:0,n:0});return A.length-k.n>=30&&Date.now()-k.d>7*DAY};
function say(t){const e=$('#say');e.textContent=t;e.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>e.classList.remove('on'),2600)}
// 첫 실행에서는 서비스 워커가 준비되기 전에 해설을 받을 수 있다.
async function material(url){
  const first='serviceWorker' in navigator&&!navigator.serviceWorker.controller;
  const r=await fetch(url);
  if(!r.ok)throw Error(url);
  if(first&&'caches' in window){
    const copy=r.clone();
    caches.open('data').then(c=>c.put(url,copy)).catch(()=>{});
  }
  return r.json();
}
async function paper(k){if(!P[k])P[k]=await material(`data/${k}.json?v=${IX.v}`);return P[k]}
const pk=id=>id.slice(0,id.lastIndexOf('-')),full=id=>P[pk(id)]?.find(q=>q.id===id);
let LW=null;const lawp=ids=>LW||ids.every(i=>psat(i.split('-')[1]))?0:Promise.all([material(`data/law.json?v=${IX.v}`),material(`data/prec.json?v=${IX.v}`).catch(()=>({}))]).then(([j,p])=>{LW=j;LW.p=p}).catch(()=>0),need=ids=>Promise.all([lawp(ids),...[...new Set(ids.map(pk))].map(paper)]);
/* 기다리는 사이 다른 화면으로 갔으면 그리지 않음 */
let dn=0;const STALE={},needv=async ids=>{const n=dn;await need(ids);if(n!==dn)throw STALE};
const last=()=>{const m={};for(const a of A)m[a.q]=a;return m};
const hist=id=>A.filter(a=>a.q===id);
/* 다시 볼 횟수 m과 이어 맞힌 횟수 s. 확실하다고 하고 틀리면 세 번, 틀리면 두 번, 헷갈리면 한 번 */
const left=()=>{const m={},s=left.s={};for(const a of A){const q=a.q;if(!a.ok){m[q]=a.c===3?3:2;s[q]=0}else if(a.h){if(a.c===1){m[q]=Math.max(m[q]||0,2);s[q]=0}else if(m[q]>1){m[q]--;s[q]++}else{m[q]=1;s[q]=1}}else if(m[q]){m[q]--;s[q]++}}for(const k in B)if(!m[k]){m[k]=1;s[k]=1}return m};
const wrongSet=()=>{const m=left();return Object.keys(m).filter(k=>m[k]>0&&Q[k])};
const twice=()=>{const m={};A.forEach(a=>{if(!a.ok&&Q[a.q])m[a.q]=(m[a.q]||0)+1});return Object.entries(m).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1])};
const DAY=864e5,day=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const sure=a=>a&&!a.ok&&a.c===3;
const dueSet=()=>{const w=wrongSet(),s=left.s,L=last(),t=day(Date.now());return w.filter(k=>!L[k]||day(L[k].d+[1,7,21][Math.min(s[k],2)]*DAY)<=t).sort((a,b)=>!!sure(L[b])-!!sure(L[a])||(L[a]?.d||0)-(L[b]?.d||0))};
const pace=q=>SUB[Q[q].s][2]*60/25,est=l=>hm(l.reduce((t,q)=>t+pace(q),0));
const CF=[[3,'확실'],[2,'애매'],[1,'찍음']],FS=[15,16,18,20],LH=[1.6,1.8,2];
function look(){const e=document.documentElement,fs=FS[ST.fs??1];e.style.setProperty('--fs',fs+'px');e.style.setProperty('--paper-width',fs/FS[1]*100+'%');e.style.setProperty('--lh',LH[ST.lh??1]);ST.th?e.dataset.th=ST.th:delete e.dataset.th;document.querySelectorAll('meta[name=theme-color]').forEach((m,i)=>m.content=(ST.th?ST.th==='dark':i)?'#201519':'#f8e6e2')}
look();
/* 남은 날이 있는 시험만. 1차 기본값은 2027년 PSAT 기본 시험일 */
const exams=()=>[['1차 PSAT',ST.d1??'2027-07-10',['eon','ja','sang']],['2차',ST.d2||'',['hun','hbl','hhk','eco']]].map(([n,d,s])=>({n,s,k:d?Math.round((day(new Date(d+'T00:00'))-day(Date.now()))/DAY):-1})).filter(x=>x.k>=0);
const hm=s=>{const m=Math.round(s/60);return m<60?`${m}분`:`${m/60|0}시간${m%60?` ${m%60}분`:''}`};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const nav=[['home','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4','오늘'],['solve','M4 20l1-4L16 5l3 3L8 19zM14 7l3 3','풀기'],['map','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z','지도'],['log','M5 20v-7M12 20V5M19 20v-11','기록']];
const TB={p:'solve',omr:'solve',mk:'solve',day:'home',again:'home',oxset:'home',iss:'map',grp:'map',unit:'map',res:'log',tag:'log'};
const pos={},tm={};let fwd=0,nv=0;history.scrollRestoration='manual';
const here=()=>decodeURIComponent(location.hash.slice(1)||'home');
function go(h,rp){if(here()===h&&location.hash){pos[h]=0;return draw()}pos[here()]=scrollY;fwd=1;rp?location.replace('#'+encodeURI(h)):location.hash=h}
addEventListener('hashchange',()=>{$('dialog.pk')?.close();draw()});
async function draw(){if(!IX)return;
  clearInterval(tick);const nw=fwd,y=fwd?0:pos[here()]||0;fwd=0;
  const [r,...a]=here().split('/'),tb=TB[r]||(nav.some(n=>n[0]===r)?r:(!nw&&tm[here()])||R.tb||'home'),me=++dn;R.tb=tm[here()]=tb;
  if(updatePage(r))return location.reload();
  if(r!=='s'){if(since){lap();since=0}awake(0)}
  document.body.classList.toggle('solve',r==='s'||r==='ox');
  if(!$('#nav').firstChild)$('#nav').innerHTML=nav.map(n=>`<button data-go="${n[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n[1]}"/></svg>${n[2]}</button>`).join('');
  nav.forEach((n,i)=>{const b=$('#nav').children[i];n[0]===tb?b.setAttribute('aria-current',n[0]===r?'page':'true'):b.removeAttribute('aria-current')});
  try{await (R[r]||R.home)(...a)}catch(e){if(me!==dn)return;console.error(e);V.innerHTML=`<h1>문제를 불러오지 못했습니다</h1><p>인터넷에 연결한 뒤 다시 눌러 주세요. 한 번 연 회차는 연결이 없어도 풀 수 있습니다.</p><button class="b p" data-go="home">처음으로</button>`}
  if(me!==dn)return;scrollTo(0,y);if(nw&&r!=='s'){V.classList.remove('fd');void V.offsetWidth;V.classList.add('fd')}
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){if(g.dataset.go.startsWith('q/'))R.ls=[...new Set([...V.querySelectorAll('.li[data-go^="q/"]')].map(x=>x.dataset.go.slice(2)))];return go(g.dataset.go)}const f=e.target.closest('[data-f]');if(f&&F[f.dataset.f])F[f.dataset.f](f.dataset.a,f)});
const li=(g,b,s,e='')=>`<button class="li" ${g}><span><b>${b}</b>${s?`<br><span class="s">${s}</span>`:''}</span><span class="e">${e}</span></button>`;
const out=(d,e)=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)},draft=()=>R.pp&&Object.keys(R.pp.a).length;
const updateReady=()=>nv&&!S&&!draft()&&!$('dialog[open]');
const updatePage=r=>updateReady()&&['home','res','oxset'].includes(r);
/* 묻는 창. 누른 단추의 번호를 돌려주고 그냥 닫으면 0 */
const ask=(t,p,...b)=>new Promise(ok=>{const d=document.createElement('dialog');let v=0;d.className='pk ask';d.tabIndex=-1;d.setAttribute('aria-label',t);d.setAttribute('aria-describedby','askp');d.innerHTML=`<h2>${E(t)}</h2><p id="askp">${E(p)}</p>${b.map((x,i)=>`<button class="b w ${i?'k':'p'}" data-v="${i+1}">${E(x)}</button>`).join('')}`;d.onclick=e=>{const x=e.target.closest('[data-v]');if(x)v=+x.dataset.v;if(x||out(d,e))d.close()};d.onclose=()=>{d.remove();ok(v)};document.body.append(d);d.showModal();d.focus()});
const doing=()=>{const n=Object.keys(S.picks).length;return `「${S.title}」 ${S.qs.length}문항 가운데 ${n}문항에 답했습니다. ${S.exam?'그만두면 고른 답이 지워집니다.':'그만둬도 채점한 문항은 기록에 남습니다.'}`};
let sf=load('gc.sf','eon'),ex7=load('gc.ex','7'),exj=load('gc.ej','7');
const psat=s=>s==='eon'||s==='ja'||s==='sang',has=(s,k)=>IX.papers.some(p=>p.s===s&&kd(p.y)===k),kx=s=>psat(s)?(ex7==='m'&&has(s,'m')?'m':'7'):exj==='j'&&has(s,'j')?'j':'7',exC=s=>psat(s)?(has(s,'m')?chips('ex',[['7','7급'],['m','민간경력자']],kx(s)):''):has(s,'j')?chips('ex',[['g','국가직'],['j','지방직']],kx(s)==='j'?'j':'g'):'';
const chips=(f,l,v)=>`<div class="row wrap" style="margin:12px 0">${l.map(([k,t])=>`<button class="c" data-f="${f}" data-a="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
const subs=()=>Object.entries(SUB).map(([k,v])=>[k,v[0]]);
const pn=k=>IX.q.filter(q=>q.p===k).length,pm=p=>pn(p.k)*SUB[p.s][2]/25,old=y=>!mg(y)&&(jb(y)||+y.slice(0,4)<2021);/* 2020년까지 국가직 2차와 모든 지방직은 20문항 20분 */
const whole=l=>l.length>9&&l.every(x=>pk(x.q)===pk(l[0].q))&&l.length===pn(pk(l[0].q));
const papersOf=(s,m=kx(s))=>IX.papers.filter(p=>p.s===s&&kd(p.y)===m);
const pl=(p,L)=>{const d=IX.q.filter(q=>q.p===p.k&&L[q.id]).length;return li(`data-go="p/${p.k}"`,`${yl(p.y)} ${SUB[p.s][0]}`,`${p.d} · ${p.b}책형 · ${pm(p)}분`,d?`${d} / ${pn(p.k)} 풂`:'')};
const head=id=>{const q=Q[id];return `${yl(q.y)} ${SUB[q.s][0]} ${q.n}번`};
const ql=(q,L)=>li(`data-go="q/${q.id}"`,E(q.t),`${head(q.id)} · ${E(q.b)}`,L[q.id]?(L[q.id].ok?'맞힘':'틀림'):'');
const units=s=>IX.units[s].map(u=>({u,l:IX.q.filter(q=>q.s===s&&q.u===u&&kd(q.y)===kx(s))})).filter(u=>u.l.length);
function weak(){const m={};for(const a of Object.values(last())){const q=Q[a.q];if(!q)continue;const k=q.s+'/'+q.u;m[k]??={s:q.s,u:q.u,n:0,k:0};m[k].n++;m[k].k+=a.ok?1:0}return Object.values(m).filter(x=>x.n>=2&&x.k<x.n).sort((a,b)=>a.k/a.n-b.k/b.n||b.n-a.n)}
const img=(id,withInk=true)=>{const q=Q[id];return `<div class="paper" data-id="${id}"><div class="in"><img src="q/${id}.webp" width="${q.w}" height="${q.h}" alt="${head(id)} 문제">${withInk?'<canvas></canvas>':''}</div></div>`};
const lk=(u,t)=>`<a target="_blank" rel="noopener" href="https://www.law.go.kr/${u}">${t}</a>`;
const law=b=>E(b)
  .replace(/(?:「([^」]+)」|([가-힣·]+(?:법|법률|시행령|시행규칙)))\s*(제\d+조(?:의\d+)?)/g,(m,a,d,c)=>lk(`법령/${encodeURIComponent((a||d).replace(/\s/g,''))}/${encodeURIComponent(c)}`,m))
  .replace(/(^|[\s,(·])(\d{2,4}헌[가-힣]\d+)/g,(m,p,n)=>p+lk(`헌재결정례/(${encodeURIComponent(n)})`,n))
  .replace(/(^|[\s,(·])(\d{2,4}(?:두|누|다|도|추|무|마|그|므|카|재다|재두)\d{2,})/g,(m,p,n)=>p+lk(`판례/(${encodeURIComponent(n)})`,n));
/* 근거 줄이 있는 자리를 문제 그림에서 잘라 보여 줌. 자리는 그림 크기에 대한 백분율 */
const clip=(q,e)=>{
  if(!e.b.length)return `<p class="q">${e.k?`표에서 볼 곳: ${E(e.q)}`:`“${E(e.q)}”`}</p>`;
  // 표는 머리글과 비교할 행을 함께 남긴다. span은 원본 그림에서 잰 위아래 위치다.
  const m=Q[q.id],B=e.b,pad=1.3*m.w/m.h;
  const y0=e.span?100*e.span[0]/m.h:Math.max(0,Math.min(...B.map(b=>b[1]))-pad);
  const y1=e.span?100*e.span[1]/m.h:Math.min(100,Math.max(...B.map(b=>b[1]+b[3]))+pad),h=y1-y0;
  const marks=(e.w?[]:B).map(([x,y,w,t],i)=>`<i class="${!e.span&&i<e.k?'r':''}" style="left:${x-.6}%;width:${w+1.2}%;top:${(y-y0)*100/h}%;height:${t*100/h}%"></i>`).join('');
  const label=e.k?'표와 그림':'지문';
  return `<div class="evidence"><div class="ev-head">${e.k?`<p class="q">${FN(marks?short(e.q):e.q)}</p>`:''}
    <button type="button" class="zoom" data-f="zoom" aria-expanded="false">크게 보기</button></div>
    <div class="paper clip" role="img" aria-label="${label}: ${E(e.q)}"><div class="in" style="aspect-ratio:${m.w}/${m.h*h/100}"><img src="q/${q.id}.webp" alt="" style="top:${-y0*100/h}%">${marks}</div></div></div>`;
};
const evs=(q,o,op)=>o.e?.length?`<details class="ev"${op?' open':''}><summary>${o.e.some(e=>e.k)?'자료에서':'지문에서'} 근거 보기</summary>${o.e.map(e=>clip(q,e)).join('')}</details>`:'';
/* 조문 원문. 해설이 짚은 항은 색을 칠하고 긴 조문은 그 항만 보임 */
/* 선지를 가르는 판결문 문장. 글은 법제처 원문 그대로다 */
const ruling=k=>{const l=LW?.p?.[k];return l?`<details class="ev"><summary>판결문 보기</summary>${l.map(([n,d,t])=>`<div class="lw"><b>${n.includes('헌')?'헌법재판소':'대법원'} ${E(n)}</b><p>${E(t)}</p><p class="s">${d.slice(0,4)}. ${+d.slice(4,6)}. ${+d.slice(6)}. 법제처 판결문</p></div>`).join('')}</details>`:''};
const statute=b=>{const l=LW?.b[b];if(!l)return'';return `<details class="ev"><summary>조문 보기</summary>${l.map(([k,h])=>{const a=LW.a[k],[n]=k.split('|'),T=a.t,hn=t=>{const c=t.codePointAt(0);return c>=9312&&c<=9331?c-9311:0};let cur=0;const L=T.slice(1).map(t=>{const x=hn(t);if(x)cur=x;return{t,h:cur}}),on=x=>h.includes(x.h)&&x.h,long=T.join('').length>900&&h.length&&L.some(on);return `<div class="lw"><b>${E(n)} ${E(T[0])}</b>${(long?L.filter(on):L).map(x=>`<p${on(x)&&!long?' class="on"':''}>${E(x.t)}</p>`).join('')}<p class="s">${a.d.slice(0,4)}. ${+a.d.slice(4,6)}. ${+a.d.slice(6)}. 시행 조문${long?` 가운데 제${h.join('·')}항`:''}</p></div>`}).join('')}</details>`};
/* 4,472 같은 수가 줄 끝에서 쪼개지지 않게 묶음 */
// 색칠한 표가 바로 아래 보이면 이름표에서 되풀이되는 표 제목을 뺀다
const short=s=>s.split(' / ').map(x=>{const a=x.split(' · ');return a.length>2&&a[0].length>8?a.slice(1).join(' · '):x}).join(' / ');
// 숫자와 「착한도시(국내)」 같은 괄호 낱말은 한 줄에 붙여 둔다
const FN=s=>E(s).replace(/\S{17,}/g,t=>t.replace(/(\d[+×÷=])(?=[\d(])/g,'$1\u200b')).replace(/[^\s()（）\[\]&;]{0,6}[(（\[][^\s()（）\[\]&;]{1,7}[)）\]]?|\d[\d,.]*[\d%]/g,'<span class="n">$&</span>');
function tableScroll(tb){
  const head=tb.head.map(x=>`<th scope="col">${FN(x)}</th>`).join('');
  const rows=tb.rows.map(row=>`<tr>${row.map((x,i)=>i?`<td${String(x??'').length>13?' class="l"':''}>${FN(x)}</td>`:`<th scope="row"><span>${FN(x)}</span></th>`).join('')}</tr>`).join('');
  return `<div class="scroll xt-scroll" tabindex="0" role="region" aria-label="정리표"><table class="xt"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function expl(q){
  const h=hist(q.id),a=h.at(-1),bogi=!/^[①-⑤]/.test(q.opts[0]?.o||'①'),m=Q[q.id],bs=[...new Set(q.opts.map(o=>o.b||''))],one=q.opts.length>1&&bs.length===1&&bs[0],pk=a?.p?CN[a.p-1]:'',ac=q.ans?CN[q.ans-1]:'';
  /* 틀렸으면 고른 답과 정답을 가르는 선지를 맨 앞에 놓음 */
  const g=a?.p&&q.cb?.[a.p-1],w=g&&q.ans?q.cb[q.ans-1]:'',df=w?[...new Set(g+w)].filter(x=>g.includes(x)!==w.includes(x)):[],hot=o=>bogi?df.includes(o.o):o.o===pk||o.o===ac,os=a&&!a.ok?[...q.opts].sort((x,y)=>hot(y)-hot(x)||(y.o===pk)-(x.o===pk)):q.opts;
  const cut=a&&!a.ok&&df.length?`<p>고른 ${pk} ${[...g].join(' ')}과 정답 ${ac} ${[...w].join(' ')}은 <b>${df.join(' ')}</b>에서 갈립니다.</p>`:'';
  return `<div class="ans">${a?`<div class="vd ${a.ok?'good':'bad'}"><b>${a.ok?'맞혔습니다':'틀렸습니다'}</b><span>${a.ok?'':pk?`고른 답 <b>${pk}</b>`:'답 안 함'} 공식 정답 <b>${ac||'없음(모두 정답 처리)'}</b></span></div>${a.s?`<p class="s">걸린 시간 ${mm(a.s)} · 시험 기준 ${mm(pace(q.id))}</p>`:''}${sure(a)?'<p class="note">확실하다고 고른 답이 틀렸습니다. 이런 문항은 풀이를 본 뒤에도 다시 틀리기 쉬워 하루 뒤와 이레 뒤와 3주 뒤에 나옵니다.</p>':a.ok&&a.h&&a.c?`<p class="s">${a.c===1?'찍어서':'애매한데'} 맞힌 문항이라 다시 볼 문항에 넣었습니다.</p>`:''}`:`<p>공식 정답은 <b>${ac||'없음(모두 정답 처리)'}</b>입니다.</p>`}
  ${h.length>1?`<p class="s">지금까지 ${h.length}번 풀었습니다. ${h.map(x=>`${new Date(x.d).getMonth()+1}/${new Date(x.d).getDate()} ${x.p?CN[x.p-1]:'답 안 함'} ${x.ok?'맞힘':'틀림'}`).join(' · ')}</p>`:''}
  <h3>풀이</h3><p>${FN(q.why)}</p>${q.key?`<p class="note">${FN(q.key)}</p>`:''}${q.now?`<p class="note"><b>지금은 답이 달라지는 문항</b><br>${FN(q.now)}</p>`:''}${q.chg?`<p class="note"><b>지금 법과 다른 점</b><br>${FN(q.chg)}</p>`:''}${q.tip?`<p class="note"><b>다음에 이런 문항을 만나면</b><br>${FN(q.tip.replace(/[^.?!]$/,'$&.'))}</p>`:''}
  ${q.tb?`<div class="xt-head"><h3>${FN(q.tb.cap)}</h3><button type="button" class="ib xt-zoom" data-f="table" aria-haspopup="dialog">표 크게 보기</button></div><p class="s xt-hint">표를 가로로 밀면 나머지 열이 보입니다.</p>${tableScroll(q.tb)}`:''}
  <h3>${bogi?'보기':'선지'}마다 따져 보기</h3>${cut}<ul class="os">${os.map(o=>`<li${hot(o)&&a&&!a.ok?' class="my"':''}><b>${FN(o.o)}</b> ${q.vals?'':`<span class="${o.c?'good':'bad'}">${o.c?'맞는':'틀린'} ${bogi?'보기':'선지'}</span> `}${o.o===pk?'<span class="tag">고른 답</span> ':''}${o.o===ac?'<span class="tag">정답</span> ':''}${o.t?`<span class="ot">${FN(o.t)}</span>`:''}${FN(o.w)}${o.r?` <span class="tag">${FN(o.r)}</span>`:''}${o.b&&!one?`<br><span class="s">${law(o.b)}</span>${statute(o.b)}`:''}${ruling(q.id+o.o)}${evs(q,o,hot(o)&&a&&!a.ok)}${o.t?`<br><button class="ib kp" data-f="opt" data-a="${q.id}/${o.o}" aria-pressed="${!!O[q.id+'/'+o.o]}">${O[q.id+'/'+o.o]?'모아 둔 선지':'이 선지 모아 두기'}</button>`:''}</li>`).join('')}</ul>${one?`<p class="s">근거: ${law(one)}</p>${statute(one)}`:''}
  <h3>푸는 순서</h3><ol>${q.steps.map(s=>`<li>${FN(s)}</li>`).join('')}</ol>${q.quick?`<h3>셈을 줄이는 길</h3><ol>${q.quick.map(s=>`<li>${FN(s)}</li>`).join('')}</ol>`:''}
  ${q.ev?.length&&!q.opts.some(o=>o.e)?`<h3>지문 근거</h3>${q.ev.map(x=>`<p>“${FN(x)}”</p>`).join('')}`:''}${q.sink?`<p class="s">시간이 새는 곳: ${FN(q.sink)}</p>`:''}
  ${a?.ok?`<button class="c" data-f="hz" data-a="${q.id}" aria-pressed="${!!a.h}">맞혔지만 헷갈렸음</button>`:''}${a&&!a.ok?`<h3>왜 틀렸나요</h3><div class="row wrap" style="margin-bottom:12px">${TAGS.map(t=>`<button class="c" data-f="tag" data-a="${q.id}|${t}" aria-pressed="${a.g===t}">${t}</button>`).join('')}</div>`:''}
  ${a&&(!a.ok||WR[q.id])?`<label class="wr-field"><span class="wr-head"><span>틀린 이유</span><span class="s wr-cnt">${(WR[q.id]||'').length} / 120</span></span><textarea data-r="${q.id}" rows="2" maxlength="120" placeholder="다음에 놓치지 않도록 까닭을 짧게 적어 두세요">${E(WR[q.id])}</textarea></label>`:''}
  ${same(q)}
  <h3>내 메모</h3><textarea data-n="${q.id}" rows="2" aria-label="내 메모" placeholder="다음에 볼 말을 적어 두세요">${E(N[q.id])}</textarea>
  <p class="s">${E(m.u)} · ${E(m.b)} · 난도 ${q.dif}(AI가 풀면서 매긴 값)</p><button class="ib kp" data-f="odd" data-a="${q.id}" aria-pressed="${!!Y[q.id]}">${Y[q.id]?'풀이가 이상하다고 표시함':'풀이가 이상하면 표시하기'}</button></div>`;
}
const inS=()=>S&&!S.exam&&location.hash==='#s';
function same(q){
  const L=last(),g=(LQ[q.id]||[]).map(i=>[i,LK[i]]);if(!g.length)return'';
  return `<h3>같은 쟁점의 다른 기출</h3>${g.map(([i,x])=>{const o=x.i.filter(z=>z[0]!==q.id),me=x.i.find(z=>z[0]===q.id)[1];return `<details class="gp"><summary><b>${E(x.n)}</b> <span class="s">${o.length}문항</span></summary>${me?`<p class="s">이 문항에서는 ${E(me)}</p>`:''}<p>${E(x.p)}</p><p class="s">${o.map(z=>`${head(z[0])}${L[z[0]]?(L[z[0]].ok?' 맞힘':' 틀림'):''}`).join(' · ')}</p><button class="b k w" data-f="grp" data-a="${i}|${q.id}">${inS()?`이 쟁점 ${o.length}문항을 바로 뒤에 끼우기`:`이 쟁점 ${o.length}문항 풀기`}</button></details>`}).join('')}`;
}
const R={
  home(){
    const d=new Date(),L=last(),w=wrongSet(),du=dueSet(),wk=weak()[0];
    const ex=exams(),t0=day(Date.now()),mon=t0-(new Date(t0).getDay()+6)%7*DAY,ds=[...Array(7)].map((_,i)=>A.some(a=>a.p&&day(a.d)===day(mon+i*DAY+432e5))),nt=A.filter(a=>a.p&&day(a.d)===t0).length,nw=IX.q.filter(q=>q.s===sf&&!L[q.id]).slice(0,10).map(q=>q.id),x0=ex[0],un=x0?IX.q.filter(q=>x0.s.includes(q.s)&&!mg(q.y)&&!old(q.y)&&!L[q.id]).length:0;
    const now=S?['s',S.title,`${S.qs.length}문항 가운데 ${Object.keys(S.picks).length}문항에 답했습니다.`,'data-go="s"','이어서 풀기']:du.length?['due',`다시 볼 ${Math.min(du.length,20)}문항`,`틀리거나 헷갈렸던 문항입니다. 약 ${est(du.slice(0,20))} 걸립니다.`,'data-f="mix" data-a="due"','풀기']:nw.length?['new',`${SUB[sf][0]} 안 푼 ${nw.length}문항`,`최근 회차부터 뽑습니다. 약 ${est(nw)} 걸립니다.`,'data-f="mix" data-a="new"','풀기']:['day','전 과목 한 번에 풀기','고른 과목은 모두 한 번씩 풀었습니다. 시험처럼 이어서 풀 차례입니다.','data-go="day"','회차 고르기'];
    V.innerHTML=`<h1>${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일</h1><button class="ib kp" data-go="set">${ex.length?ex.map(x=>x.k?`${x.n}까지 ${x.k}일`:`오늘은 ${x.n} 시험일입니다`).join(' · '):'시험일 넣기'}</button>
    <section class="now"><p class="s">지금 할 것</p><h2>${E(now[1])}</h2><p>${now[2]}</p><button class="b p w" ${now[3]}>${now[4]}</button>${S?'<button class="b w q" data-f="drop">이 묶음 그만두기</button>':''}</section>
    <div class="box dy"><div><b>${nt}</b><span class="s">오늘 푼 문항</span></div><div class="dots" role="img" aria-label="이번 주에 ${ds.filter(Boolean).length}일 풀었습니다">${ds.map((o,i)=>`<span class="${o?'o':''} ${mon+i*DAY<=t0&&t0<mon+(i+1)*DAY?'n':''}"><i></i>${'월화수목금토일'[i]}</span>`).join('')}</div>${x0&&x0.k&&un?`<p class="s">${x0.n.slice(0,2)} 7급 기출 ${x0.s.includes('hun')?'2021년부터 나온 것 ':''}가운데 ${un}문항을 아직 안 풀었습니다. 하루 ${Math.ceil(un/x0.k)}문항이면 시험 전에 한 번씩 다 풉니다.</p>`:''}</div>
    <h2>과목</h2>${chips('sf',subs(),sf)}
    <div class="cols"><div><div class="box">${now[0]!=='new'?li('data-f="mix" data-a="new"','안 푼 문항 10개',`${SUB[sf][0]}에서 최근 회차부터 뽑습니다`):''}
    ${li('data-go="again"','다시 볼 문항',w.length?(du.length?'오늘 볼 때가 된 문항이 있습니다':'오늘 볼 문항은 없습니다'):'틀리거나 헷갈린 문항이 여기에 모입니다',w.length?`오늘 ${du.length}<br>모두 ${w.length}`:'')}
    ${wk?li(`data-f="unit" data-a="${wk.s}/${E(wk.u)}"`,`${E(wk.u)} 더 풀기`,`${SUB[wk.s][0]} · ${wk.n}문항 가운데 ${wk.n-wk.k}문항을 틀렸습니다`):''}
    ${li('data-go="oxset"','선지 하나씩 판정하기','2차 과목 선지가 맞는지 틀린지 고릅니다')}
    ${li('data-go="day"','전 과목 한 번에 풀기','1차 세 과목이나 2차 네 과목을 이어서 풉니다')}
    ${stale()?li('data-f="exp"','기록 저장하기','기록이 이 기기에만 있습니다. 파일로 남기면 기기를 바꿔도 되살립니다'):''}</div></div><div><h2>${SUB[sf][0]} 최근 회차</h2><div class="box">${papersOf(sf,false).slice(0,3).map(p=>pl(p,L)).join('')}</div></div></div>`;
  },
  solve(){
    const L=last();
    V.innerHTML=`<h1>풀기</h1><p class="s">회차를 고른 뒤 시험처럼 풀지 한 문항씩 풀지 정합니다.</p>${chips('sf',subs(),sf)}${exC(sf)}<div class="box">${li('data-go="mk"','조건 골라 풀기','안 푼 것이나 틀린 것이나 오래 걸린 것만 모읍니다')}${li('data-f="mix" data-a="weak"','약한 유형 섞어 풀기',`${SUB[sf][0]}에서 많이 틀린 유형 셋을 섞어 10문항을 냅니다`)}</div><div class="cols"><div><h2>${{m:'민간경력자 회차',j:'지방직 7급 회차'}[kx(sf)]||'회차'}</h2>${{m:'<p class="s">5급과 7급 민간경력자를 뽑은 PSAT입니다. 7급 진도에는 넣지 않습니다.</p>',j:'<p class="s">지방공무원 7급 공개채용 시험입니다. 국가직 진도에는 넣지 않습니다.</p>'}[kx(sf)]||''}<div class="box">${papersOf(sf).map(p=>pl(p,L)).join('')}</div></div>
    <div><h2>유형별로 풀기</h2><p class="s">한 문항씩 바로 채점합니다.</p><div class="box">${units(sf).map(u=>li(`data-f="unit" data-a="${sf}/${E(u.u)}"`,E(u.u),'',`${u.l.filter(q=>L[q.id]).length} / ${u.l.length}`)).join('')}</div></div></div>`;
  },
  mk(){
    const M=R.mm??={s:[sf],w:'new',n:10,e:0,x:psat(sf)?kx(sf):'7',z:psat(sf)?'7':kx(sf)},l=mkList(),pk=R.mq=shuf(l).slice(0,M.n),n=pk.length,ch=(k,o,v)=>`<div class="row wrap" style="margin:4px 0 12px">${o.map(([a,b])=>`<button class="c" data-f="mkc" data-a="${k}|${a}" aria-pressed="${Array.isArray(v)?v.includes(a):v===a}">${b}</button>`).join('')}</div>`;
    V.innerHTML=`<button class="ib" data-go="solve">← 풀기</button><h1>조건 골라 풀기</h1><h2>과목</h2>${ch('s',subs(),M.s)}${M.s.some(s=>has(s,'m'))?`<h2>1차 시험</h2>${ch('x',[['7','7급'],['m','민간경력자'],['a','둘 다']],M.x)}`:''}${M.s.some(s=>has(s,'j'))?`<h2>2차 시험</h2>${ch('z',[['7','국가직'],['j','지방직'],['a','둘 다']],M.z)}`:''}<h2>어떤 문항</h2>${ch('w',[['new','안 푼 것'],['bad','지난번에 틀린 것'],['un','헷갈린 것'],['slow','오래 걸린 것'],['all','모두']],M.w)}<h2>몇 문항</h2>${ch('n',[[10,'10'],[20,'20'],[25,'25'],[40,'40']],M.n)}<h2>방식</h2>${ch('e',[[0,'한 문항씩 채점'],[1,'시험처럼']],M.e)}<p>${l.length?`조건에 맞는 문항은 ${l.length}개입니다.${M.e?` ${n}문항을 ${est(pk)} 안에 풉니다.`:''}`:'조건에 맞는 문항이 없습니다. 과목을 더하거나 다른 조건을 골라 주세요.'}</p><button class="b p w" data-f="mkgo" ${n?'':'disabled'}>${n}문항 풀기</button>`;
  },
  set(){
    const o=(k,l,d)=>chips('st',l.map(([v,t])=>[k+'|'+v,t]),k+'|'+(ST[k]??d));
    const sample=S?.qs[S.i]||IX.q.find(q=>q.s===sf)?.id;
    V.innerHTML=`<button class="ib" data-f="back">← 뒤로</button><h1>설정</h1><h2>시험일</h2><div class="box"><label class="dt-row">1차 PSAT<input type="date" data-d="d1" value="${E(ST.d1??'2027-07-10')}"></label><label class="dt-row">2차${ST.d2?'':'<span class="s" style="margin-left:auto">아직 안 정함</span>'}<input type="date" data-d="d2" value="${E(ST.d2||'')}"></label><p class="s">2027년 PSAT 기본 시험일은 7월 10일입니다. 날짜를 비우면 남은 날을 보이지 않습니다.</p></div>
    <h2>글자 크기</h2>${o('fs',[[0,'작게'],[1,'보통'],[2,'크게'],[3,'아주 크게']],1)}${sample?`<div class="pv">${img(sample,false)}</div>`:''}<h2>줄 간격</h2>${o('lh',[[0,'좁게'],[1,'보통'],[2,'넓게']],1)}<div class="box ans"><p>풀이 글은 이 크기와 줄 간격으로 보입니다.</p></div>
    <h2>화면 밝기</h2>${o('th',[['','기기 따라'],['light','밝게'],['dark','어둡게']],'')}<h2>시험 때 진도 막대</h2>${o('pc',[[1,'보이기'],[0,'숨기기']],1)}<p class="s">채워진 만큼이 답한 문항이고 세로선이 지금쯤 와 있어야 할 자리입니다.</p>
    <h2>알아 두면 빠른 조작</h2><div class="box"><p>답 번호를 길게 누르면 그 선지를 지웁니다. 한 번 더 길게 누르면 되돌립니다.</p><p>시험지를 옆으로 밀면 이전 문항이나 다음 문항으로 갑니다. 필기나 크게 보기를 켠 동안에는 넘어가지 않습니다.</p><p>시계를 누르면 숨깁니다. 시험이 5분 남으면 다시 나옵니다.</p>${matchMedia('(hover:hover)').matches?'<p>키보드는 숫자로 고르고 Shift와 숫자로 지웁니다. Q W E는 확실과 애매와 찍음입니다.</p>':''}</div>`;
    V.querySelectorAll('[data-d]').forEach(e=>e.onchange=()=>{ST[e.dataset.d]=e.value;save('gc.t',ST);const s=e.parentNode.querySelector('.s');if(s)s.hidden=!!e.value});
  },
  p(k){
    const p=IX.papers.find(x=>x.k===k);if(!p)return go('solve');const L=last(),l=IX.q.filter(q=>q.p===k),dn=l.filter(q=>L[q.id]).length,h=H.map((x,i)=>[x,i]).filter(([x])=>x.exam&&x.qs.length===l.length&&x.qs.every(z=>pk(z.q)===k)).reverse();
    V.innerHTML=`<button class="ib" data-go="solve">← 풀기</button><h1>${yl(p.y)} ${SUB[p.s][0]}</h1><p class="s">${p.d} · ${p.b}책형 · ${l.length}문항${dn?` · ${dn}문항 풂`:''}</p>${old(p.y)?`<p class="s">정답은 시험 당시 법과 판례를 따릅니다. ${(n=>n?`지금 법으로 풀면 답이 달라지는 문항이 ${n}개 있고 풀이에 적어 두었습니다.`:'지금 법으로 풀어도 답이 달라지는 문항은 없습니다.')(l.filter(q=>q.now).length)}</p>`:''}
    <div class="box">${li(`data-f="exam" data-a="${k}"`,'시험처럼 풀기',`${pm(p)}분을 재고 답안을 낸 뒤에 채점합니다`)}${li(`data-f="each" data-a="${k}"`,'한 문항씩 풀기','채점을 누르면 바로 풀이가 나옵니다')}${li(`data-go="omr/${k}"`,'종이에 푼 답 채점하기','고른 번호만 옮겨 적으면 됩니다')}</div>
    ${h.length?`<h2>푼 기록</h2><div class="box">${h.map(([x,i])=>li(`data-go="res/${i}"`,`${x.qs.filter(z=>z.ok).length} / ${l.length}`,new Date(x.d).toLocaleDateString('ko-KR'),x.sec?mm(x.sec):'시간 안 잼')).join('')}</div>`:''}`;
  },
  omr(k){
    const p=IX.papers.find(x=>x.k===k);if(!p)return go('solve');const l=IX.q.filter(q=>q.p===k),D=R.pp?.k===k?R.pp:R.pp={k,a:{}};
    V.innerHTML=`<button class="ib" data-go="p/${k}">← 회차</button><h1>종이 답 채점</h1><p class="s">${yl(p.y)} ${SUB[p.s][0]} ${p.b}책형 번호대로 고르세요. 비워 둔 문항은 틀린 것으로 칩니다.</p><div class="box">${l.map(q=>`<div class="pr"><span>${q.n}</span>${[...Array(SUB[p.s][1])].map((_,i)=>`<button data-m="${q.id}|${i+1}" aria-label="${q.n}번 ${i+1}" aria-pressed="${D.a[q.id]===i+1}">${CN[i]}</button>`).join('')}</div>`).join('')}</div><button class="b p w" data-f="pmark" data-a="${k}">채점하기</button>`;
    V.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const [q,n]=b.dataset.m.split('|');D.a[q]===+n?delete D.a[q]:D.a[q]=+n;b.parentNode.querySelectorAll('button').forEach((c,i)=>c.setAttribute('aria-pressed',D.a[q]===i+1))});
  },
  day(){
    const ys=[...new Set(IX.papers.map(p=>p.y))],y2=ys.filter(y=>!mg(y)&&!old(y)),y0=ys.filter(y=>old(y)&&!jb(y)&&['hun','hbl','hhk','eco'].every(s=>IX.papers.some(p=>p.y===y&&p.s===s))),yj=ys.filter(y=>jb(y)&&['hun','hbl','hhk','eco'].every(s=>IX.papers.some(p=>p.y===y&&p.s===s))),y1=ys.filter(y=>['eon','ja','sang'].every(s=>IX.papers.some(p=>p.y===y&&p.s===s)));
    V.innerHTML=`<button class="ib" data-go="home">← 오늘</button><h1>전 과목 한 번에</h1><p class="s">과목을 이어서 풀고 과목마다 맞힌 수를 봅니다. 중간에 나가도 이어서 풀 수 있습니다.</p><h2>1차 75문항 180분</h2><div class="box">${y1.map(y=>li(`data-f="all" data-a="${y}|1"`,yl(y),'언어논리와 상황판단과 자료해석')).join('')}</div><h2>2차 100문항 100분</h2><div class="box">${y2.map(y=>li(`data-f="all" data-a="${y}|2"`,yl(y),'헌법과 행정법과 행정학과 경제학')).join('')}</div>${y0.length?`<h2>2020년까지 2차 80문항 80분</h2><div class="box">${y0.map(y=>li(`data-f="all" data-a="${y}|2"`,yl(y),'헌법과 행정법과 행정학과 경제학')).join('')}</div>`:''}${yj.length?`<h2>지방직 2차 80문항 80분</h2><div class="box">${yj.map(y=>li(`data-f="all" data-a="${y}|2"`,yl(y),'헌법과 행정법과 행정학과 경제학')).join('')}</div>`:''}`;
  },
  again(){
    const w=wrongSet(),d=dueSet(),L=last(),m=left(),mw=twice();
    V.innerHTML=`<button class="ib" data-go="home">← 오늘</button><h1>다시 볼 문항</h1><p class="s">틀린 문항은 하루 뒤에 다시 나오고 한 번 맞히면 이레 뒤에 또 나옵니다. 두 번 이어서 맞히면 빠집니다. 확실하다고 고르고 틀린 문항은 3주 뒤에 한 번 더 나옵니다.</p>
    ${w.length?`<div class="box">${li('data-f="mix" data-a="due"','오늘 볼 문항 풀기','오래된 것부터 20문항까지 풉니다',d.length+'문항')}${li('data-f="mix" data-a="wrong"','모은 문항 섞어 풀기','한 문항씩 바로 채점합니다',w.length+'문항')}${li('data-f="mix" data-a="wexam"','시험지로 풀기','20문항까지 시간을 재고 한꺼번에 채점합니다')}</div>
    ${mw.length?`<h2>두 번 이상 틀린 문항</h2><div class="box">${li('data-f="mix" data-a="twice"','이 문항만 풀기','',mw.length+'문항')}${mw.slice(0,30).map(([i,n])=>li(`data-go="q/${i}"`,E(Q[i].t),head(i),n+'번 틀림')).join('')}</div>`:''}
    ${Object.entries(SUB).map(([k,v])=>{const l=w.filter(i=>Q[i].s===k);return l.length?`<h2>${v[0]}</h2><div class="box">${l.map(i=>li(`data-go="q/${i}"`,E(Q[i].t),`${head(i)} · ${E(Q[i].b)}`,L[i]?`${m[i]}번 더 맞히기<br>푼 날 ${new Date(L[i].d).getMonth()+1}/${new Date(L[i].d).getDate()}`:'넣어 둠')).join('')}</div>`:''}).join('')}`:'<div class="box"><p>아직 모인 문항이 없습니다. 틀리거나 헷갈렸다고 표시하면 여기에 모입니다.</p></div>'}`;
  },
  iss(s){
    s=SUB[s]?s:sf;const l=LK.map((g,i)=>[g,i]).filter(([g])=>g.s===s),L=last();
    V.innerHTML=`<button class="ib" data-go="map">← 지도</button><h1>되풀이된 쟁점</h1><p class="s">${SUB[s][0]} ${s==='eon'||s==='ja'||s==='sang'?'문항을 푸는 방법이 같은 것끼리':'기출 선지를 같은 쟁점끼리'} 묶었습니다. AI가 묶은 것입니다.</p>${chips('is',subs(),s)}<div class="box">${l.map(([g,i])=>li(`data-go="grp/${i}"`,E(g.n),[...new Set(g.i.map(z=>yl(Q[z[0]].y).replace('추가채용','추')))].join(' · '),`${g.i.filter(z=>L[z[0]]).length} / ${g.i.length}`)).join('')||'<p>묶인 쟁점이 없습니다.</p>'}</div>`;
  },
  grp(i){
    const g=LK[+i];if(!g)return go('map');const L=last();
    V.innerHTML=`<button class="ib" data-go="iss/${g.s}">← 쟁점</button><h1>${E(g.n)}</h1><p class="s">${SUB[g.s][0]} ${g.i.length}문항</p>${g.i.some(z=>L[z[0]])?`<div class="note">${E(g.p)}</div>`:'<p class="s">한 문항이라도 풀면 가르는 기준이 여기에 나옵니다.</p>'}<button class="b p w" data-f="grp" data-a="${i}|" style="margin:12px 0">이 쟁점 풀기</button><div class="box">${g.i.map(z=>li(`data-go="q/${z[0]}"`,E(Q[z[0]].t),`${head(z[0])}${z[1]?` · ${E(z[1])}`:''}`,L[z[0]]?(L[z[0]].ok?'맞힘':'틀림'):'')).join('')}</div>`;
  },
  map(){
    const ys=papersOf(sf).map(p=>p.y).reverse(),U=units(sf),L=last();
    V.innerHTML=`<h1>출제 지도</h1><p class="s">회차마다 어떤 유형이 몇 문항 나왔는지 봅니다. 유형을 누르면 문항 목록이 나옵니다.</p><input type="search" id="sr" placeholder="소재나 쟁점으로 찾기" aria-label="소재나 쟁점으로 찾기"><div id="so"></div>${chips('sf',subs(),sf)}${exC(sf)}
    ${kx(sf)!=='7'?'':`<div class="box">${li(`data-go="iss/${sf}"`,'되풀이된 쟁점',`${SUB[sf][0]}에서 여러 번 나온 것끼리 묶었습니다`,LK.filter(g=>g.s===sf).length+'개')}</div>`}<div class="scroll"><table><tr><th>유형</th>${ys.map(y=>`<th>${y.slice(2,4)}${y.endsWith('x')?'추':''}</th>`).join('')}<th>합</th></tr>${U.map(u=>`<tr><td><button data-go="unit/${sf}/${E(u.u)}">${E(u.u)}</button></td>${ys.map(y=>{const n=u.l.filter(q=>q.y===y).length;return `<td class="${n?'':'z'}">${n||'·'}</td>`}).join('')}<td><b>${u.l.length}</b></td></tr>`).join('')}</table></div>
    <h2>자주 나온 함정</h2><p class="s">${{m:'민간경력자 ',j:'지방직 '}[kx(sf)]||''}${SUB[sf][0]}의 틀린 선지와 틀린 보기를 센 값입니다.</p><div class="box">${(IX.traps[sf+(kx(sf)==='7'?'':kx(sf))]||[]).slice(0,8).map(([t,n],i,l)=>`<div style="padding:6px 0"><div class="row sp"><span>${E(t)}</span><span class="s">${n}번</span></div><div class="bar"><i style="width:${n/l[0][1]*100}%"></i></div></div>`).join('')}</div>`;
    $('#sr').oninput=e=>{
      const t=e.target.value.trim().replace(/\s/g,''),l=t.length<2?[]:IX.q.filter(q=>(q.t+q.b+q.u).replace(/\s/g,'').includes(t));
      $('#so').innerHTML=t.length<2?'':`<div class="box" style="margin-top:12px">${l.length?`<p class="s">${l.length}문항${l.length>40?' 가운데 40문항만 보입니다':''}</p>`:''}${l.slice(0,40).map(q=>ql(q,L)).join('')||'<p>찾는 말이 들어간 문항이 없습니다. 더 짧은 낱말로 찾아 보세요.</p>'}</div>`;
    };
  },
  unit(s,u){
    const l=IX.q.filter(q=>q.s===s&&q.u===u&&kd(q.y)===kx(s)),L=last();
    V.innerHTML=`<button class="ib" data-go="map">← 지도</button><h1>${E(u)}</h1><p class="s">${SUB[s][0]} ${l.length}문항</p>${exC(s)}<button class="b p w" data-f="unit" data-a="${s}/${E(u)}" style="margin:12px 0">10문항 풀기</button>${l.length>10?`<button class="b w" data-f="unitall" data-a="${s}/${E(u)}" style="margin:0 0 12px">${l.length}문항 끝까지 풀기</button>`:''}<div class="box">${l.map(q=>ql(q,L)).join('')}</div>`;
  },
  async q(id){
    await needv([id]);const q=full(id),h=hist(id),l=R.ls||[],i=l.indexOf(id),nb=(k,t,n)=>`<button class="ib ar" data-f="nb" data-a="${l[k]||''}" aria-label="${n}" ${l[k]?'':'disabled'}>${t}</button>`;
    V.innerHTML=`<div class="row sp"><button class="ib" data-f="back">← 뒤로</button><button class="ib" data-f="bm" data-a="${id}" aria-pressed="${!!B[id]}">${B[id]?'다시 풀 목록에서 빼기':'다시 풀 목록에 넣기'}</button></div><div class="row sp"><h1>${head(id)}</h1>${i>=0&&l.length>1?`<span class="row nb">${nb(i-1,'‹','목록의 이전 문항')}<span class="s">${i+1} / ${l.length}</span>${nb(i+1,'›','목록의 다음 문항')}</span>`:''}</div>${h.length?'':`<p class="s">아직 풀지 않은 문항입니다. 답을 낸 뒤에 풀이가 열립니다.</p><button class="b p w" data-f="one" data-a="${id}" style="margin:4px 0 12px">이 문항 풀기</button>`}
    ${h.length?`<div class="two"><div>${img(id)}</div><div class="side"><button class="b w" data-f="one" data-a="${id}" style="margin:12px 0">다시 풀기</button><div class="box">${expl(q)}</div>${l[i+1]?`<button class="b p w" data-f="nb" data-a="${l[i+1]}">목록의 다음 문항</button>`:''}</div></div>`:`<div class="one">${img(id)}</div>`}`;hint();ink();
  },
  async s(){if(!S)return go('home');await needv(S.qs);if(!S)return go('home');solveView()},
  res(i){
    const sc=(k,o,t)=>{if(t===20&&whole(hq))return [o*5+'점',''];if(t!==25)return'';const w=25-o,g=v=>v.reduce(([l,n],[p,c])=>{const x=Math.min(n,c);return [l+x*p,n-x]},[0,w])[0],a=100-g([[5,3],[4,19],[3,3]]),b=100-g([[3,3],[4,19],[5,3]]);return [o*4+'점',SUB[k][1]===5?(a===b?a+'점':`${a}점에서 ${b}점 사이`):'']};
    const h=H[+i];if(!h)return go('log');const hq=(Array.isArray(h.qs)?h.qs:[]).filter(x=>x&&Q[x.q]);if(!hq.length)return go('log');
    const ok=hq.filter(x=>x.ok).length,av=h.sec/hq.length,cut=Object.fromEntries(Object.keys(SUB).map(k=>{const t=hq.filter(x=>Q[x.q].s===k&&x.s);return [k,Math.max(h.exam?SUB[k][2]*60/25:0,t.length?t.reduce((a,x)=>a+x.s,0)/t.length:0)*1.4]})),ss=Object.keys(SUB).filter(k=>hq.some(x=>Q[x.q].s===k)),lg=x=>x.s&&x.s>cut[Q[x.q].s];
    V.innerHTML=`<button class="ib" data-go="log">← 기록</button><h1>${E(h.title)}</h1><div class="box"><div class="row sp"><span>맞힌 문항</span><b>${ok} / ${hq.length}</b></div>${h.exam&&ss.length===1&&sc(ss[0],ok,hq.length)?(([x,y])=>`<div class="row sp"><span>점수</span><b>${x}</b></div>${y?`<div class="row sp"><span>2027년 배점이면</span><b>${y}</b></div><p class="s" style="margin-top:8px">2027년 PSAT부터 어려운 문항은 5점이고 쉬운 문항은 3점입니다. 각각 15% 안에서 나오므로 세 문항씩으로 보고 셈했습니다. 어느 문항이 5점인지는 기출에 정해져 있지 않아 범위로 보입니다.</p>`:''}`)(sc(ss[0],ok,hq.length)):''}${h.sec?`<div class="row sp"><span>걸린 시간</span><b>${mm(h.sec)}</b></div><div class="row sp"><span>문항마다 평균</span><b>${mm(av)}</b></div>`:''}</div>${ss.length>1?`<h2>과목</h2><div class="box">${ss.map(k=>{const t=hq.filter(x=>Q[x.q].s===k);return `<div class="row sp" style="padding:6px 0"><span>${SUB[k][0]}</span><span>${t.filter(x=>x.ok).length} / ${t.length}${h.exam&&(t.length===25||whole(t))?` · ${t.filter(x=>x.ok).length*100/t.length}점`:''}${h.sec?` · ${mm(t.reduce((a,x)=>a+x.s,0))}`:''}</span></div>`}).join('')}</div>`:''}
    ${resMore({...h,qs:hq},+i,ss)}${[['틀린 문항',hq.filter(x=>!x.ok)],['맞혔지만 오래 걸린 문항',hq.filter(x=>x.ok&&lg(x))],['나머지',hq.filter(x=>x.ok&&!lg(x))]].map(([t,l])=>l.length?`<h2>${t}</h2><div class="box">${l.map(x=>li(`data-go="q/${x.q}"`,head(x.q),E(Q[x.q].t+' · '+Q[x.q].u),`${x.p?`고른 답 ${CN[x.p-1]}`:'답 안 함'}${x.s?`<br>${mm(x.s)}`:''}`)).join('')}</div>`:'').join('')}`;
  },
  log(){
    const now=Date.now(),t0=day(now),mon=t0-(new Date(t0).getDay()+6)%7*DAY,pm=mon-7*DAY,cu=A.filter(a=>a.d>=mon),pv=A.filter(a=>a.d>=pm&&a.d<now-7*DAY),tm=l=>l.reduce((s,a)=>s+(a.s||0),0),ds=[...Array(7)].map((_,i)=>A.filter(a=>day(a.d)===day(mon+i*DAY+432e5)).length),mx=Math.max(...ds,1),ys=Object.keys(Y).filter(k=>Q[k]),nt=Object.keys(N).filter(k=>N[k]&&Q[k]),W=weak(),tc={};A.forEach(a=>a.g&&(tc[a.g]=(tc[a.g]||0)+1));
    V.innerHTML=`<div class="row sp"><h1>기록</h1><button class="ib" data-go="set">설정</button></div>${A.length?`<h2>이번 주</h2><div class="box"><div class="wk" role="img" aria-label="요일마다 푼 문항 수. ${ds.map((n,i)=>'월화수목금토일'[i]+' '+n).join(', ')}">${ds.map((n,i)=>`<div><span>${n||''}</span><i style="height:${n/mx*72}px"></i><b>${'월화수목금토일'[i]}</b></div>`).join('')}</div><table><tr><th></th><th>이번 주</th><th>지난주 이맘때</th></tr><tr><td>푼 문항</td><td>${cu.length}</td><td>${pv.length}</td></tr><tr><td>맞힌 문항</td><td>${cu.filter(a=>a.ok).length}</td><td>${pv.filter(a=>a.ok).length}</td></tr><tr><td>푼 시간</td><td>${hm(tm(cu))}</td><td>${hm(tm(pv))}</td></tr></table></div>${trend(mon)}${habit()}${W.length?`<h2>많이 틀린 유형</h2><div class="box">${W.slice(0,6).map(w=>li(`data-go="unit/${w.s}/${E(w.u)}"`,E(w.u),SUB[w.s][0],`${w.n}문항 중 ${w.n-w.k}문항 틀림`)).join('')}</div>`:''}<h2>과목</h2><div class="scroll"><table><tr><th>과목</th><th>푼 문항</th><th>맞힌 풀이</th><th>평균 시간</th></tr>${[false,true].flatMap(m=>Object.entries(SUB).map(([k,v])=>{const a=A.filter(x=>Q[x.q]?.s===k&&mg(Q[x.q].y)===m),t=a.filter(x=>x.s);return m&&!a.length?'':`<tr><td>${m?'민간경력자 ':''}${v[0]}</td><td>${new Set(a.map(x=>x.q)).size} / ${IX.q.filter(q=>q.s===k&&mg(q.y)===m).length}</td><td>${a.length?`${a.filter(x=>x.ok).length} / ${a.length}`:'·'}</td><td>${t.length?mm(t.reduce((s,x)=>s+x.s,0)/t.length):'·'}</td></tr>`})).join('')}</table></div>`:'<div class="box"><p>아직 푼 문항이 없습니다. 한 문항만 풀어도 요일마다 푼 양과 과목마다 맞힌 수가 여기에 나옵니다.</p><button class="b p w" data-go="solve">문제 고르러 가기</button></div>'}
    ${Object.keys(tc).length?`<h2>틀린 까닭</h2><div class="box">${Object.entries(tc).sort((a,b)=>b[1]-a[1]).map(([t,n])=>li(`data-go="tag/${E(t)}"`,E(t),'',n+'번')).join('')}</div>`:''}
    ${nt.length?`<h2>내 메모</h2><div class="box">${nt.map(k=>li(`data-go="q/${k}"`,E(N[k]),`${head(k)} · ${E(Q[k].t)}`)).join('')}</div>`:''}
    ${ys.length?`<h2>풀이가 이상하다고 표시한 문항</h2><div class="box">${ys.map(k=>li(`data-go="q/${k}"`,E(Q[k].t),head(k))).join('')}${li('data-f="ycopy"','목록 복사하기','AI에게 붙여 넣어 다시 확인시킬 수 있습니다')}</div>`:''}
    <h2>푼 묶음</h2>${H.length?`<div class="box">${H.map((h,i)=>li(`data-go="res/${i}"`,E(h.title),new Date(h.d).toLocaleDateString('ko-KR'),`${h.qs.filter(x=>x.ok).length} / ${h.qs.length}${h.sec?`<br>${mm(h.sec)}`:''}`)).reverse().join('')}</div>`:'<p class="s">한 묶음을 끝까지 풀면 여기에 쌓입니다.</p>'}
    <h2>옮기기와 저장</h2><div class="box">${li('data-f="exp"','기록 내보내기','파일로 저장합니다. 드라이브에 두면 기기를 바꿔도 이어 갑니다')}${li('data-f="imp"','기록 가져오기','내보낸 파일을 지금 기록에 더합니다')}</div><input type="file" id="fi" accept="application/json,.json" hidden><p class="s">정답은 인사혁신처 공식 정답표입니다. 풀이와 유형 분류는 AI가 만들고 공식 정답과 맞춰 보았습니다.</p>`;
  },
  tag(t){
    const l=A.filter(a=>a.g===t&&Q[a.q]).reverse(),u=[...new Set(l.map(a=>a.q))],L=last();
    V.innerHTML=`<button class="ib" data-go="log">← 기록</button><h1>${E(t)}</h1><p class="s">이 까닭으로 틀렸다고 적은 문항입니다.</p>${u.length?`<button class="b p w" data-f="tagrun" data-a="${E(t)}" style="margin:12px 0">다시 풀기</button><div class="box">${u.map(i=>ql(Q[i],L)).join('')}</div>`:''}`;
  },
  oxset(){
    const l=['hun','hbl','hhk','eco'];if(!l.includes(R.os))R.os=l.includes(sf)?sf:'hun';const U=units(R.os).filter(u=>u.l.some(q=>q.ox));
    V.innerHTML=`<button class="ib" data-go="home">← 오늘</button><h1>선지 판정</h1><p class="s">기출 선지를 한 문장씩 보고 맞다와 틀리다 가운데 고릅니다. 채점은 앱이 합니다.</p>${chips('os',l.map(k=>[k,SUB[k][0]]),R.os)}<button class="b p w" data-go="ox/${R.os}" style="margin-bottom:12px">전체에서 20개 풀기</button>${Object.keys(O).length?`<button class="b w" data-go="ox/my" style="margin-bottom:12px">모아 둔 선지 ${Object.keys(O).length}개 풀기</button>`:''}<div class="box">${U.map(u=>li(`data-go="ox/${R.os}/${E(u.u)}"`,E(u.u),'',u.l.reduce((s,q)=>s+q.ox,0)+'개')).join('')}</div>`;
  },
  async ox(s,u){
    const my=s==='my',c=IX.q.filter(q=>my?Object.keys(O).some(k=>k.startsWith(q.id+'/')):q.s===s&&q.ox&&(!u||q.u===u));await needv(c.map(q=>q.id));
    const seen={};X.forEach(x=>seen[x.k]=x.ok?1:3);let l=[];
    for(const q of c)full(q.id).opts.forEach(o=>o.t&&(!my||O[q.id+'/'+o.o])&&l.push({k:q.id+'/'+o.o,q,o}));
    l=shuf(l).sort((a,b)=>(seen[b.k]??2)-(seen[a.k]??2)).slice(0,20);let i=0,k=0;
    const show=()=>{
      const z=l[i];
      if(!z){document.body.classList.remove('solve');V.innerHTML=`<h1>다 풀었습니다</h1><p>${l.length}개 가운데 ${k}개를 맞혔습니다. 틀린 선지는 다음에 먼저 나옵니다.</p><div class="row"><button class="b p" data-f="again">이어서 20개</button><button class="b" data-go="oxset">단원 고르기</button></div>`;return}
      V.innerHTML=`<div class="top"><button class="ib" data-go="oxset" aria-label="그만하기">✕</button><span class="t">${i+1} / ${l.length}</span><span class="s">${yl(z.q.y)}</span></div><p class="s">${E(z.q.u)}</p><p class="ox">${FN(z.o.t)}</p><div id="oa"></div><div class="dock"><div class="picks"><button data-o="1">맞다</button><button data-o="0">틀리다</button></div></div>`;
      V.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
        const y=b.dataset.o==='1',ok=y===z.o.c;k+=ok;X=X.filter(x=>x.k!==z.k);X.push({k:z.k,ok,d:Date.now()});save('gc.x',X);
        $('#oa').innerHTML=`<div class="box ans"><p><b class="${ok?'good':'bad'}">${ok?'맞혔습니다.':'틀렸습니다.'}</b> ${z.o.c?'맞는':'틀린'} 문장입니다.</p><p>${E(z.o.w)}</p>${z.o.b?`<p class="s">${law(z.o.b)}</p>`:''}<p class="s">${head(z.q.id)} ${E(z.o.o)}</p><button class="ib kp" data-f="opt" data-a="${z.k}" aria-pressed="${!!O[z.k]}">${O[z.k]?'모아 둔 선지':'이 선지 모아 두기'}</button></div>`;
        $('.dock').innerHTML='<div><button class="b p w" id="nx">다음</button></div>';$('#nx').onclick=()=>{i++;show();scrollTo(0,0)};
      });
    };show();
  }
};
/* 결과와 기록에 붙는 그림 */
function resMore(h,i,ss){
  const q=h.qs,num=ss.every(s=>(l=>l.length===25||whole(l))(q.filter(x=>Q[x.q].s===s))),nn=x=>num?Q[x.q].n:q.indexOf(x)+1,st=x=>x.ok?'○':x.p?'×':'–',nm=x=>x.ok?'맞힘':x.p?'틀림':'빈 답',cnt=(l,f)=>l.filter(f).length;
  const rv=q.some(x=>typeof x.ok2==='boolean'),ch=q.filter(x=>x.f&&x.p),mk=q.filter(x=>x.k),no=q.filter(x=>!x.k),del=cnt(q,x=>x.x),us=weakIn(q);
  const rh=rv?`<h2>다시 본 결과</h2><div class="box"><div class="row sp"><span>다시 보기 전</span><b>${cnt(q,x=>x.ok)}</b></div><div class="row sp"><span>다시 본 뒤</span><b>${cnt(q,x=>x.ok2)}</b></div><p class="s" style="margin-top:8px">다시 보고 새로 맞힌 문항이 ${cnt(q,x=>!x.ok&&x.ok2)}개입니다. 풀 줄 아는데 서둘렀거나 시간이 모자랐는지 살펴보세요. 그래도 틀린 ${cnt(q,x=>!x.ok2)}문항은 내용부터 다시 보세요.</p></div>`:'';if(q.length<5)return rh;
  return `${rh}
  <h2>한눈에 보기</h2><div class="box">${ss.map(s=>`${ss.length>1?`<h3>${SUB[s][0]}</h3>`:''}<div class="gd">${q.filter(x=>Q[x.q].s===s).map(x=>`<button data-go="q/${x.q}" class="${x.ok?'g':x.p?'r':''} ${x.k?'m':''}" aria-label="${nn(x)}번 ${nm(x)}${x.k?' 표시함':''}">${nn(x)}<b>${st(x)}</b></button>`).join('')}</div>`).join('')}<p class="s" style="margin-top:8px">○ 맞힘 × 틀림 – 빈 답${mk.length?'. 테두리는 나중에 보려고 표시한 문항입니다.':''}</p></div>
  ${h.exam&&h.sec?`<h2>시간을 쓴 곳</h2><div class="box">${ss.map(s=>{const l=q.filter(x=>Q[x.q].s===s),g=pace(l[0].q),mx=Math.max(g*1.2,...l.map(x=>x.s)),ov=l.filter(x=>x.s>g*2);return `${ss.length>1?`<h3>${SUB[s][0]}</h3>`:''}<div class="tb"><u style="bottom:${g/mx*96+20}px"></u>${l.map((x,k)=>`<button data-go="q/${x.q}" title="${nn(x)}번 ${mm(x.s)} ${nm(x)}" aria-label="${nn(x)}번 ${mm(x.s)} ${nm(x)}"><i class="${x.ok?'g':'r'}" style="height:${Math.max(2,x.s/mx*96)}px"></i><span>${!k||(k+1)%5===0?nn(x):''}</span></button>`).join('')}</div><p class="s">가로선은 한 문항 기준 ${mm(g)}입니다. ${ov.length?`두 배를 넘긴 ${ov.length}문항에 ${mm(ov.reduce((t,x)=>t+x.s,0))}을 썼고 ${cnt(ov,x=>!x.ok)}문항을 틀렸습니다.`:'두 배를 넘긴 문항은 없습니다.'}</p>`}).join('')}<p class="s"><span class="ky g"></span>맞힘 <span class="ky r"></span>틀리거나 빈 답</p></div>`:''}
  ${ch.length||mk.length||del?`<h2>답을 고른 과정</h2><div class="box">${ch.length?`<p>답을 바꾼 ${ch.length}문항 가운데 고쳐서 맞힌 것이 ${cnt(ch,x=>x.ok)}개이고 맞던 답을 틀리게 고친 것이 ${cnt(ch,x=>x.fk&&!x.ok)}개입니다.</p>`:''}${mk.length?`<p>나중에 보려고 표시한 ${mk.length}문항에서 ${cnt(mk,x=>x.ok)}개를 맞혔고 표시하지 않은 ${no.length}문항에서 ${cnt(no,x=>x.ok)}개를 맞혔습니다.</p>`:''}${del?`<p>정답인 선지를 지운 문항이 ${del}개 있습니다.</p>`:''}</div>`:''}
  ${us.length?`<button class="b p w" data-f="wk" data-a="${i}">약한 유형 이어서 풀기</button><p class="s" style="margin-top:8px">이번에 많이 틀린 ${us.map(u=>E(u.u)).join(' · ')}에서 다른 회차 문항을 냅니다.</p>`:''}`;
}
const weakIn=q=>{const m={};q.filter(x=>!x.ok).forEach(x=>{const z=Q[x.q],k=z.s+'/'+z.u;(m[k]??={s:z.s,u:z.u,n:0}).n++});return Object.values(m).sort((a,b)=>b.n-a.n).slice(0,3)};
function trend(mon){
  const s=R.ts||'all',ok=a=>Q[a.q]&&(s==='all'||Q[a.q].s===s),w=[...Array(8)].map((_,i)=>{const a=day(mon-(7-i)*7*DAY+432e5),b=day(mon-(6-i)*7*DAY+432e5),l=A.filter(x=>x.d>=a&&x.d<b&&ok(x)),d=new Date(a);return {n:l.length,k:l.filter(x=>x.ok).length,t:`${d.getMonth()+1}/${d.getDate()}`,x:36+i*40}}),p=w.filter(z=>z.n),y=z=>104-z.k/z.n*88;
  return `<h2>여덟 주 추이</h2>${chips('ts',[['all','전체'],...subs()],s)}<div class="box">${p.length>1?`<svg class="tr" viewBox="0 0 352 132" role="img" aria-label="주마다 맞힌 비율. ${p.map(z=>`${z.t} 주 ${z.n}문항 가운데 ${z.k}문항`).join(', ')}">${[0,50,100].map(v=>`<path class="gr" d="M28 ${104-v*.88}H336"/><text x="22" y="${108-v*.88}" text-anchor="end">${v}</text>`).join('')}<path class="ln" d="M${p.map(z=>`${z.x} ${y(z)}`).join('L')}"/>${p.map(z=>`<g><circle class="${z.n<10?'h':''}" cx="${z.x}" cy="${y(z)}" r="4"/><circle cx="${z.x}" cy="${y(z)}" r="18" class="hit"><title>${z.t} 주 ${z.n}문항 가운데 ${z.k}문항 맞힘</title></circle></g>`).join('')}<text class="v" x="${p.at(-1).x}" y="${y(p.at(-1))+(y(p.at(-1))<30?20:-10)}" text-anchor="middle">${Math.round(p.at(-1).k/p.at(-1).n*100)}</text>${w.map((z,i)=>i%2?`<text x="${z.x}" y="124" text-anchor="middle">${z.t}</text>`:'').join('')}</svg><p class="s">주마다 100문항에 몇 문항을 맞힌 셈인지 보입니다. 빈 점은 열 문항보다 적게 푼 주입니다.</p>`:'<p class="s">두 주에 걸쳐 풀면 주마다 맞힌 비율이 선으로 이어집니다.</p>'}</div>`;
}
function habit(){
  const c=A.filter(a=>a.c&&Q[a.q]),f=A.filter(a=>a.f&&a.p),L=last(),z=Object.values(L).filter(a=>sure(a)&&Q[a.q]).reverse(),n=(l,g)=>l.filter(g).length;
  return `${c.length?`<h2>확실한 만큼 맞혔나</h2><div class="box"><table><tr><th>고를 때</th><th>푼 문항</th><th>맞힌 문항</th></tr>${CF.map(([k,t])=>`<tr><td>${t}</td><td>${n(c,a=>a.c===k)}</td><td>${n(c,a=>a.c===k&&a.ok)}</td></tr>`).join('')}</table></div>`:''}${z.length?`<h2>확실했는데 틀린 문항</h2><div class="box">${li('data-f="mix" data-a="sure"','이 문항만 풀기','',z.length+'문항')}${z.slice(0,5).map(a=>li(`data-go="q/${a.q}"`,E(Q[a.q].t),head(a.q))).join('')}</div>`:''}${f.length?`<h2>답을 바꾼 결과</h2><div class="box"><table><tr><th></th><th>문항</th></tr><tr><td>틀린 답을 고쳐 맞힘</td><td>${n(f,a=>a.ok)}</td></tr><tr><td>맞던 답을 고쳐 틀림</td><td>${n(f,a=>a.fk&&!a.ok)}</td></tr><tr><td>고쳤지만 그대로 틀림</td><td>${n(f,a=>!a.fk&&!a.ok)}</td></tr></table></div>`:''}`;
}
function mkList(){const M=R.mm,L=last(),f={new:a=>!a||!a.p&&!a.ok,bad:a=>a&&!a.ok,un:a=>a&&(a.h||a.k||a.c<3),slow:(a,q)=>a?.s>pace(q)*1.4,all:()=>1}[M.w];return IX.q.filter(q=>M.s.includes(q.s)&&(x=>x==='a'||kd(q.y)===x)(psat(q.s)?M.x:M.z)&&f(L[q.id],q.id)).map(q=>q.id)}
/* 화면 꺼짐 막기: 문제를 푸는 동안만 */
let wl=null;async function awake(on){try{if(!on){const w=wl;wl=null;return void await w?.release()}if(wl||document.hidden||!navigator.wakeLock)return;const w=await navigator.wakeLock.request('screen');if(wl||document.hidden||here()!=='s'||!$('#ck'))return void w.release();wl=w;w.onrelease=()=>{if(wl===w)wl=null}}catch{wl=null}}
/* 풀이 */
const BIG=[['100%','크게'],['130%','더 크게'],['165%','원래대로']];R.big=load('gc.big',0);
const size=()=>{const p=$('.paper[data-id]');if(p)p.firstElementChild.style.width=R.big?BIG[R.big][0]:''};
let since=0;
const put=r=>{H.push({title:S.title,exam:S.exam?1:0,s:S.s,d:Date.now(),sec:r.reduce((a,x)=>a+x.s,0),qs:r.map(({q,p,ok,s,k,f,fk,p2,ok2,x})=>({q,p,ok,s,k,f,fk,p2,ok2,x}))});save('gc.h',H)}
const rows=()=>S&&!S.exam?S.qs.filter(q=>S.done[q]).map(q=>hist(q).at(-1)):[],keep=(l=rows())=>{if(l.length)put(l)};
const busy=()=>S&&(S.rv||Object.keys(S.picks).length||Object.keys(S.mk).length);
/* 문제를 다 받은 뒤에만 다음으로. 그사이 화면이나 풀던 묶음이 바뀌었으면 그만둠 */
const ready=async qs=>{const s=S,h=here(),t=setTimeout(()=>say('문제를 불러오는 중입니다.'),500);try{await need(qs)}catch{say('문제를 불러오지 못했습니다. 인터넷에 연결한 뒤 다시 눌러 주세요.');return 0}finally{clearTimeout(t)}return S===s&&here()===h};
async function start(title,qs,o={}){
  if(!qs.length)return say('풀 문항이 없습니다.');
  if(!await ready(qs))return;
  if(S&&!S.exam&&S.qs.every(q=>S.done[q]))keep();
  else if(busy()){const v=await ask('풀던 묶음이 있습니다',doing(),'이어서 풀기','그만두고 새로 시작');if(v!==2)return v?go('s'):0;keep()}
  S={title,qs,i:0,picks:{},sec:{},mk:{},done:{},x:{},cf:{},fp:{},...o};save('gc.s',S);go('s');
}
function lap(){if(!S||!since||S.rv)return;const id=S.qs[S.i];if(!S.done[id])S.sec[id]=(S.sec[id]||0)+(Date.now()-since)/1000;since=Date.now();save('gc.s',S)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){lap();since=0}else if(location.hash==='#s'&&$('.dock')){since=Date.now();awake(1)}});
addEventListener('pagehide',()=>{lap();since=0});
const total=()=>Object.values(S.sec).reduce((a,b)=>a+b,0);
const step=d=>{let i=S.i+d;if(S.rv)while(i>=0&&i<S.qs.length&&!S.rl.includes(i))i+=d;return i>=0&&i<S.qs.length?i:-1};
const PICK_HINT='답 번호를 길게 누르면 그 선지를 지웁니다.';
function solveView(){
  const id=S.qs[S.i],q=full(id),d=S.done[id],n=SUB[Q[id].s][1],del=S.x?.[id]||[];since=Date.now();awake(1);
  const nx=step(1)>=0,ar=(d,t,l,on)=>`<button class="ib ar" data-f="mv" data-a="${d}" aria-label="${l}" ${on?'':'disabled'}>${t}</button>`;
  V.innerHTML=`<div class="top"><button class="ib" data-f="quit" aria-label="나가기">✕</button><span class="row" style="gap:0">${ar(-1,'‹','이전 문항',step(-1)>=0)}<button class="t" data-f="omr" aria-label="문항 목록 열기">${S.i+1} / ${S.qs.length}</button>${ar(1,'›','다음 문항',nx)}</span><button class="t" id="ck" data-f="clk"></button>${S.exam&&!S.rv&&ST.pc!==0?'<div class="pace" id="pc" aria-hidden="true"><i></i><b></b></div>':''}</div>
  <div class="solve-meta"><span class="s">${head(id)}<span id="un"></span></span><span class="solve-acts"><button class="ib" data-f="big">${BIG[R.big][1]}</button><button class="ib" data-f="pen" aria-pressed="false">필기</button><button class="ib" data-f="mk" aria-pressed="${!!S.mk[id]}">${S.exam?'나중에':'또 풀기'}</button></span></div><div id="pt"></div>
  <div class="${d?'two':'one'}"><div>${img(id)}</div>${d?`<div class="side"><div class="box" style="margin-top:12px">${expl(q)}</div></div>`:''}</div>
  <div class="dock">${S.exam||d?'':`<div class="cf" id="cf" ${S.picks[id]?'':'hidden'}><span class="s">얼마나 확실한가요</span>${CF.map(([k,t])=>`<button data-f="cf" data-a="${k}" aria-pressed="${S.cf?.[id]===k}">${t}</button>`).join('')}</div>`}<div class="row">${d?'<button class="b k pq" data-f="peek">문제 보기</button>':`<div class="picks" role="group" aria-label="답 고르기">${[...Array(n)].map((_,i)=>`<button data-f="pick" data-a="${i+1}" class="${del.includes(i+1)?'x':''}" aria-label="${i+1}번${del.includes(i+1)?' 지움':''}" aria-pressed="${S.picks[id]===i+1}">${CN[i]}</button>`).join('')}</div>`}
  ${S.exam||d?(nx?'<button class="b p gx" data-f="mv" data-a="1">다음</button>':`<button class="b p gx" data-f="${S.rv?'fin':'end'}">${S.rv?'채점하기':S.exam?'답안 내기':'끝내기'}</button>`):`<button class="b p gx" data-f="mark" ${S.picks[id]?'':'disabled'}>채점</button>`}</div></div>`;
  size();hint();ink();clearInterval(tick);
  const ck=()=>{const e=$('#ck');if(!e||!S)return clearInterval(tick);if(S.rv){e.textContent='다시 보기';return}const t=total()+(since&&!S.done[S.qs[S.i]]?(Date.now()-since)/1000:0),l=S.exam?S.lim-t:t;const hd=ST.hc&&!(S.exam&&l<=300),b=$('#pc');e.textContent=hd?'시계 보기':l<0?'+'+mm(-l):mm(l);e.setAttribute('aria-label',hd?'시계 보기':`${S.exam?'남은':'걸린'} 시간 ${e.textContent}. 누르면 숨깁니다`);if(b){const g=Math.min(1,t/S.lim),v=Object.keys(S.picks).length/S.qs.length;b.firstElementChild.style.width=v*100+'%';b.lastElementChild.style.left=g*100+'%';b.classList.toggle('lt',(g-v)*S.qs.length>=2)}if(S.exam&&l<=300&&l>0&&S.lim>900&&!S.w5){S.w5=1;say('5분 남았습니다.')}if(S.exam&&!nx)$('#un').textContent=` · 빈 답 ${S.qs.length-Object.keys(S.picks).length}개`;if(S.exam&&l<0&&!S.over){S.over=1;say('시간이 다 됐습니다. 이어서 풀면 넘긴 시간까지 잽니다.')}};
  solveView.ck=ck;ck();tick=setInterval(ck,1000);if(!d&&(ST.tp||0)<2){set('tp',(ST.tp||0)+1);say(PICK_HINT)}
  if(S.i+1<S.qs.length)new Image().src=`q/${S.qs[S.i+1]}.webp`;
}
const set=(k,v)=>{ST[k]=v;save('gc.t',ST)};
/* 백업 파일의 설정은 아는 이름과 맞는 값만 받음 */
const cleanST=t=>{const num={fs:3,lh:2,pc:1,hc:1,tp:99},ok=(k,v)=>k in num?Number.isInteger(v)&&v>=0&&v<=num[k]:k==='th'?['','light','dark'].includes(v):(k==='d1'||k==='d2')&&typeof v==='string'&&/^(\d{4}-\d\d-\d\d)?$/.test(v);return Object.fromEntries(Object.entries(t).filter(([k,v])=>ok(k,v)))};
function endView(){
  lap();since=0;awake(0);clearInterval(tick);const n=S.qs.length,a=S.qs.filter(q=>S.picks[q]).length,m=S.qs.filter(q=>S.mk[q]).length,l=S.qs.filter(q=>S.mk[q]||!S.picks[q]).length;
  V.innerHTML=`<div class="top"><button class="ib" data-f="omrx" data-a="${S.i}">← 문제로</button><span class="t">답안 내기</span><span class="s">${mm(total())}</span></div><div class="box"><div class="row sp"><span>답한 문항</span><b>${a} / ${n}</b></div><div class="row sp"><span>빈 답</span><b>${n-a}</b></div><div class="row sp"><span>나중에 보려고 표시함</span><b>${m}</b></div>${a<n?'<button class="b k w" data-f="blank" style="margin-top:12px">첫 빈 답으로 가기</button>':''}</div><button class="b p w" data-f="fin">바로 채점하기</button><h2>채점 전에 다시 보기</h2><p>시계를 멈추고 ${l?`빈 답과 표시한 ${l}문항을`:'모든 문항을'} 한 번 더 봅니다. 점수는 지금까지 고른 답으로 매기고 고친 답은 따로 셉니다. 몰라서 틀렸는지 시간이 모자라 틀렸는지 갈립니다.</p><button class="b w" data-f="rv">다시 보고 채점하기</button>`;scrollTo(0,0);
}
function omrView(){
  lap();since=0;awake(0);clearInterval(tick);
  V.innerHTML=`<div class="top"><button class="ib" data-f="omrx" data-a="${S.i}">← 문제로</button><span class="t">답안</span><span class="s">${Object.keys(S.picks).length} / ${S.qs.length}</span></div><p class="s">번호를 누르면 그 문항으로 갑니다. 테두리가 있는 문항은 다시 보려고 표시한 것입니다.${S.exam&&!S.rv&&ST.pc!==0?` 지금 시각이면 ${Math.min(S.qs.length,Math.floor(total()/S.lim*S.qs.length))}문항쯤 풀었을 때입니다.`:''}</p><div class="omr">${S.qs.map((q,i)=>`${S.multi&&(!i||Q[q].s!==Q[S.qs[i-1]].s)?`<h3>${SUB[Q[q].s][0]}</h3>`:''}<button data-f="omrx" data-a="${i}" class="${S.picks[q]?'f':''} ${S.mk[q]?'m':''}">${S.multi?Q[q].n:i+1}<br>${S.picks[q]?CN[S.picks[q]-1]:'·'}</button>`).join('')}</div><button class="b p w" data-f="${S.rv?'fin':'end'}" style="margin-top:20px">${S.rv?'채점하기':S.exam?'답안 내기':'끝내기'}</button>`;
}
function rec(id){if(A.length%50===0)navigator.storage?.persist?.();const q=full(id),p=(S.first||S.picks)[id]||0,r={q:id,p,ok:!q.ans||p===q.ans,s:Math.round((S.sec[id]||0)*10)/10,d:Date.now(),m:S.exam?'e':'d'},c=S.cf?.[id],f=S.fp?.[id];if(c){r.c=c;if(r.ok&&c<3)r.h=1}if(S.exam&&S.mk[id])r.k=1;if(f&&p&&f!==p){r.f=f;if(f===q.ans)r.fk=1}if(S.first){r.p2=S.picks[id]||0;r.ok2=!q.ans||r.p2===q.ans}if(q.ans&&S.x?.[id]?.includes(q.ans))r.x=1;A.push(r);save('gc.a',A);return r}
const rank=a=>!a?0:a.ok?2:1;
const F={
  zoom(_,b){
    const box=b.closest('.evidence')?.querySelector('.clip');if(!box)return;const on=box.classList.toggle('expanded');
    b.setAttribute('aria-expanded',String(on));
    b.textContent=on?'원래 크기로':'크게 보기';
    if(on){
      const mark=box.querySelector('i');
      box.tabIndex=0;
      if(mark)box.scrollLeft=mark.offsetLeft+(mark.offsetWidth-box.clientWidth)/2;
    }else{
      box.removeAttribute('tabindex');
      box.scrollLeft=0;
    }
  },
  table(_,b){
    const d=document.createElement('dialog');
    d.className='pk xt-view';
    d.setAttribute('aria-label','정리표');d.tabIndex=-1;
    d.innerHTML='<div class="row sp"><span class="s">정리표</span><button class="ib">닫기</button></div>';
    const sc=b.closest('.xt-head')?.parentElement?.querySelector('.xt-scroll');if(!sc)return;d.append(sc.cloneNode(true));
    d.onclick=e=>{if(out(d,e)||e.target.closest('button'))d.close()};
    d.onclose=()=>{d.remove();if(b.isConnected)b.focus()};
    document.body.append(d);
    d.showModal();d.focus();
  },
  ex(a){a==='g'||a==='j'?save('gc.ej',exj=a):save('gc.ex',ex7=a);const y=scrollY;draw().then(()=>scrollTo(0,y))},
  sf(a){sf=a;save('gc.sf',a);const y=scrollY;draw().then(()=>scrollTo(0,y))},
  os(a){R.os=a;draw()},ts(a){R.ts=a;const y=scrollY;draw().then(()=>scrollTo(0,y))},nb(a){if(a)go('q/'+a,1)},back(){history.back()},again(){if(updateReady())return location.reload();draw()},
  st(a){const [k,v]=a.split('|');set(k,v&&!isNaN(v)?+v:v);look();const y=scrollY;draw().then(()=>scrollTo(0,y))},
  mkc(a){const [k,v]=a.split('|'),M=R.mm;if(k==='s')M.s=M.s.includes(v)?M.s.filter(x=>x!==v):[...M.s,v];else M[k]='wxz'.includes(k)?v:+v;const y=scrollY;draw().then(()=>scrollTo(0,y))},
  mkgo(){const M=R.mm,l=R.mq;start(M.s.length===1?`${SUB[M.s[0]][0]} 골라 풀기`:'골라 풀기',l,M.e?{exam:1,lim:l.reduce((t,q)=>t+pace(q),0)}:{})},
  wk(i){const q=H[+i].qs.filter(x=>x&&Q[x.q]),o=new Set(q.map(x=>pk(x.q))),L=last(),l=weakIn(q).flatMap(u=>IX.q.filter(z=>z.s===u.s&&z.u===u.u&&!o.has(z.p)).sort((a,b)=>rank(L[a.id])-rank(L[b.id])).slice(0,4).map(z=>z.id));start('약한 유형 이어서',shuf(l).slice(0,10))},
  clk(){if(!S||S.rv)return;if(S.exam&&S.lim-total()-(Date.now()-since)/1000<=300)return say('5분 안으로 남으면 시계를 숨기지 않습니다.');set('hc',ST.hc?0:1);solveView.ck();},
  cf(a){const id=S.qs[S.i];S.cf??={};S.cf[id]===+a?delete S.cf[id]:S.cf[id]=+a;save('gc.s',S);V.querySelectorAll('#cf button').forEach(b=>b.setAttribute('aria-pressed',S.cf[id]===+b.dataset.a))},
  del(a){const id=S.qs[S.i],v=+a;if(S.done[id])return;const l=(S.x??={})[id]??=[],on=!l.includes(v);on?l.push(v):l.splice(l.indexOf(v),1);if(on&&S.picks[id]===v)F.pick(v);save('gc.s',S);const b=V.querySelector(`[data-f=pick][data-a="${v}"]`);b.classList.toggle('x',on);b.setAttribute('aria-label',v+'번'+(on?' 지움':''));set('tp',2)},
  async drop(){if(busy()&&await ask('이 묶음을 그만둘까요?',doing(),'계속 풀기','그만두기')!==2)return;keep();S=null;save('gc.s',S);pos[here()]=0;draw()},
  blank(){F.omrx(S.qs.findIndex(q=>!S.picks[q]))},
  rv(){S.rl=S.qs.map((q,i)=>S.mk[q]||!S.picks[q]?i:-1).filter(i=>i>=0);if(!S.rl.length)S.rl=S.qs.map((_,i)=>i);S.first={...S.picks};S.rv=1;S.i=S.rl[0];save('gc.s',S);solveView();scrollTo(0,0)},
  exam(k){const p=IX.papers.find(x=>x.k===k);start(`${yl(p.y)} ${SUB[p.s][0]}`,IX.q.filter(q=>q.p===k).map(q=>q.id),{exam:1,s:p.s,lim:pm(p)*60})},
  each(k){const L=last(),l=IX.q.filter(q=>q.p===k),n=l.filter(q=>!L[q.id]),p=IX.papers.find(x=>x.k===k);start(`${yl(p.y)} ${SUB[p.s][0]} 한 문항씩`,(n.length?n:l).map(q=>q.id))},
  all(a){const [y,g]=a.split('|'),ss=g==='1'?['eon','sang','ja']:['hun','hbl','hhk','eco'];start(`${yl(y)} ${g}차 전 과목`,ss.flatMap(s=>IX.q.filter(q=>q.y===y&&q.s===s).map(q=>q.id)),{exam:1,multi:1,lim:IX.papers.filter(p=>p.y===y&&ss.includes(p.s)).reduce((t,p)=>t+pm(p)*60,0)})},
  async pmark(k){const p=IX.papers.find(x=>x.k===k),a=R.pp?.k===k?R.pp.a:{};if(!Object.keys(a).length)return say('고른 번호가 없습니다. 답을 하나 이상 골라 주세요.');if(busy()){const v=await ask('풀던 묶음이 있습니다',doing(),'이어서 풀기','그만두고 종이 답 채점');if(v!==2)return v?go('s'):0;}
    const nb=pn(k)-Object.keys(a).length;if(nb&&await ask(`답하지 않은 문항이 ${nb}개 있습니다`,'비워 둔 문항은 틀린 것으로 칩니다.','마저 고르기','이대로 채점하기')!==2)return;
    const o=S,l=rows();if(!await ready(IX.q.filter(q=>q.p===k).map(q=>q.id)))return;S={title:`${yl(p.y)} ${SUB[p.s][0]} 종이`,qs:IX.q.filter(q=>q.p===k).map(q=>q.id),i:0,picks:{...a},sec:{},mk:{},done:{},exam:1,s:p.s};await F.fin();if(S){S=o;save('gc.s',S)}else{R.pp=null;S=o;keep(l);S=null}},
  grp(a){const [i,me]=a.split('|'),g=LK[+i],L=last(),l=g.i.map(z=>z[0]).filter(x=>x!==me).sort((x,y)=>rank(L[x])-rank(L[y]));
    if(me&&inS()){const n=l.filter(x=>!S.qs.slice(S.i+1).includes(x)&&!S.qs.includes(x));if(!n.length)return say('이 쟁점 문항이 이미 이 묶음에 들어 있습니다.');const i=S.i;ready(n).then(k=>{if(!k||S.i!==i||!$('.dock'))return;S.qs.splice(i+1,0,...n);save('gc.s',S);const y=scrollY;solveView();scrollTo(0,y);say(`${n.length}문항을 바로 뒤에 넣었습니다.`)});return}
    start(g.n,l)},
  is(a){sf=a;save('gc.sf',a);go('iss/'+a)},
  hz(a,b){const x=hist(a).at(-1);x.h?delete x.h:x.h=1;save('gc.a',A);b.setAttribute('aria-pressed',!!x.h);say(x.h?'다시 볼 문항에 넣었습니다.':'다시 볼 문항에서 뺐습니다.')},
  opt(a,b){O[a]?delete O[a]:O[a]=1;save('gc.o',O);b.setAttribute('aria-pressed',!!O[a]);b.textContent=O[a]?'모아 둔 선지':'이 선지 모아 두기'},
  odd(a,b){Y[a]?delete Y[a]:Y[a]=1;save('gc.y',Y);b.setAttribute('aria-pressed',!!Y[a]);b.textContent=Y[a]?'풀이가 이상하다고 표시함':'풀이가 이상하면 표시하기';if(Y[a])say('기록 화면에 모아 두었습니다.')},
  ycopy(){navigator.clipboard.writeText('7급 기출 앱에서 풀이가 이상한 문항: '+Object.keys(Y).map(k=>`${head(k)}(${k})${N[k]?' 메모: '+N[k]:''}`).join(' / ')).then(()=>say('복사했습니다.'),()=>say('복사하지 못했습니다. 브라우저의 붙여넣기 권한을 확인해 주세요.'))},
  tagrun(t){start(t,[...new Set(A.filter(a=>a.g===t&&Q[a.q]).map(a=>a.q))].slice(-20))},
  unitall(a){F.unit(a,null,999)},
  unit(a,_,mx=10){const i=a.indexOf('/'),s=a.slice(0,i),u=a.slice(i+1),L=last(),l=IX.q.filter(q=>q.s===s&&q.u===u&&kd(q.y)===kx(s));l.sort((x,y)=>rank(L[x.id])-rank(L[y.id]));start(u,l.slice(0,mx).map(q=>q.id))},
  mix(a){if(a==='sure')return start('확실했는데 틀린 문항',Object.values(last()).filter(x=>sure(x)&&Q[x.q]).slice(-20).map(x=>x.q));if(a==='weak'){const L=last(),w=weak().filter(x=>x.s===sf).slice(0,3);if(!w.length)return say('같은 유형을 두 문항 넘게 풀고 틀린 것이 있어야 고를 수 있습니다.');return start(`${SUB[sf][0]} 약한 유형 섞기`,shuf(w.flatMap(u=>IX.q.filter(q=>q.s===u.s&&q.u===u.u).sort((x,y)=>rank(L[x.id])-rank(L[y.id])).slice(0,4).map(q=>q.id))).slice(0,10))}if(a==='twice')return start('두 번 이상 틀린 문항',twice().slice(0,20).map(x=>x[0]));if(a==='due')return start('오늘 다시 볼 문항',dueSet().slice(0,20));if(a==='wexam'){const l=shuf(wrongSet()).slice(0,20);return start('다시 볼 문항 시험지',l,{exam:1,multi:0,lim:l.reduce((t,q)=>t+SUB[Q[q].s][2]*60/25,0)})}if(a==='wrong')return start('틀린 문항 다시 풀기',shuf(wrongSet()).slice(0,20));const L=last();start(`${SUB[sf][0]} 안 푼 문항`,IX.q.filter(q=>q.s===sf&&!L[q.id]).slice(0,10).map(q=>q.id))},
  one(a){start(head(a),[a])},
  bm(a){B[a]?delete B[a]:B[a]=1;save('gc.b',B);draw()},
  pick(a){const id=S.qs[S.i],v=+a;if(S.cf)delete S.cf[id];if(S.picks[id]===v)delete S.picks[id];else{if(S.x?.[id]?.includes(v))F.del(v);S.picks[id]=v;if(!S.rv)(S.fp??={})[id]??=v}save('gc.s',S);const cf=$('#cf');if(cf){cf.hidden=!S.picks[id];cf.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false))}V.querySelectorAll('.picks button').forEach(b=>b.setAttribute('aria-pressed',S.picks[id]===+b.dataset.a));if($('#un')?.textContent)$('#un').textContent=` · 빈 답 ${S.qs.length-Object.keys(S.picks).length}개`;const m=$('[data-f=mark]');if(m)m.disabled=!S.picks[id]},
  mark(){if($('#say').textContent===PICK_HINT)$('#say').classList.remove('on');lap();const id=S.qs[S.i];rec(id);S.done[id]=1;save('gc.s',S);solveView();if(innerWidth<900)scrollTo({top:$('.side').getBoundingClientRect().top+scrollY-64,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
  mv(a){const i=step(+a);if(i<0)return;lap();S.i=i;save('gc.s',S);solveView();scrollTo(0,0)},
  omr(){omrView();scrollTo(0,0)},
  omrx(a){S.i=+a;save('gc.s',S);solveView();scrollTo(0,0)},
  mk(_,b){const id=S.qs[S.i];S.mk[id]?delete S.mk[id]:S.mk[id]=1;if(!S.exam){S.mk[id]?B[id]=1:delete B[id];save('gc.b',B)}save('gc.s',S);b.setAttribute('aria-pressed',!!S.mk[id])},
  big(_,b){R.big=(R.big+1)%3;save('gc.big',R.big);size();b.textContent=BIG[R.big][1];inkDraw()},
  peek(){const id=S?.qs[S.i];if(!id)return;const d=document.createElement('dialog');d.className='pk';d.tabIndex=-1;d.setAttribute('aria-label',head(id)+' 문제');d.innerHTML=`<div class="row sp"><span class="s">${head(id)}</span><button class="ib">닫기</button></div><div class="paper" data-id="${id}"><div class="in"><img src="q/${id}.webp" alt="${head(id)} 문제"></div></div>`;d.onclick=e=>{if(out(d,e)||e.target.closest('button'))d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal();d.focus()},
  quit(){lap();since=0;go('home');say('풀던 자리를 저장했습니다.')},
  async end(){
    if(S.exam&&!S.rv)return endView();return F.fin();
  },
  async fin(){
    lap();since=0;try{await need(S.qs)}catch{return say('문제를 불러오지 못했습니다. 인터넷에 연결한 뒤 다시 눌러 주세요. 답안은 그대로 있습니다.')}
    if(!S)return;const qs=S.exam?S.qs:S.qs.filter(q=>S.done[q]);
    if(!qs.length){S=null;save('gc.s',S);return go('home')}
    const r=S.exam?qs.map(rec):qs.map(q=>hist(q).at(-1));
    put(r);S=null;save('gc.s',S);go('res/'+(H.length-1));
  },
  tag(a,b){const [id,t]=a.split('|'),x=hist(id).at(-1);x.g=x.g===t?undefined:t;save('gc.a',A);b.parentNode.querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',c.textContent===x.g))},
  async exp(){
    const d=await db,ink={};if(d)await new Promise(r=>{const c=d.transaction('ink').objectStore('ink').openCursor();c.onsuccess=()=>{const x=c.result;if(!x)return r();if(x.key!=='_bak'&&x.value.length)ink[x.key]=x.value;x.continue()};c.onerror=()=>r()});
    const f=new File([JSON.stringify({...all(),i:ink})],`7급 기출 기록 ${new Date().toLocaleDateString('sv')}.json`,{type:'application/json'}),ok=()=>{save('gc.bk',{d:Date.now(),n:A.length});if(location.hash===''||location.hash==='#home')draw()};
    const tp=matchMedia('(pointer:coarse)').matches;if(tp&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return ok()}catch(e){if(e.name==='AbortError')return}}
    const u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=f.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),5000);tp?say('파일이 내려받아졌는지 확인해 주세요.'):ok()},
  imp(){const f=$('#fi');f.onchange=async()=>{try{
    const j=JSON.parse(await f.files[0].text()),k=new Set(A.map(a=>a.q+a.d));if(!Array.isArray(j.a))throw 0;
    const n=j.a.filter(a=>Q[a.q]&&!k.has(a.q+a.d));A=[...A,...n].sort((x,y)=>x.d-y.d);Object.assign(B,j.b||{});N={...j.n,...N};WR={...j.r,...WR};save('gc.r',WR);O={...j.o,...O};Y={...j.y,...Y};if(j.t&&typeof j.t==='object'){ST={...cleanST(j.t),...ST};save('gc.t',ST);look()}save('gc.n',N);save('gc.o',O);save('gc.y',Y);
    const xs=new Set(X.map(x=>x.k));X=[...X,...(j.x||[]).filter(x=>!xs.has(x.k))];if(j.i){const d=await db;if(d)for(const [k,v] of Object.entries(j.i))if(Q[k]&&Array.isArray(v)&&!(await inkGet(k)).length)d.transaction('ink','readwrite').objectStore('ink').put(v,k);iid=null}const hs=new Set(H.map(h=>h.d));H=[...H,...(j.h||[]).filter(h=>Array.isArray(h?.qs)&&!hs.has(h.d))].sort((x,y)=>x.d-y.d);
    save('gc.a',A);save('gc.b',B);save('gc.x',X);save('gc.h',H);await draw();say(`푼 기록 ${n.length}개를 더했습니다.`)}catch{say('이 앱에서 쓰는 기록 파일이 아닙니다. 파일을 다시 골라 주세요.')}};f.click()},
  pen(_,b){const p=$('.paper'),on=!p.classList.contains('ink');p.classList.toggle('ink',on);b.setAttribute('aria-pressed',on);$('#pt').innerHTML=on?`<div class="row wrap" style="margin-bottom:8px">${[['p','펜'],['h','형광펜'],['e','지우개'],['u','되돌리기'],['c','모두 지우기']].map(([k,t])=>`<button class="c" data-f="tool" data-a="${k}" aria-pressed="${k===(R.tool||'p')}">${t}</button>`).join('')}</div>`:''},
  tool(a){if(a==='u'||a==='c'){a==='u'?inks.pop():inks=[];inkSave();inkDraw()}else{R.tool=a;V.querySelectorAll('[data-f=tool]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.a===a))}}
};
/* 필기: 문항마다 기기에 저장 */
let inks=[],ic,iid;
const db=new Promise(r=>{setTimeout(()=>r(null),2500);try{const o=indexedDB.open('gc',1);o.onupgradeneeded=()=>o.result.createObjectStore('ink');o.onsuccess=()=>r(o.result);o.onerror=()=>r(null)}catch{r(null)}});
const inkGet=async id=>{const d=await db;return d?new Promise(r=>{const q=d.transaction('ink').objectStore('ink').get(id);q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])}):[]};
async function inkSave(){const id=iid,v=inks,d=await db;if(d)d.transaction('ink','readwrite').objectStore('ink').put(v,id)}
function inkDraw(){
  if(!ic?.isConnected)return;const w=ic.clientWidth,h=ic.clientHeight,k=Math.min(devicePixelRatio||1,2);ic.width=w*k;ic.height=h*k;
  const g=ic.getContext('2d'),cs=getComputedStyle(ic);g.scale(k,k);g.lineCap=g.lineJoin='round';
  for(const s of inks){g.globalAlpha=s.t==='h'?.28:1;g.strokeStyle=cs.getPropertyValue(s.t==='h'?'--gold':'--blue').trim();g.lineWidth=(s.t==='h'?.03:.004)*w;g.beginPath();s.p.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*w,p[1]*h));g.stroke()}
}
async function ink(){
  const p=$('.paper');if(!p)return;const c=ic=p.querySelector('canvas'),id=p.dataset.id;
  if(iid!==id){iid=id;inks=[];const g=await inkGet(id);if(iid!==id)return;inks=g}
  inkDraw();let cur=null;const at=e=>{const r=c.getBoundingClientRect();return[+((e.clientX-r.left)/r.width).toFixed(4),+((e.clientY-r.top)/r.height).toFixed(4)]};
  let er=0;const wipe=e=>{const [x,y]=at(e),r=c.getBoundingClientRect(),n=inks.length;inks=inks.filter(s=>!s.p.some(q=>Math.hypot((q[0]-x)*r.width,(q[1]-y)*r.height)<(s.t==='h'?16:12)));if(inks.length!==n)inkDraw()};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(R.tool==='e'||e.buttons&32){er=1;return wipe(e)}cur={t:R.tool||'p',p:[at(e)]};inks.push(cur)};
  c.onpointermove=e=>{if(er)return wipe(e);if(cur){cur.p.push(at(e));inkDraw()}};
  c.onpointerup=c.onpointercancel=()=>{if(cur||er){cur=null;er=0;inkSave()}};
}
addEventListener('resize',inkDraw);
/* 표가 화면에 다 들어오면 밀라는 안내를 숨김 */
function hint(){V.querySelectorAll('.xt-hint').forEach(p=>{const s=p.nextElementSibling;p.hidden=s.scrollWidth<=s.clientWidth+1})}
addEventListener('resize',hint);document.fonts?.addEventListener?.('loadingdone',hint);
/* 자판이 올라와 적는 칸을 가리면 보이는 자리 가운데로 옮김 */
window.visualViewport?.addEventListener('resize',()=>{const e=document.activeElement,v=visualViewport;if(e?.tagName!=='TEXTAREA'||v.height>innerHeight-120)return;const r=e.getBoundingClientRect(),b=v.offsetTop+v.height;if(r.bottom>b-64||r.top<v.offsetTop)scrollBy(0,r.top+r.height/2-v.offsetTop-v.height/2+20)});
document.addEventListener('input',e=>{
  const {n,r}=e.target.dataset||{};
  const id=r||n;
  if(!id)return;
  const notes=r?WR:N,value=e.target.value;
  if(value.trim())notes[id]=value;else delete notes[id];
  save(r?'gc.r':'gc.n',notes);if(r){const c=e.target.closest('.wr-field')?.querySelector('.wr-cnt');if(c)c.textContent=`${value.length} / 120`}
});
document.addEventListener('keydown',e=>{
  if(location.hash!=='#s'||!S||!$('.dock')||$('dialog[open]')||e.metaKey||e.ctrlKey||e.target.closest('textarea,input,.xt-scroll'))return;const id=S.qs[S.i],dg=/^Digit([1-5])$/.exec(e.code)?.[1];
  if(e.repeat&&!e.key.startsWith('Arrow'))return;
  if(e.shiftKey&&dg){if(!S.done[id]&&+dg<=SUB[Q[id].s][1])F.del(dg)}
  else if(/^[1-5]$/.test(e.key)&&!S.done[id]&&+e.key<=SUB[Q[id].s][1])F.pick(e.key);
  else if(e.key==='ArrowRight')F.mv(1);else if(e.key==='ArrowLeft')F.mv(-1);
  else if(/^Key[QWE]$/.test(e.code)&&$('#cf')&&!$('#cf').hidden)F.cf({KeyQ:3,KeyW:2,KeyE:1}[e.code]);
  else if(e.key==='Enter'&&!e.target.closest('button')){const m=$('[data-f=mark]');if(m&&!m.disabled)F.mark()}
});
/* 답 번호를 길게 누르면 선지 지우기 */
let lp=0,skip=0,lb;const pb=e=>e.target.closest?.('[data-f=pick]'),off=()=>{clearTimeout(lp);lp=0};
V.addEventListener('pointerdown',e=>{const b=pb(e);skip=0;off();lb=b;if(b&&!e.button)lp=setTimeout(()=>{lp=0;if(!b.isConnected)return;skip=b;F.del(b.dataset.a)},420)});
['pointerup','pointercancel','pointerleave'].forEach(n=>V.addEventListener(n,off));
V.addEventListener('pointermove',e=>{if(lp&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-f=pick]')!==lb)off()});
V.addEventListener('contextmenu',e=>{const b=pb(e);if(!b)return;e.preventDefault();if((e.pointerType==='mouse'||!e.pointerType&&e.button===2)&&!skip){off();F.del(b.dataset.a)}});
V.addEventListener('click',e=>{if(skip&&e.detail&&pb(e)===skip)e.stopPropagation();skip=0},true);
/* 시험지를 옆으로 밀어 넘기기 */
let sw=null;
V.addEventListener('touchstart',e=>{const p=e.target.closest('.paper[data-id]'),t=e.touches[0];sw=here()==='s'&&p&&!p.classList.contains('ink')&&p.scrollWidth<=p.clientWidth&&e.touches.length===1&&(visualViewport?.scale||1)<1.05&&t.clientX>24&&t.clientX<innerWidth-24?[t.clientX,t.clientY,Date.now()]:null},{passive:true});
V.addEventListener('touchend',e=>{if(!sw||e.touches.length)return;const t=e.changedTouches[0],x=t.clientX-sw[0],y=t.clientY-sw[1],n=Date.now()-sw[2];sw=null;if(Math.abs(x)>80&&Math.abs(y)<40&&n<600)F.mv(x<0?1:-1)},{passive:true});
V.addEventListener('touchmove',e=>{if(sw&&Math.abs(e.touches[0].clientY-sw[1])>=40)sw=null},{passive:true});
V.addEventListener('touchcancel',()=>sw=null);
Promise.all([fetch('data/index.json').then(r=>r.json()),fetch('data/link.json').then(r=>r.ok?r.json():[]).catch(()=>[])]).then(([j,k])=>{IX=j;for(const q of j.q)Q[q.id]=q;LK=k;LK.forEach((g,i)=>g.i.forEach(z=>(LQ[z[0]]??=[]).push(i)));if(S&&!S.qs.every(q=>Q[q]))S=null;return restore().catch(()=>{}).then(draw)}).catch(e=>{console.error(e);V.innerHTML='<h1>문제를 불러오지 못했습니다</h1><p>인터넷에 연결한 뒤 앱을 다시 열어 주세요.</p>'});
document.addEventListener('touchstart',()=>{},{passive:true});
/* 새 판이 오면 오늘 화면에서 갈아 끼움 */
if('serviceWorker'in navigator&&location.protocol!=='file:'){const w=navigator.serviceWorker,get=()=>w.controller;let had=get();w.register('sw.js').then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!S&&!draft()&&here().split('/')[0]!=='ox')g.update().catch(()=>{})})).catch(()=>{});w.addEventListener('controllerchange',()=>{const o=had;had=get();if(!o){
  // 처음 연 문제 그림도 인터넷 없이 다시 볼 수 있도록 한 번 저장한다.
  const seen=new Set([...V.querySelectorAll('.paper[data-id] img')].map(i=>i.src));
  for(const src of seen)fetch(src).catch(()=>{});
  return;
}nv=1;if(IX&&updatePage(here().split('/')[0]))location.reload()})}
