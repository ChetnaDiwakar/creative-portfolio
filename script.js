
const $=s=>document.querySelector(s),platter=$('#platter'),player=$('#player'),lyr=$('#lyrics');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur=null,timers=[],ac,muted=false;
function note(f,at,len,vol){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
const chords=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];
function bar(i){if(muted||!ac)return;const c=chords[i%4];c.forEach(f=>note(f,0,2.2,.035));[0,.55,1.1,1.65].forEach((t,k)=>note(c[(k+i)%3]*2,t,.45,.05));for(let k=0;k<9;k++)note(2500+Math.random()*3000,Math.random()*2.3,.012,.012)}
let lines=[],idx=-1,tm;
function stop(){clearTimeout(tm);if(ac){ac.close();ac=null}player.classList.remove('playing')}
function render(i){lyr.innerHTML='';const t=document.createElement('p');t.className='now';t.textContent='♪ '+cur.dataset.title+' ♪';lyr.append(t);
for(let k=Math.max(0,i-3);k<=i;k++){const p=document.createElement('p');if(k===i)p.className='now';lines[k].forEach((w,n)=>{const s=document.createElement('span');s.textContent=w;s.style.cssText=`display:inline-block;margin-right:.28em;animation-delay:${calm||k<i?0:n*.22}s`;p.append(s)});lyr.append(p)}}
function step(){if(idx>=lines.length-1){player.classList.remove('playing');platter.style.animationPlayState='paused';lyr.innerHTML='';const p=document.createElement('p');p.className='now';p.textContent=cur.dataset.copy;lyr.append(p);return}
render(++idx);bar(idx);tm=setTimeout(step,2300)}
function go(){player.classList.add('playing');platter.style.animationPlayState='running';try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}
function play(){if(!cur)return;stop();lines=[];let l=[];cur.dataset.copy.split(' ').forEach(w=>{l.push(w);if(l.length>6||(l.length>2&&/[.,:!?—]$/.test(w))){lines.push(l);l=[]}});if(l.length)lines.push(l);idx=-1;go();render(0);idx=-1;tm=setTimeout(step,600)}
let sc=null,lastS=0;
function hiss(speed){if(!ac||muted||ac.currentTime-lastS<.05)return;lastS=ac.currentTime;const n=ac.sampleRate*.08,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.Q.value=4;q.frequency.value=500+Math.min(speed,30)*90;g.gain.value=.25;s.connect(q).connect(g).connect(ac.destination);s.start()}
const ang=e=>{const b=platter.parentNode.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.width/2,e.clientX-b.left-b.width/2)*57.3};
platter.addEventListener('pointerdown',e=>{if(!cur)return;platter.setPointerCapture(e.pointerId);clearTimeout(tm);go();sc={a:ang(e),turn:0,from:Math.max(0,idx)};platter.style.animation='none'});
platter.addEventListener('pointermove',e=>{if(!sc)return;const a=ang(e),d=((a-sc.a+540)%360)-180;sc.a=a;sc.turn+=d;platter.style.rotate=sc.turn+'deg';hiss(Math.abs(d));const i=Math.max(0,Math.min(lines.length-1,sc.from+Math.round(sc.turn/60)));if(i!==idx){idx=i;render(i)}});
const drop=()=>{if(!sc)return;sc=null;platter.style.animation='';platter.style.rotate='';go();tm=setTimeout(step,900)};
platter.addEventListener('pointerup',drop);platter.addEventListener('pointercancel',drop);
function load(r){if(cur)cur.classList.remove('out');cur=r;r.classList.add('out');platter.classList.add('on');platter.firstElementChild.textContent=r.dataset.title;play()}
function eject(){stop();if(cur)cur.classList.remove('out');cur=null;platter.classList.remove('on');platter.firstElementChild.textContent='drop a record here';lyr.innerHTML='<p class="now">Pick a record. Its story plays like lyrics.</p>'}
const over=e=>{const b=platter.getBoundingClientRect();return e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom};
document.querySelectorAll('.record').forEach(r=>{let start,ghost,dragged=false;
r.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];dragged=false;r.setPointerCapture(e.pointerId)});
r.addEventListener('pointermove',e=>{if(!start)return;if(!ghost){if(Math.hypot(e.clientX-start[0],e.clientY-start[1])<8)return;dragged=true;ghost=r.cloneNode(true);ghost.classList.add('ghost');ghost.classList.remove('out');ghost.style.transition='none';ghost.style.width=r.offsetWidth+'px';document.body.append(ghost)}
ghost.style.left=e.clientX-r.offsetWidth/2+'px';ghost.style.top=e.clientY-r.offsetWidth/2+'px';platter.classList.toggle('over',over(e))});
const end=e=>{start=null;platter.classList.remove('over');if(!ghost)return;const g=ghost;ghost=null;g.remove();if(e.type==='pointerup'&&over(e))load(r)};
r.addEventListener('pointerup',end);r.addEventListener('pointercancel',end);
r.addEventListener('click',()=>{if(dragged){dragged=false;return}
const a=r.getBoundingClientRect(),g=r.cloneNode(true);g.classList.add('ghost');g.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px`;document.body.append(g);
if(innerWidth<=800)player.scrollIntoView({block:'start'});
setTimeout(()=>{const b=platter.getBoundingClientRect();g.style.left=b.left+(b.width-a.width)/2+'px';g.style.top=b.top+(b.height-a.width)/2+'px'},30);
setTimeout(()=>{g.remove();load(r)},calm?50:600)})});
$('#again').onclick=play;$('#back').onclick=eject;
$('#mute').onclick=e=>{muted=!muted;e.target.textContent='Sound: '+(muted?'off':'on');e.target.setAttribute('aria-pressed',muted);if(muted&&ac)ac.suspend();else if(ac)ac.resume()};

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');io.unobserve(e.target)}}),{threshold:.2});document.querySelectorAll('.sk').forEach(s=>io.observe(s));

;

(()=>{const cv=document.getElementById('sky'),x=cv.getContext('2d'),alt=document.getElementById('alt'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const P=[],add=(c,...p)=>P.push([c,p]),ring=(c,cx,r1,r2,cy=0,cz=0)=>add(c,...[...Array(20)].map((_,i)=>[cx,cy+Math.cos(i/18*6.283)*r1,cz+Math.sin(i/18*6.283)*r2]));
const st=[[-5,.12],[-3.6,.38],[-1.8,.62],[.3,.76],[2.3,.7],[3.8,.56],[4.6,.34]];
st.forEach(([a,r])=>ring(1,a,r,r*.8));
[[1,0],[-1,0],[0,.8],[0,-.8]].forEach(([u,v])=>add(0,...st.map(([a,r])=>[a,r*u,r*v]),[5.3,0,0]));
for(const s of[1,-1]){add(0,[1.7,-.3,.6*s],[.8,0,5*s],[.1,0,5.2*s],[-.5,-.3,.6*s],[1.7,-.3,.6*s]);for(const k of[.25,.5,.75])add(1,[1.7-.9*k,-.3+.3*k,(.6+4.4*k)*s],[-.5+.6*k,-.3+.3*k,(.6+4.6*k)*s]);add(0,[-3.5,.1,.35*s],[-4.3,.15,2.1*s],[-4.9,.15,2.1*s],[-4.9,.1,.15*s])}
add(0,[-3.4,.4,0],[-4.5,1.9,0],[-5.1,1.85,0],[-5,.15,0]);add(0,[1.4,.72,0],[.6,1.25,0],[-.5,1.2,0],[-1.6,.66,0]);
add(2,[.9,-.3,3.6],[1.1,-.6,3.6],[2.6,-.6,3.6]);ring(2,2.6,.2,.2,-.6,3.6);
let yaw=-32,pit=18,drag,ice=0,W,H,k,seed=1,last=0,seen=true;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647-.5;
const proj=([a,b,c])=>{const t=yaw/57.3,u=pit/57.3;let X=a*Math.cos(t)+c*Math.sin(t),Z=-a*Math.sin(t)+c*Math.cos(t);const Y=b*Math.cos(u)-Z*Math.sin(u);Z=b*Math.sin(u)+Z*Math.cos(u);const p=30/(30-Z)*k;return[W/2+X*p,H/2-Y*p]};
const line=(pts,col,w,j)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a+rnd()*j,b+rnd()*j));x.stroke()};
const C=()=>document.documentElement.dataset.theme==='dark'?['#f1eee6','#777f92','#ff6b52']:['#222222','#8b93a5','#d92d16'];
function draw(t){const d=Math.min(devicePixelRatio,2);W=cv.clientWidth;H=cv.clientHeight;if(cv.width!==W*d){cv.width=W*d;cv.height=H*d}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.lineCap='round';k=Math.min(W/12.5,H/7);
seed=calm?7:1+Math.floor(t/130)%5*977;
const a=+alt.value,cy=H/2+(a-18.5)*H/11;
for(let c=0;c<14;c++){const px=((c*W/6+(calm?0:t*.04))%(W+200))-100,py=cy+Math.sin(c*2.3)*H*.13,r=36+c%4*14;line([...Array(26)].map((_,i)=>[px+Math.cos(i/3)*r*1.5,py+Math.sin(i/3)*r*.6]),'#1f5fd655',1.4,7)}
const bob=calm?0:Math.sin(t/600)*(3+ice*5);x.save();x.translate(rnd()*ice*5,bob);
for(const[c,p]of P){const q=p.map(proj),col=C()[c];line(q,col,c===1?1:1.7,2);line(q,col+'66',1,5)}
for(let b=0;b<3;b++){const r=(calm?0:t/60)+b*2.094;line([proj([5,0,0]),proj([5.05,1.9*Math.sin(r),1.9*Math.cos(r)])],C()[0],2,3)}
const tip=proj([2.6,-.6,3.6]);for(let i=0;i<ice*70;i++){const g=rnd()*38,m=rnd()*26;line([[tip[0]+g,tip[1]+m],[tip[0]+g+rnd()*14,tip[1]+m+rnd()*14]],'#1f8fe6',2,1)}
x.fillStyle='#1f5fd6';x.font="24px 'Reenie Beanie',cursive";x.fillText(ice>.3?'iced pitot tube!':'pitot tube',Math.min(tip[0]+22,W-130),tip[1]+36);x.restore()}
function sim(){const a=+alt.value,inCloud=a>=15&&a<=22;ice=Math.max(0,Math.min(1,ice+(inCloud?.02:-.015)));
document.getElementById('altv').textContent=Math.round(a*1000).toLocaleString('en-IN')+' ft';
document.getElementById('spd').textContent=Math.round(250-ice*ice*170+(ice>.5?rnd()*30:0))+' kt';
const w=document.getElementById('warn'),m=ice>.6?'Airspeed is unreliable. Change altitude now.':inCloud?'You are in the icing band. Ice is building.':ice>.05?'Out of the cloud. The ice is clearing.':a>22?'Clear air. Try descending.':'Below the ice. Clear air.';if(w.textContent!==m)w.textContent=m;w.className=ice>.6?'bad':''}
function loop(t){requestAnimationFrame(loop);if(!seen||t-last<33)return;last=t;sim();draw(t)}
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.4;pit=Math.max(-60,Math.min(70,pit+(e.clientY-drag[1])*.3));drag=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
new IntersectionObserver(es=>seen=es[0].isIntersecting).observe(cv);requestAnimationFrame(loop)})();

;

(()=>{const R=document.documentElement,b=document.getElementById('theme'),turn=document.getElementById('turn'),st=document.getElementById('stage'),sp=document.getElementById('spin'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let a=0,goal=null,drag=null,dark=null;
const flip=()=>{goal=(Math.round((goal??a)/180)+1)*180};
b.onclick=turn.onclick=flip;
st.onpointerdown=e=>{drag=e.clientX;goal=null;st.setPointerCapture(e.pointerId)};
st.onpointermove=e=>{if(drag===null)return;a+=(e.clientX-drag)*.8;drag=e.clientX};
st.onpointerup=st.onpointercancel=()=>{if(drag===null)return;drag=null;goal=Math.round(a/180)*180};
st.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();flip()}};
(function f(t){requestAnimationFrame(f);if(goal!==null){a+=(goal-a)*(calm?1:.07);if(Math.abs(goal-a)<.5){a=goal;goal=null}}
const d=Math.cos(a*Math.PI/180)<0;if(d!==dark){dark=d;R.dataset.theme=d?'dark':'light';b.textContent=d?'Back to day':'Superwoman mode';b.setAttribute('aria-pressed',d);turn.textContent=d?'Back to me':'Turn me around'}
const sway=calm||drag!==null||goal!==null?0:Math.sin(t/1400)*9;if(window.fig3d)window.fig3d(a+sway);else sp.style.transform=`rotateY(${a+sway}deg)`})(0)})();

;

(()=>{const p=document.getElementById('pitot'),c=document.getElementById('code'),hero=p.closest('.hero');
const ok=['# physisense, a toy demo','risk = predict_icing(sky)','if risk > 0.5:','    warn_pilot()','','airspeed: 250 kt  [ok]','status: clear skies_'];
const bad=['!! ice on pitot tube','airspeed: 41 kt  ??','# plane is fine. sensor lies.','risk = predict_icing(sky)','# 0.93 -> warn_pilot()','','nice catch, engineer_'];
let t;const type=(l,col)=>{clearInterval(t);let n=0;const all=l.join('\n'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const draw=()=>{c.textContent='';all.slice(0,n).split('\n').forEach((x,i)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('x',114);e.setAttribute('y',260+i*21);e.setAttribute('xml:space','preserve');e.style.whiteSpace='pre';if(col&&i<2)e.style.fill=col;e.textContent=x;c.append(e)})};
if(calm){n=all.length;draw();return}t=setInterval(()=>{n+=2;draw();if(n>=all.length)clearInterval(t)},30)};
const go=()=>{const i=hero.classList.toggle('iced');p.setAttribute('aria-pressed',i);type(i?bad:ok,i?'#ff8a70':null)};
p.onclick=go;p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};type(ok)})();

;

(()=>{const S=[
['2020','Take-off','B.Tech in CSE, Manav Rachna University, 2020 to 2024.'],
['2022','IEEE','Frontend intern at IEEE MRU (Jun to Jul), then Vice-Chairperson of its Computer Society: hackathons and coding contests. Also Coding Ninjas Campus Ambassador. First paper: cataract detection.'],
['2023','Oasis Infobyte','Web design and development intern (Jul to Aug): interactive, accessible UI in HTML, CSS and JavaScript.'],
['2024','AICTE','Web design and development intern, New Delhi (Mar to Jul): shipped responsive interfaces for government digital platforms.'],
['2024–26','M.Tech + research','M.Tech in CSE, J C Bose UST, YMCA. Built PhysiSense, which predicts pitot icing from ERA5 weather data with 90.3% recall. Also built MetroSeat.'],
['next','Your team?','Looking at the next leg. If you have a hard, interesting problem, the boarding pass is just below.']];
const $=i=>document.getElementById(i),rt=$('rt'),pl=$('pl'),L=rt.getTotalLength(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let at=0,raf;
const put=d=>{const p=rt.getPointAtLength(d),q=rt.getPointAtLength(Math.min(L,d+2)),o=rt.getPointAtLength(Math.max(0,d-2));pl.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y-o.y,q.x-o.x)*25})`)};
const go=i=>{cancelAnimationFrame(raf);const to=L*i/(S.length-1),from=at,t0=performance.now();
const step=t=>{const k=calm?1:Math.min(1,(t-t0)/900);at=from+(to-from)*k*k*(3-2*k);put(at);if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);
[...$('stops').children].forEach((b,n)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-pressed',n===i)});[...$('dots').children].forEach((c,n)=>c.classList.toggle('on',n===i));
$('card').innerHTML=`<b>${S[i][0]}: ${S[i][1]}</b>${S[i][2]}`};
S.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=x[0]+' · '+x[1];b.onclick=()=>go(i);$('stops').append(b);
const p=rt.getPointAtLength(L*i/(S.length-1)),c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.setAttribute('r',11);c.onclick=()=>go(i);$('dots').append(c)});
put(0);go(0);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){go(4);o.disconnect()}},{threshold:.3}).observe($('log'))})();

;

document.getElementById('copy').onclick=async e=>{try{await navigator.clipboard.writeText('chetnadiwakar227@gmail.com');e.target.textContent='Copied!'}catch(x){e.target.textContent='chetnadiwakar227@gmail.com'}};

;

(()=>{const box=document.querySelector('.stamps');if(!box||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const items=[...box.children],rand=n=>(Math.random()-.5)*n,wait=ms=>new Promise(r=>setTimeout(r,ms));
const st=document.createElement('div');st.id='stamper';st.setAttribute('aria-hidden','true');
st.innerHTML='<svg viewBox="0 0 120 140" stroke="#161616" stroke-width="3" stroke-linejoin="round"><circle cx="60" cy="26" r="23" fill="#b9703d"/><path d="M48 44Q56 66 40 88H80Q64 66 72 44Z" fill="#c98a52"/><rect x="18" y="88" width="84" height="26" rx="8" fill="#8a4f2a"/><rect x="12" y="114" width="96" height="14" rx="5" fill="#d92d16"/></svg>';
const again=document.createElement('button');again.id='again';again.type='button';again.textContent='Stamp it again';box.after(again);
const scatter=()=>items.forEach(li=>{li.style.setProperty('--r',rand(28)+'deg');li.style.setProperty('--x',rand(10)+'px');li.style.setProperty('--y',rand(44)+'px')});
let busy=false;const run=async()=>{if(busy)return;busy=true;items.forEach(li=>li.classList.remove('hit'));box.classList.add('ready');scatter();box.append(st);
for(const li of [...items].sort(()=>Math.random()-.5)){const x=li.offsetLeft+li.offsetWidth/2-60,y=li.offsetTop+li.offsetHeight/2-120;
st.style.opacity=1;st.style.translate=`${x}px ${y-90}px`;await wait(330);st.style.translate=`${x}px ${y}px`;await wait(280);li.classList.add('hit');await wait(130);st.style.translate=`${x}px ${y-90}px`;await wait(200)}
st.style.opacity=0;await wait(250);st.remove();busy=false};
again.onclick=run;box.classList.add('ready');
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();run()}},{threshold:.6}).observe(box)})();
