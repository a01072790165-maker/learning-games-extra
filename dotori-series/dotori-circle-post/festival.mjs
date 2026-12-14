const colors=[
 ['노을빛','#ffac45','#ed612d','#813119','#ffe5a0'],
 ['풀빛','#90ebad','#25ab88','#105449','#cdffbc'],
 ['별빛','#9edfff','#608ee8','#342f89','#e0f7ff']
];
const hooks=[[464,39],[647,37],[830,19]];
const pier=[[454,190,26],[549,186,31],[657,181,37],[782,176,45]];
const buttons=(key,label)=>`<button type="button" data-do="${key}">${label}</button>`;
const lamp=`<svg viewBox="-110 -5 220 250" aria-hidden="true">
<defs>
 <radialGradient id="silk" cx=".4" cy=".35" r=".68">
 <stop stop-color="var(--flare)"/><stop offset=".46" stop-color="var(--light)"/><stop offset=".8" stop-color="var(--tone)"/><stop offset="1" stop-color="var(--edge)"/></radialGradient>
 <linearGradient id="trim"><stop stop-color="#431f15"/><stop offset=".14" stop-color="#c4853c"/><stop offset=".33" stop-color="#fff3af"/><stop offset=".56" stop-color="#b7742b"/><stop offset=".85" stop-color="#774523"/><stop offset="1" stop-color="#ffce79"/></linearGradient>
 <pattern id="thread" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 1H7M1 0V7M5 0V7" stroke="#fff6b1" stroke-opacity=".4" stroke-width=".9"/><path d="M0 5H7" stroke="#451608" stroke-opacity=".28"/></pattern>
 <radialGradient id="wick"><stop stop-color="#fff"/><stop offset=".6" stop-color="#fff8bf"/><stop offset="1" stop-color="#ffc452"/></radialGradient>
</defs>
<path d="M-22 37Q0 -24 22 37" stroke="url(#trim)" fill="none" stroke-width="5"/>
<g transform="translate(0 104)">
 <circle r="76" fill="url(#silk)" stroke="var(--edge)" stroke-width="3"/>
 <circle r="76" fill="url(#thread)"/>
 <g fill="none" stroke="#4b2115" stroke-opacity=".42" stroke-width="2.7"><ellipse rx="59" ry="76"/><ellipse rx="31" ry="76"/></g>
 <circle r="69" fill="none" stroke="#fff4b1" stroke-width="1.8" stroke-dasharray="4 4"/>
 <circle r="33" fill="url(#trim)"/><circle r="29" fill="#66391a"/>
 <circle r="27" fill="var(--edge)"/><circle class="wick" r="27" fill="url(#wick)"/>
 <path d="M0 -19Q3 -3 16 0Q3 3 0 19Q-3 3 -16 0Q-3 -3 0 -19" fill="#ffe992"/>
</g>
<g fill="url(#trim)" stroke="#5c3115" stroke-width="1.4">
<rect x="-30" y="26" width="60" height="12" rx="4"/><rect x="-28" y="170" width="56" height="11" rx="4"/>
<path d="M-3 180H3V197H-3Z"/><circle cy="194" r="7"/></g>
<path d="M-5 200L-10 232Q0 237 10 232L5 200Z" fill="var(--tone)"/>
<path d="M-5 204H5M-3 208L-5 231M2 208L3 232" stroke="#ffd684" stroke-width="1.8"/></svg>`;

export function mountHarbor(panel,state,save,next,fx){
 const d=state.lab;
 panel.innerHTML=`<section class="llab festival">
 <div class="ll-head" style="--scene:url('assets/circle-art/story-harbor-lantern.jpg')"><small>바다 선착장　·　7 / 7</small><h2 id="panelTitle">등불 축제</h2></div>
 <div class="ll-main"><h3 aria-live="polite"></h3>
 <div class="quay">
 <div class="sea"></div><div class="dusk"></div>
 ${pier.map(([x,y,r],i)=>`<i class="beacon" style="left:${x/9.6}%;top:${(y+166)/5.26}%;width:${r*2/9.6}%"></i>`).join('')}
 <div class="stars">${Array.from({length:32},(_,i)=>`<i style="left:${i*37%99}%;top:${(i*73)%37}%;animation-delay:-${i*.3}s"></i>`).join('')}</div>
 <svg class="line" viewBox="0 0 960 526"><path d="M0 0Q570 90 960 0" fill="none" stroke="#6d4322" stroke-width="8"/><path d="M0 0Q570 90 960 0" fill="none" stroke="#e6b466" stroke-width="5" stroke-dasharray="3 1"/></svg>
 ${hooks.map(([x,y],i)=>`<button data-do="hook${i}" aria-label="${['왼쪽','가운데','오른쪽'][i]} 고리" style="left:${x/9.6}%;top:${y/5.26}%"><span>＋</span></button>`).join('')}
 <div class="silk-lamp">${lamp}</div>
 </div><div class="ll-actions"></div></div></section>`;
 const root=panel.firstElementChild,actions=root.querySelector('.ll-actions'),hero=root.querySelector('.silk-lamp');
 const heading=root.querySelector('h3');
 function show(){
  const k=[0,140,205].indexOf(d.hue),palette=colors[k];
  ['--light','--tone','--edge','--flare'].forEach((v,i)=>hero.style.setProperty(v,palette[i+1]));
  const [x,y]=hooks[(state.stage===7?d.hook:d.p)-1]||[225,25];
  hero.style.left=x/9.6+'%';hero.style.top=y/5.26+'%';
  root.querySelectorAll('.quay button').forEach((b,i)=>{b.hidden=state.stage===7||d.p===i+1});
  root.querySelectorAll('.ll-actions button').forEach((b,i)=>{
   if(i===3)b.disabled=!d.p;else b.setAttribute('aria-pressed',i===k);
  });
  heading.textContent=d.p?'다른 고리로 옮겨도 돼요. 다 골랐으면 불을 켜세요.':'색을 고른 뒤 등불을 걸 곳의 ＋를 누르세요.';
 }
 if(state.stage===6){
  actions.innerHTML=colors.map(([label,c],i)=>buttons('h'+[0,140,205][i],`<i style="background:${c}"></i>${label}`)).join('')+buttons('light','축제 불 켜기');
  let pressed;
  function act(b){
   if(!b||b.disabled||b.hidden||state.stage!==6)return;
   const key=b.dataset.do;
   if(key==='light'){d.hook=d.p;d.p=0;next();return}
   if(key.startsWith('hook')){d.p=Number(key.slice(-1))+1;fx.place()}
   else{d.hue=Number(key.slice(1));fx.select()}
   show();save();
  }
  root.onpointerdown=e=>{if(e.isPrimary)pressed=e.target.closest('button')};
  root.onpointerup=e=>{
   if(e.pointerType==='touch'&&e.isPrimary&&pressed===document.elementFromPoint(e.clientX,e.clientY)?.closest('button')){
    e.preventDefault();act(pressed);pressed=null;
   }
  };
  root.onclick=e=>{if(e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents)act(e.target.closest('button'))};
 }
 show();
 panel.closest('dialog').scrollTop=0;
}
export function celebrate(panel,state,replay,reset,leave,makeButton){
 if(!panel.querySelector('.festival'))mountHarbor(panel,state);
 const root=panel.firstElementChild;
 root.onpointerup=root.onpointerdown=root.onclick=null;
 root.classList.add('finished');
 root.querySelectorAll('.quay button').forEach(b=>b.hidden=true);
 const actions=root.querySelector('.ll-actions');
 actions.replaceChildren(makeButton('다시 켜기',replay),makeButton('처음부터',reset),makeButton('선착장 산책하기',leave,{primary:true}));
 root.querySelector('small').textContent='바다 선착장　·　배달 완료';
 root.querySelector('h2').textContent='등불 축제';
 const note=document.createElement('details');
 note.innerHTML='<summary>배달 엽서 보기</summary><p>수레바퀴에 감은 띠　8 × 3.14 = 25.12 cm</p><p>창을 오려 낸 뒤 남은 천　78.5 − 12.56 = 65.94 cm²</p>';
 root.querySelector('.ll-main').append(note);
}
export function illuminate(panel,d){
 const root=panel.querySelector('.festival');
 if(!root)return [];
 const lights=[...root.querySelectorAll('.beacon')];
 const x=(hooks[d.hook-1]||hooks[1])[0];
 const sorted=lights.map((el,i)=>({el,distance:Math.abs(pier[i][0]-x)})).sort((a,b)=>a.distance-b.distance);
 root.classList.remove('shining');
 lights.forEach(el=>el.classList.remove('lit'));
 root.querySelector('h3').textContent=colors[[0,140,205].indexOf(d.hue)][0]+' 등불에서 선착장으로 불빛이 번져요.';
 void root.offsetWidth;
 root.classList.add('shining');
 return sorted.map(item=>item.el);
}

