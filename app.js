'use strict';
const SUB={eon:['언어논리',5,60],ja:['자료해석',5,60],sang:['상황판단',5,60],hun:['헌법',4,25],hbl:['행정법',4,25],hhk:['행정학',4,25],eco:['경제학',4,25]};
const CN='①②③④⑤',$=s=>document.querySelector(s),V=$('#v');
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s)%60).padStart(2,'0')}`;
const yl=y=>y.endsWith('x')?y.slice(0,4)+' 추가채용':y;
const TAGS=['지문을 잘못 읽음','발문 방향이 뒤집힘','확신한 뒤에도 계속 읽음','남은 선지를 안 읽음','지문 밖 추측','조건문 방향 혼동','표나 도표를 안 채움','읽는 데 시간 초과','조건 정리에 시간 초과','계산 실수','몰랐던 내용','비슷한 개념과 헷갈림'];
let IX,Q={},P={},S=load('gc.s',null),A=load('gc.a',[]),B=load('gc.b',{}),X=load('gc.x',[]),H=load('gc.h',[]),N=load('gc.n',{}),O=load('gc.o',{}),Y=load('gc.y',{}),LK=[],LQ={},tick=0;
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){if(/^gc\.[abxhnoy]$/.test(k)){clearTimeout(save.t);save.t=setTimeout(bak,1500)}try{localStorage.setItem(k,JSON.stringify(v))}catch{say('저장 공간이 찼습니다. 기록 화면에서 내보낸 뒤 비워 주세요.')}}
const all=()=>({v:1,a:A,b:B,x:X,h:H,n:N,o:O,y:Y});
async function bak(){const d=await db;if(d&&(A.length||X.length||Object.keys(N).length))d.transaction('ink','readwrite').objectStore('ink').put(all(),'_bak')}
async function restore(){if(A.length||H.length||X.length)return;const j=await inkGet('_bak');if(!j.a)return;A=j.a;B=j.b;X=j.x;H=j.h;N=j.n;O=j.o;Y=j.y;for(const [k,v] of Object.entries({a:A,b:B,x:X,h:H,n:N,o:O,y:Y}))save('gc.'+k,v);if(A.length)say('지워진 기록을 기기 안 사본에서 되살렸습니다.')}
const stale=()=>{const k=load('gc.bk',{d:0,n:0});return A.length-k.n>=30&&Date.now()-k.d>7*DAY};
function say(t){const e=$('#say');e.textContent=t;e.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>e.classList.remove('on'),2600)}
async function paper(k){if(!P[k]){const r=await fetch(`data/${k}.json?v=${IX.v}`);if(!r.ok)throw Error(k);P[k]=await r.json()}return P[k]}
const pk=id=>id.slice(0,id.lastIndexOf('-')),full=id=>P[pk(id)]?.find(q=>q.id===id);
const need=ids=>Promise.all([...new Set(ids.map(pk))].map(paper));
const last=()=>{const m={};for(const a of A)m[a.q]=a;return m};
const hist=id=>A.filter(a=>a.q===id);
const left=()=>{const m={};for(const a of A){if(!a.ok)m[a.q]=2;else if(a.h)m[a.q]=1;else if(m[a.q])m[a.q]--}for(const k in B)if(!m[k])m[k]=1;return m};
const wrongSet=()=>{const m=left();return Object.keys(m).filter(k=>m[k]>0&&Q[k])};
const twice=()=>{const m={};A.forEach(a=>{if(!a.ok&&Q[a.q])m[a.q]=(m[a.q]||0)+1});return Object.entries(m).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1])};
const DAY=864e5,day=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const dueSet=()=>{const m=left(),L=last(),t=day(Date.now());return wrongSet().filter(k=>!L[k]||day(L[k].d)+(m[k]>1?1:7)*DAY<=t).sort((a,b)=>(L[a]?.d||0)-(L[b]?.d||0))};
const hm=s=>{const m=Math.round(s/60);return m<60?`${m}분`:`${m/60|0}시간${m%60?` ${m%60}분`:''}`};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const nav=[['home','⌂','오늘'],['solve','✎','풀기'],['map','▤','지도'],['log','◔','기록']];
const pos={};let fwd=0;history.scrollRestoration='manual';
const here=()=>decodeURIComponent(location.hash.slice(1)||'home');
function go(h,rp){if(here()===h&&location.hash)return draw();pos[here()]=scrollY;fwd=1;rp?location.replace('#'+encodeURI(h)):location.hash=h}
addEventListener('hashchange',()=>{$('dialog.pk')?.close();draw()});
async function draw(){if(!IX)return;
  clearInterval(tick);const y=fwd?0:pos[here()]||0;fwd=0;
  const [r,...a]=decodeURIComponent(location.hash.slice(1)||'home').split('/');
  if(r!=='s'&&since){lap();since=0}
  document.body.classList.toggle('solve',r==='s'||r==='ox');
  $('#nav').innerHTML=nav.map(n=>`<button ${n[0]===r?'aria-current="page"':''} data-go="${n[0]}"><i aria-hidden="true">${n[1]}</i>${n[2]}</button>`).join('');
  try{await (R[r]||R.home)(...a)}catch(e){console.error(e);V.innerHTML=`<h1>문제를 불러오지 못했습니다</h1><p>인터넷에 연결한 뒤 다시 눌러 주세요. 한 번 연 회차는 연결이 없어도 풀 수 있습니다.</p><button class="b p" data-go="home">처음으로</button>`}
  scrollTo(0,y);
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){if(g.dataset.go.startsWith('q/'))R.ls=[...new Set([...V.querySelectorAll('.li[data-go^="q/"]')].map(x=>x.dataset.go.slice(2)))];return go(g.dataset.go)}const f=e.target.closest('[data-f]');if(f&&F[f.dataset.f])F[f.dataset.f](f.dataset.a,f)});
const li=(g,b,s,e='')=>`<button class="li" ${g}><span><b>${b}</b>${s?`<br><span class="s">${s}</span>`:''}</span><span class="e">${e}</span></button>`;
let sf=load('gc.sf','eon');
const chips=(f,l,v)=>`<div class="row wrap" style="margin:12px 0">${l.map(([k,t])=>`<button class="c" data-f="${f}" data-a="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
const subs=()=>Object.entries(SUB).map(([k,v])=>[k,v[0]]);
const papersOf=s=>IX.papers.filter(p=>p.s===s);
const pl=(p,L)=>{const d=IX.q.filter(q=>q.p===p.k&&L[q.id]).length;return li(`data-go="p/${p.k}"`,`${yl(p.y)} ${SUB[p.s][0]}`,`${p.d} · ${p.b}책형 · ${SUB[p.s][2]}분`,d?`${d} / 25 풂`:'')};
const head=id=>{const q=Q[id];return `${yl(q.y)} ${SUB[q.s][0]} ${q.n}번`};
const ql=(q,L)=>li(`data-go="q/${q.id}"`,E(q.t),`${head(q.id)} · ${E(q.b)}`,L[q.id]?(L[q.id].ok?'맞힘':'틀림'):'');
const units=s=>IX.units[s].map(u=>({u,l:IX.q.filter(q=>q.s===s&&q.u===u)})).filter(u=>u.l.length);
function weak(){const m={};for(const a of Object.values(last())){const q=Q[a.q];if(!q)continue;const k=q.s+'/'+q.u;m[k]??={s:q.s,u:q.u,n:0,k:0};m[k].n++;m[k].k+=a.ok?1:0}return Object.values(m).filter(x=>x.n>=2&&x.k<x.n).sort((a,b)=>a.k/a.n-b.k/b.n||b.n-a.n)}
const img=id=>{const q=Q[id];return `<div class="paper" data-id="${id}"><div class="in"><img src="q/${id}.webp" width="${q.w}" height="${q.h}" alt="${head(id)} 문제"><canvas></canvas></div></div>`};
const lk=(u,t)=>`<a target="_blank" rel="noopener" href="https://www.law.go.kr/${u}">${t}</a>`;
const law=b=>E(b)
  .replace(/(?:「([^」]+)」|([가-힣·]+(?:법|법률|시행령|시행규칙)))\s*(제\d+조(?:의\d+)?)/g,(m,a,d,c)=>lk(`법령/${encodeURIComponent((a||d).replace(/\s/g,''))}/${encodeURIComponent(c)}`,m))
  .replace(/(^|[\s,(·])(\d{2,4}헌[가-힣]\d+)/g,(m,p,n)=>p+lk(`헌재결정례/(${encodeURIComponent(n)})`,n))
  .replace(/(^|[\s,(·])(\d{2,4}(?:두|누|다|도|추|무|마|그|므|카|재다|재두)\d{2,})/g,(m,p,n)=>p+lk(`판례/(${encodeURIComponent(n)})`,n));
function expl(q){
  const h=hist(q.id),a=h.at(-1),bogi=!/^[①-⑤]/.test(q.opts[0]?.o||'①'),m=Q[q.id],bs=[...new Set(q.opts.map(o=>o.b||''))],one=q.opts.length>1&&bs.length===1&&bs[0],pk=a?.p?CN[a.p-1]:'',ac=q.ans?CN[q.ans-1]:'';
  return `<div class="ans"><p>${a?`<b class="${a.ok?'good':'bad'}">${a.ok?'맞혔습니다.':'틀렸습니다.'}</b> `:''}${a&&!a.ok?(pk?`고른 답은 <b>${pk}</b>이고 `:'답을 고르지 않았고 '):''}공식 정답은 <b>${ac||'없음(모두 정답 처리)'}</b>입니다.${a?.s?` 걸린 시간은 ${mm(a.s)}입니다.`:''}</p>
  ${h.length>1?`<p class="s">지금까지 ${h.length}번 풀었습니다. ${h.map(x=>`${new Date(x.d).getMonth()+1}/${new Date(x.d).getDate()} ${x.p?CN[x.p-1]:'답 안 함'} ${x.ok?'맞힘':'틀림'}`).join(' · ')}</p>`:''}
  <h3>풀이</h3><p>${E(q.why)}</p>${q.key?`<p class="note">${E(q.key)}</p>`:''}${q.chg?`<p class="note"><b>지금 법과 다른 점</b><br>${E(q.chg)}</p>`:''}
  <h3>${bogi?'보기':'선지'}마다 따져 보기</h3><ul class="os">${q.opts.map(o=>`<li${o.o===pk&&!a.ok?' class="my"':''}><b>${E(o.o)}</b> ${q.vals?'':`<span class="${o.c?'good':'bad'}">${o.c?'맞는':'틀린'} ${bogi?'보기':'선지'}</span> `}${o.o===pk?'<span class="tag">고른 답</span> ':''}${o.o===ac?'<span class="tag">정답</span> ':''}${o.t?`<span class="ot">${E(o.t)}</span>`:''}${E(o.w)}${o.r?` <span class="tag">${E(o.r)}</span>`:''}${o.b&&!one?`<br><span class="s">${law(o.b)}</span>`:''}${o.t?`<br><button class="ib kp" data-f="opt" data-a="${q.id}/${o.o}" aria-pressed="${!!O[q.id+'/'+o.o]}">${O[q.id+'/'+o.o]?'모아 둔 선지':'이 선지 모아 두기'}</button>`:''}</li>`).join('')}</ul>${one?`<p class="s">근거: ${law(one)}</p>`:''}
  <h3>푸는 순서</h3><ol>${q.steps.map(s=>`<li>${E(s)}</li>`).join('')}</ol>
  ${q.ev?.length?`<h3>지문 근거</h3>${q.ev.map(x=>`<p>“${E(x)}”</p>`).join('')}`:''}${q.sink?`<p class="s">시간이 새는 곳: ${E(q.sink)}</p>`:''}
  ${a?.ok?`<button class="c" data-f="hz" data-a="${q.id}" aria-pressed="${!!a.h}">맞혔지만 헷갈렸음</button>`:''}${a&&!a.ok?`<h3>왜 틀렸나요</h3><div class="row wrap" style="margin-bottom:12px">${TAGS.map(t=>`<button class="c" data-f="tag" data-a="${q.id}|${t}" aria-pressed="${a.g===t}">${t}</button>`).join('')}</div>`:''}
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
    V.innerHTML=`<h1>${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일</h1><p class="s">국가직 7급 1차와 2차 기출 ${IX.papers.length}회분 ${IX.q.length.toLocaleString()}문항</p>
    ${S?`<div class="note"><p><b>${E(S.title)}</b>을 풀던 중입니다. ${S.qs.length}문항 가운데 ${Object.keys(S.picks).length}문항에 답했습니다.</p><button class="b p w" data-go="s">이어서 풀기</button></div>`:''}
    ${stale()?`<div class="note"><p>기록이 이 기기에만 있습니다. 파일로 한 번 저장해 두면 기기를 바꾸거나 브라우저를 비워도 되살릴 수 있습니다.</p><button class="b p w" data-f="exp">기록 저장하기</button></div>`:''}
    <h2>과목</h2>${chips('sf',subs(),sf)}
    <div class="cols"><div><div class="box">${li('data-f="mix" data-a="new"','안 푼 문항 10개',`${SUB[sf][0]}에서 최근 회차부터 뽑습니다`)}
    ${li('data-go="again"','다시 볼 문항',w.length?(du.length?'오늘 볼 때가 된 문항이 있습니다':'오늘 볼 문항은 없습니다'):'틀리거나 헷갈린 문항이 여기에 모입니다',w.length?`오늘 ${du.length}<br>모두 ${w.length}`:'')}
    ${wk?li(`data-f="unit" data-a="${wk.s}/${E(wk.u)}"`,`${E(wk.u)} 더 풀기`,`${SUB[wk.s][0]} · ${wk.n}문항 가운데 ${wk.n-wk.k}문항을 틀렸습니다`):''}
    ${li('data-go="oxset"','선지 하나씩 판정하기','2차 과목 선지가 맞는지 틀린지 고릅니다')}</div>
    <div class="box">${li('data-go="day"','전 과목 한 번에 풀기','한 해 시험을 1차 세 과목이나 2차 네 과목으로 이어서 풉니다')}</div></div><div><h2>${SUB[sf][0]} 최근 회차</h2><div class="box">${papersOf(sf).slice(0,3).map(p=>pl(p,L)).join('')}</div></div></div>`;
  },
  solve(){
    const L=last();
    V.innerHTML=`<h1>풀기</h1><p class="s">회차를 고른 뒤 시험처럼 풀지 한 문항씩 풀지 정합니다.</p>${chips('sf',subs(),sf)}<div class="cols"><div><h2>회차</h2><div class="box">${papersOf(sf).map(p=>pl(p,L)).join('')}</div></div>
    <div><h2>유형별로 풀기</h2><p class="s">한 문항씩 바로 채점합니다.</p><div class="box">${units(sf).map(u=>li(`data-f="unit" data-a="${sf}/${E(u.u)}"`,E(u.u),'',`${u.l.filter(q=>L[q.id]).length} / ${u.l.length}`)).join('')}</div></div></div>`;
  },
  p(k){
    const p=IX.papers.find(x=>x.k===k);if(!p)return go('solve');const L=last(),l=IX.q.filter(q=>q.p===k),dn=l.filter(q=>L[q.id]).length,h=H.map((x,i)=>[x,i]).filter(([x])=>x.exam&&x.qs.length===25&&x.qs.every(z=>pk(z.q)===k)).reverse();
    V.innerHTML=`<button class="ib" data-go="solve">← 풀기</button><h1>${yl(p.y)} ${SUB[p.s][0]}</h1><p class="s">${p.d} · ${p.b}책형 · 25문항${dn?` · ${dn}문항 풂`:''}</p>
    <div class="box">${li(`data-f="exam" data-a="${k}"`,'시험처럼 풀기',`${SUB[p.s][2]}분을 재고 답안을 낸 뒤에 채점합니다`)}${li(`data-f="each" data-a="${k}"`,'한 문항씩 풀기','채점을 누르면 바로 풀이가 나옵니다')}${li(`data-go="omr/${k}"`,'종이에 푼 답 채점하기','고른 번호만 옮겨 적으면 됩니다')}</div>
    ${h.length?`<h2>푼 기록</h2><div class="box">${h.map(([x,i])=>li(`data-go="res/${i}"`,`${x.qs.filter(z=>z.ok).length} / 25`,new Date(x.d).toLocaleDateString('ko-KR'),x.sec?mm(x.sec):'시간 안 잼')).join('')}</div>`:''}`;
  },
  omr(k){
    const p=IX.papers.find(x=>x.k===k);if(!p)return go('solve');const l=IX.q.filter(q=>q.p===k),D=R.pp?.k===k?R.pp:R.pp={k,a:{}};
    V.innerHTML=`<button class="ib" data-go="p/${k}">← 회차</button><h1>종이 답 채점</h1><p class="s">${yl(p.y)} ${SUB[p.s][0]} ${p.b}책형 번호대로 고르세요. 비워 둔 문항은 틀린 것으로 칩니다.</p><div class="box">${l.map(q=>`<div class="pr"><span>${q.n}</span>${[...Array(SUB[p.s][1])].map((_,i)=>`<button data-m="${q.id}|${i+1}" aria-label="${q.n}번 ${i+1}" aria-pressed="${D.a[q.id]===i+1}">${CN[i]}</button>`).join('')}</div>`).join('')}</div><button class="b p w" data-f="pmark" data-a="${k}">채점하기</button>`;
    V.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const [q,n]=b.dataset.m.split('|');D.a[q]===+n?delete D.a[q]:D.a[q]=+n;b.parentNode.querySelectorAll('button').forEach((c,i)=>c.setAttribute('aria-pressed',D.a[q]===i+1))});
  },
  day(){
    const ys=[...new Set(IX.papers.map(p=>p.y))];
    V.innerHTML=`<button class="ib" data-go="home">← 오늘</button><h1>전 과목 한 번에</h1><p class="s">과목을 이어서 풀고 과목마다 맞힌 수를 봅니다. 중간에 나가도 이어서 풀 수 있습니다.</p><h2>1차 75문항 180분</h2><div class="box">${ys.map(y=>li(`data-f="all" data-a="${y}|1"`,yl(y),'언어논리와 상황판단과 자료해석')).join('')}</div><h2>2차 100문항 100분</h2><div class="box">${ys.map(y=>li(`data-f="all" data-a="${y}|2"`,yl(y),'헌법과 행정법과 행정학과 경제학')).join('')}</div>`;
  },
  again(){
    const w=wrongSet(),d=dueSet(),L=last(),m=left(),mw=twice();
    V.innerHTML=`<button class="ib" data-go="home">← 오늘</button><h1>다시 볼 문항</h1><p class="s">틀린 문항은 하루 뒤에 다시 나오고 한 번 맞히면 이레 뒤에 또 나옵니다. 두 번 이어서 맞히면 빠집니다.</p>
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
    V.innerHTML=`<h1>출제 지도</h1><p class="s">회차마다 어떤 유형이 몇 문항 나왔는지 봅니다. 유형을 누르면 문항 목록이 나옵니다.</p><input type="search" id="sr" placeholder="소재나 쟁점으로 찾기" aria-label="소재나 쟁점으로 찾기"><div id="so"></div>${chips('sf',subs(),sf)}
    <div class="box">${li(`data-go="iss/${sf}"`,'되풀이된 쟁점',`${SUB[sf][0]}에서 여러 번 나온 것끼리 묶었습니다`,LK.filter(g=>g.s===sf).length+'개')}</div><div class="scroll"><table><tr><th>유형</th>${ys.map(y=>`<th>${y.slice(2,4)}${y.endsWith('x')?'추':''}</th>`).join('')}<th>합</th></tr>${U.map(u=>`<tr><td><button data-go="unit/${sf}/${E(u.u)}">${E(u.u)}</button></td>${ys.map(y=>{const n=u.l.filter(q=>q.y===y).length;return `<td class="${n?'':'z'}">${n||'·'}</td>`}).join('')}<td><b>${u.l.length}</b></td></tr>`).join('')}</table></div>
    <h2>자주 나온 함정</h2><p class="s">${SUB[sf][0]}의 틀린 선지와 틀린 보기를 센 값입니다.</p><div class="box">${(IX.traps[sf]||[]).slice(0,8).map(([t,n],i,l)=>`<div style="padding:6px 0"><div class="row sp"><span>${E(t)}</span><span class="s">${n}번</span></div><div class="bar"><i style="width:${n/l[0][1]*100}%"></i></div></div>`).join('')}</div>`;
    $('#sr').oninput=e=>{
      const t=e.target.value.trim().replace(/\s/g,''),l=t.length<2?[]:IX.q.filter(q=>(q.t+q.b+q.u).replace(/\s/g,'').includes(t));
      $('#so').innerHTML=t.length<2?'':`<div class="box" style="margin-top:12px">${l.length?`<p class="s">${l.length}문항${l.length>40?' 가운데 40문항만 보입니다':''}</p>`:''}${l.slice(0,40).map(q=>ql(q,L)).join('')||'<p>찾는 말이 들어간 문항이 없습니다. 더 짧은 낱말로 찾아 보세요.</p>'}</div>`;
    };
  },
  unit(s,u){
    const l=IX.q.filter(q=>q.s===s&&q.u===u),L=last();
    V.innerHTML=`<button class="ib" data-go="map">← 지도</button><h1>${E(u)}</h1><p class="s">${SUB[s][0]} ${l.length}문항</p><button class="b p w" data-f="unit" data-a="${s}/${E(u)}" style="margin:12px 0">10문항 풀기</button>${l.length>10?`<button class="b w" data-f="unitall" data-a="${s}/${E(u)}" style="margin:0 0 12px">${l.length}문항 끝까지 풀기</button>`:''}<div class="box">${l.map(q=>ql(q,L)).join('')}</div>`;
  },
  async q(id){
    await need([id]);const q=full(id),h=hist(id),l=R.ls||[],i=l.indexOf(id),nb=(k,t,n)=>`<button class="ib ar" data-f="nb" data-a="${l[k]||''}" aria-label="${n}" ${l[k]?'':'disabled'}>${t}</button>`;
    V.innerHTML=`<div class="row sp"><button class="ib" data-f="back">← 뒤로</button><button class="ib" data-f="bm" data-a="${id}" aria-pressed="${!!B[id]}">${B[id]?'다시 풀 목록에서 빼기':'다시 풀 목록에 넣기'}</button></div><div class="row sp"><h1>${head(id)}</h1>${i>=0&&l.length>1?`<span class="row" style="gap:0">${nb(i-1,'‹','목록의 이전 문항')}<span class="s">${i+1} / ${l.length}</span>${nb(i+1,'›','목록의 다음 문항')}</span>`:''}</div>${h.length?'':`<p class="s">아직 풀지 않은 문항입니다. 답을 낸 뒤에 풀이가 열립니다.</p><button class="b p w" data-f="one" data-a="${id}" style="margin:4px 0 12px">이 문항 풀기</button>`}
    ${h.length?`<div class="two"><div>${img(id)}</div><div class="side"><button class="b w" data-f="one" data-a="${id}" style="margin:12px 0">다시 풀기</button><div class="box">${expl(q)}</div>${l[i+1]?`<button class="b p w" data-f="nb" data-a="${l[i+1]}">목록의 다음 문항</button>`:''}</div></div>`:`<div class="one">${img(id)}</div>`}`;ink();
  },
  async s(){if(!S)return go('home');await need(S.qs);solveView()},
  res(i){
    const sc=(k,o,t)=>{if(t!==25)return'';const w=25-o,g=v=>v.reduce(([l,n],[p,c])=>{const x=Math.min(n,c);return [l+x*p,n-x]},[0,w])[0],a=100-g([[5,3],[4,19],[3,3]]),b=100-g([[3,3],[4,19],[5,3]]);return [o*4+'점',SUB[k][1]===5?(a===b?a+'점':`${a}점에서 ${b}점 사이`):'']};
    const h=H[+i];if(!h)return go('log');
    const ok=h.qs.filter(x=>x.ok).length,av=h.sec/h.qs.length,cut=Object.fromEntries(Object.keys(SUB).map(k=>{const t=h.qs.filter(x=>Q[x.q].s===k&&x.s);return [k,Math.max(h.exam?SUB[k][2]*60/25:0,t.length?t.reduce((a,x)=>a+x.s,0)/t.length:0)*1.4]})),ss=Object.keys(SUB).filter(k=>h.qs.some(x=>Q[x.q].s===k)),lg=x=>x.s&&x.s>cut[Q[x.q].s];
    V.innerHTML=`<button class="ib" data-go="log">← 기록</button><h1>${E(h.title)}</h1><div class="box"><div class="row sp"><span>맞힌 문항</span><b>${ok} / ${h.qs.length}</b></div>${h.exam&&ss.length===1&&sc(ss[0],ok,h.qs.length)?(([x,y])=>`<div class="row sp"><span>점수</span><b>${x}</b></div>${y?`<div class="row sp"><span>2027년 배점이면</span><b>${y}</b></div><p class="s" style="margin-top:8px">2027년 PSAT부터 어려운 문항은 5점이고 쉬운 문항은 3점입니다. 각각 15% 안에서 나오므로 세 문항씩으로 보고 셈했습니다. 어느 문항이 5점인지는 기출에 정해져 있지 않아 범위로 보입니다.</p>`:''}`)(sc(ss[0],ok,h.qs.length)):''}${h.sec?`<div class="row sp"><span>걸린 시간</span><b>${mm(h.sec)}</b></div><div class="row sp"><span>문항마다 평균</span><b>${mm(av)}</b></div>`:''}</div>${ss.length>1?`<h2>과목</h2><div class="box">${ss.map(k=>{const t=h.qs.filter(x=>Q[x.q].s===k);return `<div class="row sp" style="padding:6px 0"><span>${SUB[k][0]}</span><span>${t.filter(x=>x.ok).length} / ${t.length}${h.exam&&t.length===25?` · ${t.filter(x=>x.ok).length*4}점`:''}${h.sec?` · ${mm(t.reduce((a,x)=>a+x.s,0))}`:''}</span></div>`}).join('')}</div>`:''}
    ${[['틀린 문항',h.qs.filter(x=>!x.ok)],['맞혔지만 오래 걸린 문항',h.qs.filter(x=>x.ok&&lg(x))],['나머지',h.qs.filter(x=>x.ok&&!lg(x))]].map(([t,l])=>l.length?`<h2>${t}</h2><div class="box">${l.map(x=>li(`data-go="q/${x.q}"`,head(x.q),E(Q[x.q].t+' · '+Q[x.q].u),`${x.p?`고른 답 ${CN[x.p-1]}`:'답 안 함'}${x.s?`<br>${mm(x.s)}`:''}`)).join('')}</div>`:'').join('')}`;
  },
  log(){
    const now=Date.now(),t0=day(now),mon=t0-(new Date(t0).getDay()+6)%7*DAY,pm=mon-7*DAY,cu=A.filter(a=>a.d>=mon),pv=A.filter(a=>a.d>=pm&&a.d<now-7*DAY),tm=l=>l.reduce((s,a)=>s+(a.s||0),0),ds=[...Array(7)].map((_,i)=>A.filter(a=>day(a.d)===day(mon+i*DAY+432e5)).length),mx=Math.max(...ds,1),ys=Object.keys(Y).filter(k=>Q[k]),nt=Object.keys(N).filter(k=>N[k]&&Q[k]),W=weak(),tc={};A.forEach(a=>a.g&&(tc[a.g]=(tc[a.g]||0)+1));
    V.innerHTML=`<h1>기록</h1>${A.length?`<h2>이번 주</h2><div class="box"><div class="wk" role="img" aria-label="요일마다 푼 문항 수. ${ds.map((n,i)=>'월화수목금토일'[i]+' '+n).join(', ')}">${ds.map((n,i)=>`<div><span>${n||''}</span><i style="height:${n/mx*72}px"></i><b>${'월화수목금토일'[i]}</b></div>`).join('')}</div><table><tr><th></th><th>이번 주</th><th>지난주 이맘때</th></tr><tr><td>푼 문항</td><td>${cu.length}</td><td>${pv.length}</td></tr><tr><td>맞힌 문항</td><td>${cu.filter(a=>a.ok).length}</td><td>${pv.filter(a=>a.ok).length}</td></tr><tr><td>푼 시간</td><td>${hm(tm(cu))}</td><td>${hm(tm(pv))}</td></tr></table></div>${W.length?`<h2>많이 틀린 유형</h2><div class="box">${W.slice(0,6).map(w=>li(`data-go="unit/${w.s}/${E(w.u)}"`,E(w.u),SUB[w.s][0],`${w.n}문항 중 ${w.n-w.k}문항 틀림`)).join('')}</div>`:''}<h2>과목</h2><div class="scroll"><table><tr><th>과목</th><th>푼 문항</th><th>맞힌 풀이</th><th>평균 시간</th></tr>${Object.entries(SUB).map(([k,v])=>{const a=A.filter(x=>Q[x.q]?.s===k),t=a.filter(x=>x.s);return `<tr><td>${v[0]}</td><td>${new Set(a.map(x=>x.q)).size} / ${IX.q.filter(q=>q.s===k).length}</td><td>${a.length?`${a.filter(x=>x.ok).length} / ${a.length}`:'·'}</td><td>${t.length?mm(t.reduce((s,x)=>s+x.s,0)/t.length):'·'}</td></tr>`}).join('')}</table></div>`:'<div class="box"><p>아직 푼 문항이 없습니다. 한 문항만 풀어도 요일마다 푼 양과 과목마다 맞힌 수가 여기에 나옵니다.</p><button class="b p w" data-go="solve">문제 고르러 가기</button></div>'}
    ${Object.keys(tc).length?`<h2>틀린 까닭</h2><div class="box">${Object.entries(tc).sort((a,b)=>b[1]-a[1]).map(([t,n])=>li(`data-go="tag/${E(t)}"`,E(t),'',n+'번')).join('')}</div>`:''}
    ${nt.length?`<h2>내 메모</h2><div class="box">${nt.map(k=>li(`data-go="q/${k}"`,E(N[k]),`${head(k)} · ${E(Q[k].t)}`)).join('')}</div>`:''}
    ${ys.length?`<h2>풀이가 이상하다고 표시한 문항</h2><div class="box">${ys.map(k=>li(`data-go="q/${k}"`,E(Q[k].t),head(k))).join('')}${li('data-f="ycopy"','목록 복사하기','AI에게 붙여 넣어 다시 확인시킬 수 있습니다')}</div>`:''}
    <h2>푼 묶음</h2>${H.length?`<div class="box">${H.map((h,i)=>li(`data-go="res/${i}"`,E(h.title),new Date(h.d).toLocaleDateString('ko-KR'),`${h.qs.filter(x=>x.ok).length} / ${h.qs.length}${h.sec?`<br>${mm(h.sec)}`:''}`)).reverse().join('')}</div>`:'<p class="s">한 묶음을 끝까지 풀면 여기에 쌓입니다.</p>'}
    <h2>옮기기와 저장</h2><div class="box">${li('data-f="exp"','기록 내보내기','파일로 저장합니다. 드라이브에 두면 기기를 바꿔도 이어 갑니다')}${li('data-f="imp"','기록 가져오기','내보낸 파일을 지금 기록에 더합니다')}${li('data-f="off"','인터넷 없이 풀게 저장하기',`모든 문항을 기기에 받습니다. 약 ${IX.mb}MB입니다`,'<span id="ofp"></span>')}</div><input type="file" id="fi" accept="application/json,.json" hidden><p class="s">정답은 인사혁신처 공식 정답표입니다. 풀이와 유형 분류는 AI가 만들고 공식 정답과 맞춰 보았습니다.</p>`;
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
    const my=s==='my',c=IX.q.filter(q=>my?Object.keys(O).some(k=>k.startsWith(q.id+'/')):q.s===s&&q.ox&&(!u||q.u===u));await need(c.map(q=>q.id));
    const seen={};X.forEach(x=>seen[x.k]=x.ok?1:3);let l=[];
    for(const q of c)full(q.id).opts.forEach(o=>o.t&&(!my||O[q.id+'/'+o.o])&&l.push({k:q.id+'/'+o.o,q,o}));
    l=shuf(l).sort((a,b)=>(seen[b.k]??2)-(seen[a.k]??2)).slice(0,20);let i=0,k=0;
    const show=()=>{
      const z=l[i];
      if(!z){document.body.classList.remove('solve');V.innerHTML=`<h1>다 풀었습니다</h1><p>${l.length}개 가운데 ${k}개를 맞혔습니다. 틀린 선지는 다음에 먼저 나옵니다.</p><div class="row"><button class="b p" data-f="again">이어서 20개</button><button class="b" data-go="oxset">단원 고르기</button></div>`;return}
      V.innerHTML=`<div class="top"><button class="ib" data-go="oxset" aria-label="그만하기">✕</button><span class="t">${i+1} / ${l.length}</span><span class="s">${yl(z.q.y)}</span></div><p class="s">${E(z.q.u)}</p><div class="box ox">${E(z.o.t)}</div><div id="oa"></div><div class="dock"><div class="picks"><button data-o="1">맞다</button><button data-o="0">틀리다</button></div></div>`;
      V.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
        const y=b.dataset.o==='1',ok=y===z.o.c;k+=ok;X=X.filter(x=>x.k!==z.k);X.push({k:z.k,ok,d:Date.now()});save('gc.x',X);
        $('#oa').innerHTML=`<div class="box ans"><p><b class="${ok?'good':'bad'}">${ok?'맞혔습니다.':'틀렸습니다.'}</b> ${z.o.c?'맞는':'틀린'} 문장입니다.</p><p>${E(z.o.w)}</p>${z.o.b?`<p class="s">${law(z.o.b)}</p>`:''}<p class="s">${head(z.q.id)} ${E(z.o.o)}</p><button class="ib kp" data-f="opt" data-a="${z.k}" aria-pressed="${!!O[z.k]}">${O[z.k]?'모아 둔 선지':'이 선지 모아 두기'}</button></div>`;
        $('.dock').innerHTML='<div><button class="b p w" id="nx">다음</button></div>';$('#nx').onclick=()=>{i++;show();scrollTo(0,0)};
      });
    };show();
  }
};
/* 풀이 */
const BIG=[['100%','크게'],['130%','더 크게'],['165%','원래대로']];R.big=load('gc.big',0);
const size=()=>{const p=$('.paper');if(p){p.classList.toggle('big',R.big>0);p.firstElementChild.style.width=BIG[R.big][0]}};
let since=0;
const put=r=>{H.push({title:S.title,exam:S.exam?1:0,s:S.s,d:Date.now(),sec:r.reduce((a,x)=>a+x.s,0),qs:r.map(({q,p,ok,s})=>({q,p,ok,s}))});save('gc.h',H)}
function start(title,qs,o={}){
  if(!qs.length)return say('풀 문항이 없습니다.');
  if(S&&!S.exam&&S.qs.every(q=>S.done[q]))put(S.qs.map(q=>hist(q).at(-1)));
  else if(S&&Object.keys(S.picks).length&&!confirm('풀던 묶음이 있습니다. 그만두고 새로 시작할까요?'))return go('s');
  S={title,qs,i:0,picks:{},sec:{},mk:{},done:{},...o};save('gc.s',S);go('s');
}
function lap(){if(!S||!since)return;const id=S.qs[S.i];if(!S.done[id])S.sec[id]=(S.sec[id]||0)+(Date.now()-since)/1000;since=Date.now();save('gc.s',S)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){lap();since=0}else if(location.hash==='#s'&&$('.dock'))since=Date.now()});
addEventListener('pagehide',()=>{lap();since=0});
const total=()=>Object.values(S.sec).reduce((a,b)=>a+b,0);
function solveView(){
  const id=S.qs[S.i],q=full(id),d=S.done[id],n=SUB[Q[id].s][1];since=Date.now();
  const nx=S.i<S.qs.length-1,ar=(d,t,l,on)=>`<button class="ib ar" data-f="mv" data-a="${d}" aria-label="${l}" ${on?'':'disabled'}>${t}</button>`;
  V.innerHTML=`<div class="top"><button class="ib" data-f="quit" aria-label="나가기">✕</button><span class="row" style="gap:0">${ar(-1,'‹','이전 문항',S.i)}<button class="t" data-f="omr" aria-label="문항 목록 열기">${S.i+1} / ${S.qs.length}</button>${ar(1,'›','다음 문항',nx)}</span><span class="t" id="ck"></span></div>
  <div class="row sp"><span class="s">${head(id)}<span id="un"></span></span><span class="row" style="gap:0"><button class="ib" data-f="big">${BIG[R.big][1]}</button><button class="ib" data-f="pen" aria-pressed="false">필기</button><button class="ib" data-f="mk" aria-pressed="${!!S.mk[id]}">${S.exam?'나중에':'또 풀기'}</button></span></div><div id="pt"></div>
  <div class="${d?'two':'one'}"><div>${img(id)}</div>${d?`<div class="side"><div class="box" style="margin-top:12px">${expl(q)}</div></div>`:''}</div>
  <div class="dock"><div class="row">${d?'<button class="b k pq" data-f="peek">문제 보기</button>':`<div class="picks" role="group" aria-label="답 고르기">${[...Array(n)].map((_,i)=>`<button data-f="pick" data-a="${i+1}" aria-pressed="${S.picks[id]===i+1}">${CN[i]}</button>`).join('')}</div>`}
  ${S.exam||d?(nx?'<button class="b p gx" data-f="mv" data-a="1">다음</button>':`<button class="b p gx" data-f="end">${S.exam?'답안 내기':'끝내기'}</button>`):`<button class="b p gx" data-f="mark" ${S.picks[id]?'':'disabled'}>채점</button>`}</div></div>`;
  size();ink();clearInterval(tick);
  const ck=()=>{const e=$('#ck');if(!e||!S)return clearInterval(tick);const t=total()+(since&&!S.done[S.qs[S.i]]?(Date.now()-since)/1000:0),l=S.exam?S.lim-t:t;e.textContent=l<0?'+'+mm(-l):mm(l);if(S.exam&&!nx)$('#un').textContent=` · 빈 답 ${S.qs.length-Object.keys(S.picks).length}개`;if(S.exam&&l<0&&!S.over){S.over=1;say('시간이 다 됐습니다. 이어서 풀면 넘긴 시간까지 잽니다.')}};
  ck();tick=setInterval(ck,1000);
  if(S.i+1<S.qs.length)new Image().src=`q/${S.qs[S.i+1]}.webp`;
}
function omrView(){
  lap();since=0;clearInterval(tick);
  V.innerHTML=`<div class="top"><button class="ib" data-f="omrx" data-a="${S.i}">← 문제로</button><span class="t">답안</span><span class="s">${Object.keys(S.picks).length} / ${S.qs.length}</span></div><p class="s">번호를 누르면 그 문항으로 갑니다. 테두리가 있는 문항은 다시 보려고 표시한 것입니다.</p><div class="omr">${S.qs.map((q,i)=>`${S.multi&&(!i||Q[q].s!==Q[S.qs[i-1]].s)?`<h3>${SUB[Q[q].s][0]}</h3>`:''}<button data-f="omrx" data-a="${i}" class="${S.picks[q]?'f':''} ${S.mk[q]?'m':''}">${S.multi?Q[q].n:i+1}<br>${S.picks[q]?CN[S.picks[q]-1]:'·'}</button>`).join('')}</div><button class="b p w" data-f="end" style="margin-top:20px">${S.exam?'답안 내기':'끝내기'}</button>`;
}
function rec(id){if(A.length%50===0)navigator.storage?.persist?.();const q=full(id),p=S.picks[id]||0,r={q:id,p,ok:!q.ans||p===q.ans,s:Math.round(S.sec[id]||0),d:Date.now(),m:S.exam?'e':'d'};A.push(r);save('gc.a',A);return r}
const rank=a=>!a?0:a.ok?2:1;
const F={
  sf(a){sf=a;save('gc.sf',a);const y=scrollY;draw().then(()=>scrollTo(0,y))},
  os(a){R.os=a;draw()},nb(a){if(a)go('q/'+a,1)},back(){history.back()},again(){draw()},
  exam(k){const p=IX.papers.find(x=>x.k===k);start(`${yl(p.y)} ${SUB[p.s][0]}`,IX.q.filter(q=>q.p===k).map(q=>q.id),{exam:1,s:p.s,lim:SUB[p.s][2]*60})},
  each(k){const L=last(),l=IX.q.filter(q=>q.p===k),n=l.filter(q=>!L[q.id]),p=IX.papers.find(x=>x.k===k);start(`${yl(p.y)} ${SUB[p.s][0]} 한 문항씩`,(n.length?n:l).map(q=>q.id))},
  all(a){const [y,g]=a.split('|'),ss=g==='1'?['eon','sang','ja']:['hun','hbl','hhk','eco'];start(`${yl(y)} ${g}차 전 과목`,ss.flatMap(s=>IX.q.filter(q=>q.y===y&&q.s===s).map(q=>q.id)),{exam:1,multi:1,lim:ss.reduce((t,s)=>t+SUB[s][2]*60,0)})},
  async pmark(k){const p=IX.papers.find(x=>x.k===k),a=R.pp?.k===k?R.pp.a:{};if(!Object.keys(a).length)return say('고른 번호가 없습니다. 답을 하나 이상 골라 주세요.');if(S&&Object.keys(S.picks).length&&!confirm('풀던 묶음이 있습니다. 그만두고 종이 답을 채점할까요?'))return;
    const o=S;S={title:`${yl(p.y)} ${SUB[p.s][0]} 종이`,qs:IX.q.filter(q=>q.p===k).map(q=>q.id),i:0,picks:{...a},sec:{},mk:{},done:{},exam:1,s:p.s};await F.end();if(S){S=o;save('gc.s',S)}else R.pp=null},
  grp(a){const [i,me]=a.split('|'),g=LK[+i],L=last(),l=g.i.map(z=>z[0]).filter(x=>x!==me).sort((x,y)=>rank(L[x])-rank(L[y]));
    if(me&&inS()){const n=l.filter(x=>!S.qs.slice(S.i+1).includes(x)&&!S.qs.includes(x));if(!n.length)return say('이 쟁점 문항이 이미 이 묶음에 들어 있습니다.');S.qs.splice(S.i+1,0,...n);save('gc.s',S);need(n).then(()=>{const y=scrollY;solveView();scrollTo(0,y);say(`${n.length}문항을 바로 뒤에 넣었습니다.`)}).catch(()=>{S.qs.splice(S.i+1,n.length);save('gc.s',S);say('문제를 불러오지 못했습니다. 인터넷에 연결한 뒤 다시 눌러 주세요.')});return}
    start(g.n,l)},
  is(a){sf=a;save('gc.sf',a);go('iss/'+a)},
  hz(a,b){const x=hist(a).at(-1);x.h?delete x.h:x.h=1;save('gc.a',A);b.setAttribute('aria-pressed',!!x.h);say(x.h?'다시 볼 문항에 넣었습니다.':'다시 볼 문항에서 뺐습니다.')},
  opt(a,b){O[a]?delete O[a]:O[a]=1;save('gc.o',O);b.setAttribute('aria-pressed',!!O[a]);b.textContent=O[a]?'모아 둔 선지':'이 선지 모아 두기'},
  odd(a,b){Y[a]?delete Y[a]:Y[a]=1;save('gc.y',Y);b.setAttribute('aria-pressed',!!Y[a]);b.textContent=Y[a]?'풀이가 이상하다고 표시함':'풀이가 이상하면 표시하기';if(Y[a])say('기록 화면에 모아 두었습니다.')},
  ycopy(){navigator.clipboard.writeText('7급 기출 앱에서 풀이가 이상한 문항: '+Object.keys(Y).map(k=>`${head(k)}(${k})${N[k]?' 메모: '+N[k]:''}`).join(' / ')).then(()=>say('복사했습니다.'),()=>say('복사하지 못했습니다. 브라우저의 붙여넣기 권한을 확인해 주세요.'))},
  tagrun(t){start(t,[...new Set(A.filter(a=>a.g===t&&Q[a.q]).map(a=>a.q))].slice(-20))},
  unitall(a){F.unit(a,null,999)},
  unit(a,_,mx=10){const i=a.indexOf('/'),s=a.slice(0,i),u=a.slice(i+1),L=last(),l=IX.q.filter(q=>q.s===s&&q.u===u);l.sort((x,y)=>rank(L[x.id])-rank(L[y.id]));start(u,l.slice(0,mx).map(q=>q.id))},
  mix(a){if(a==='twice')return start('두 번 이상 틀린 문항',twice().slice(0,20).map(x=>x[0]));if(a==='due')return start('오늘 다시 볼 문항',dueSet().slice(0,20));if(a==='wexam'){const l=shuf(wrongSet()).slice(0,20);return start('다시 볼 문항 시험지',l,{exam:1,multi:0,lim:l.reduce((t,q)=>t+SUB[Q[q].s][2]*60/25,0)})}if(a==='wrong')return start('틀린 문항 다시 풀기',shuf(wrongSet()).slice(0,20));const L=last();start(`${SUB[sf][0]} 안 푼 문항`,IX.q.filter(q=>q.s===sf&&!L[q.id]).slice(0,10).map(q=>q.id))},
  one(a){start(head(a),[a])},
  bm(a){B[a]?delete B[a]:B[a]=1;save('gc.b',B);draw()},
  pick(a){const id=S.qs[S.i],v=+a;S.picks[id]===v?delete S.picks[id]:S.picks[id]=v;save('gc.s',S);V.querySelectorAll('.picks button').forEach(b=>b.setAttribute('aria-pressed',S.picks[id]===+b.dataset.a));if($('#un')?.textContent)$('#un').textContent=` · 빈 답 ${S.qs.length-Object.keys(S.picks).length}개`;const m=$('[data-f=mark]');if(m)m.disabled=!S.picks[id]},
  mark(){lap();const id=S.qs[S.i];rec(id);S.done[id]=1;save('gc.s',S);solveView();if(innerWidth<900)scrollTo({top:$('.side').getBoundingClientRect().top+scrollY-64,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
  mv(a){lap();S.i=Math.max(0,Math.min(S.qs.length-1,S.i+ +a));save('gc.s',S);solveView();scrollTo(0,0)},
  omr(){omrView();scrollTo(0,0)},
  omrx(a){S.i=+a;save('gc.s',S);solveView();scrollTo(0,0)},
  mk(_,b){const id=S.qs[S.i];S.mk[id]?delete S.mk[id]:S.mk[id]=1;if(!S.exam){S.mk[id]?B[id]=1:delete B[id];save('gc.b',B)}save('gc.s',S);b.setAttribute('aria-pressed',!!S.mk[id])},
  big(_,b){R.big=(R.big+1)%3;save('gc.big',R.big);size();b.textContent=BIG[R.big][1];inkDraw()},
  peek(){const id=S?.qs[S.i];if(!id)return;const d=document.createElement('dialog');d.className='pk';d.setAttribute('aria-label',head(id)+' 문제');d.innerHTML=`<div class="row sp"><span class="s">${head(id)}</span><button class="ib" autofocus>닫기</button></div><div class="paper"><div class="in"><img src="q/${id}.webp" alt="${head(id)} 문제"></div></div>`;d.onclick=e=>{if(e.target===d||e.target.closest('button'))d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()},
  quit(){lap();since=0;go('home');say('풀던 자리를 저장했습니다.')},
  async end(){
    lap();const un=S.qs.filter(q=>!S.picks[q]).length;
    if(S.exam&&un&&!confirm(`답하지 않은 문항이 ${un}개 있습니다. 답안을 낼까요?`))return;
    since=0;try{await need(S.qs)}catch{return say('문제를 불러오지 못했습니다. 인터넷에 연결한 뒤 다시 눌러 주세요. 답안은 그대로 있습니다.')}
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
    const n=j.a.filter(a=>Q[a.q]&&!k.has(a.q+a.d));A=[...A,...n].sort((x,y)=>x.d-y.d);Object.assign(B,j.b||{});N={...j.n,...N};O={...j.o,...O};Y={...j.y,...Y};save('gc.n',N);save('gc.o',O);save('gc.y',Y);
    const xs=new Set(X.map(x=>x.k));X=[...X,...(j.x||[]).filter(x=>!xs.has(x.k))];if(j.i){const d=await db;if(d)for(const [k,v] of Object.entries(j.i))if(Q[k]&&Array.isArray(v)&&!(await inkGet(k)).length)d.transaction('ink','readwrite').objectStore('ink').put(v,k);iid=null}const hs=new Set(H.map(h=>h.d));H=[...H,...(j.h||[]).filter(h=>!hs.has(h.d))].sort((x,y)=>x.d-y.d);
    save('gc.a',A);save('gc.b',B);save('gc.x',X);save('gc.h',H);await draw();say(`푼 기록 ${n.length}개를 더했습니다.`)}catch{say('이 앱에서 쓰는 기록 파일이 아닙니다. 파일을 다시 골라 주세요.')}};f.click()},
  async off(){
    const u=['data/index.json','data/link.json',...IX.papers.map(p=>`data/${p.k}.json?v=${IX.v}`),...IX.q.map(q=>`q/${q.id}.webp`)],N=u.length;let n=0,bad=0;const show=t=>{const o=$('#ofp');if(o)o.textContent=t};
    if(navigator.storage?.persist)navigator.storage.persist();
    const w=async()=>{while(u.length){const x=u.shift();try{const r=await fetch(x);if(!r.ok)bad++;else await r.blob()}catch{bad++}if(++n%20===0)show(`${Math.round(n/N*100)}%`)}};
    await Promise.all([...Array(6)].map(w));show(bad?`${bad}개 못 받음`:'받음');say(bad?'일부를 받지 못했습니다. 연결을 확인하고 다시 눌러 주세요.':'모두 받았습니다. 이제 인터넷 없이도 풀 수 있습니다.')},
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
document.addEventListener('input',e=>{const k=e.target.dataset?.n;if(k){const v=e.target.value;v.trim()?N[k]=v:delete N[k];save('gc.n',N)}});
document.addEventListener('keydown',e=>{
  if(location.hash!=='#s'||!S||!$('.dock')||$('dialog[open]')||e.metaKey||e.ctrlKey||e.target.closest('textarea,input'))return;const id=S.qs[S.i];
  if(/^[1-5]$/.test(e.key)&&!S.done[id]&&+e.key<=SUB[Q[id].s][1])F.pick(e.key);
  else if(e.key==='ArrowRight'&&S.i<S.qs.length-1)F.mv(1);else if(e.key==='ArrowLeft'&&S.i)F.mv(-1);
  else if(e.key==='Enter'&&!e.target.closest('button')){const m=$('[data-f=mark]');if(m&&!m.disabled)F.mark()}
});
Promise.all([fetch('data/index.json').then(r=>r.json()),fetch('data/link.json').then(r=>r.ok?r.json():[]).catch(()=>[])]).then(([j,k])=>{IX=j;for(const q of j.q)Q[q.id]=q;LK=k;LK.forEach((g,i)=>g.i.forEach(z=>(LQ[z[0]]??=[]).push(i)));if(S&&!S.qs.every(q=>Q[q]))S=null;return restore().catch(()=>{}).then(draw)}).catch(e=>{console.error(e);V.innerHTML='<h1>문제를 불러오지 못했습니다</h1><p>인터넷에 연결한 뒤 앱을 다시 열어 주세요.</p>'});
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
