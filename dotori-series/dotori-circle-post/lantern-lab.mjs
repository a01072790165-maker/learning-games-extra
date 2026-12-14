export function readLab(raw={}){
 const d=raw||{}, num=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
 return {compared:d.compared===true,p:num(d.p,3),roll:Math.min(1,Math.max(0,Number(d.roll)||0)),n:[8,16,32,64].includes(d.n)?d.n:8,
 hook:num(d.hook,3),hue:[0,140,205].includes(d.hue)?d.hue:0,answer:/^\d{0,4}(\.\d{0,2})?$/.test(d.answer)?d.answer:''};
}
const art=['wheel-v2','two-bands','soli-cloth','craft','lantern','lantern','harbor-lantern'];
const ink='#234b46',gold='#ffbc55',mint='#55c9b0';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const txt=(x,y,str,c='#fff6d9',size=22)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="800">${str}</text>`;
const line=(x,y,x2,y2,color='#fff',w=2)=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="${color}" stroke-width="${w}"/>`;
const disc=(x,y,r,c='url(#fabric)',border='#ffe7a6',w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${border}" stroke-width="${w}"/>`;
const button=(id,label,on=false)=>`<button type="button" data-do="${id}" class="${on?'hot':''}">${label}</button>`;
const wheel=r=>`<g id="rolling" style="cursor:grab">
 <image href="assets/circle-art/wheel.png" x="-${r}" y="-${r}" width="${2*r}" height="${2*r}" preserveAspectRatio="none"/>
 ${disc(0,0,r-2,'none','url(#brass)',4)}
 ${repeat(12,i=>`<g transform="rotate(${i*30})">${disc(0,6-r,1.7,'#fcd68b','#633f25',.8)}</g>`)}
 ${disc(0,r-7,8,'#e63c25','#fff9d4',2.5)}
 ${disc(0,0,r,'transparent','none')}</g>`;
const clothDefs=['saffron','sea','berry'].map(name=>`<pattern id="${name}" width="112" height="112" patternUnits="userSpaceOnUse"><image href="assets/circle-art/linen-${name}.png" width="112" height="112"/></pattern>`).join('');
const cloth=(x,y,r,dye='saffron')=>`<g class="linen">${disc(x,y,r,'url(#'+dye+')','#ffdfad',1.5)}${disc(x,y,r-1,'url(#folds)','none')}${disc(x,y,r-6,'none','#54260b88',2.4).replace('<circle','<circle stroke-dasharray="3 3"')}${disc(x,y,r-6,'none','#ffefc3',1.4).replace('<circle','<circle stroke-dasharray="3 3"')}</g>`;
const defs=`<defs><linearGradient id="brass" x2=".35" y2="1"><stop stop-color="#fff0c3"/><stop offset=".27" stop-color="#bd8136"/><stop offset=".46" stop-color="#ffe7a4"/><stop offset=".86" stop-color="#835527"/><stop offset="1" stop-color="#e3ba71"/></linearGradient><radialGradient id="fabric" cx="30%" cy="18%" r="86%"><stop stop-color="#ffdf8a"/><stop offset=".65" stop-color="#ee9441"/><stop offset="1" stop-color="#ce542e"/></radialGradient><radialGradient id="halo"><stop stop-color="#ffdd85" stop-opacity=".9"/><stop offset="1" stop-color="#ffb352" stop-opacity="0"/></radialGradient></defs>`;
function animate(el,ms,draw,end){
 const t=performance.now(), dur=matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms;
 function step(now){
  if(!el.isConnected||!el.closest('dialog[open]'))return;
  const u=dur?Math.max(0,Math.min(1,(now-t)/dur)):1;
  draw(u*u*(3-2*u));
  if(u===1)end();else requestAnimationFrame(step);
 }
 requestAnimationFrame(step);
}
export function mountLab(panel,state,meta,save,next,fx,replay=false){
 const d=state.lab,s=state.stage,p=d.p;
 let prompt='',picture='',controls='',explain='',after=()=>{},actions={},busy=false;
 let scope=panel;const $=sel=>scope.querySelector(sel);
 const svg=body=>`<svg viewBox="0 0 760 260" class="ll-fig" aria-label="${meta.title}">${defs}${s>=2&&s<=5?`<defs>${clothDefs}<linearGradient id="folds" x2=".88" y2=".37"><stop stop-color="#fff4d9" stop-opacity=".24"/><stop offset=".32" stop-color="#ffebbe" stop-opacity=".06"/><stop offset=".55" stop-color="#521408" stop-opacity=".14"/><stop offset=".68" stop-color="#ffefbe" stop-opacity=".15"/><stop offset="1" stop-color="#48150b" stop-opacity=".22"/></linearGradient></defs>`:''}${body}</svg>`;
 function message(m,error=false){const el=$('.ll-msg');el.textContent=m;el.classList.toggle('oops',error)}
 function update(){save();mountLab(panel,state,meta,save,next,fx)}
 function advance(){d.p++;d.answer='';fx.place();update()}
 function finish(){d.p=0;d.answer='';next()}
 function choices(list,correct,fail,ok=advance){
  controls=list.map((name,i)=>button(i,name)).join('');
  list.forEach((_,i)=>actions[i]=()=>{if(i===correct)ok();else{fx.wrong();message(fail,true)}});
 }
 function result(msg,label){
  controls=button('next',label,true);actions.next=finish;explain=msg;
 }
 function number(solution,unit,fail){
  controls=`<div class="ll-pad"><output>${d.answer||'?'}</output><b>${unit}</b>${[1,2,3,4,5,6,7,8,9,0,'.','⌫'].map(k=>button(k,k)).join('')}${button('check','확인',true)}</div>`;
  actions.check=()=>{if(d.answer&&!d.answer.endsWith('.')&&Number(d.answer)===solution)advance();else{fx.wrong();message(fail,true)}};
  for(const k of '1234567890.⌫') actions[k]=()=>{
    const v=k==='⌫'?d.answer.slice(0,-1):k==='.'&&!d.answer?'0.':d.answer+k;
    if(!/^\d{0,4}(\.\d{0,2})?$/.test(v))return;
    message('');d.answer=v;$('.ll-pad output').textContent=v||'?';save();
  };
 }
 if(s===0){
  const big=p>0,r=big?78:39,start=111,len=2*Math.PI*r;
  prompt=p===2?'두 바퀴가 구른 거리를 비교해 보세요.':'바퀴를 오른쪽으로 굴려 빨간 점이 다시 바닥에 닿게 해 보세요.';
  explain=p?'작은 바퀴는 한 바퀴에 31.4 cm를 갔어요.':'축제 등불을 실을 수레예요. 낡은 바퀴 띠의 길이를 재 주세요.';
  picture=svg(txt(167,36,'지름 '+(big?20:10)+' cm')+txt(572,36,'',gold,26).replace('<text','<text id="distance"')+
   repeat(big?66:33,i=>line(start+i*len/(big?62.8:31.4),210,start+i*len/(big?62.8:31.4),i%10?219:230,'#b9dec8'))+
   repeat(big?7:4,i=>txt(start+i*len/(big?6.28:3.14),251,i*10,'#fff',18))+
   line(start,208,635,208)+line(start,206,start,206,gold,6).replace('<path','<path id="track"')+
   '<ellipse id="shadow" cy="203" rx="'+r*.8+'" ry="5" fill="#071f1b99"/>'+wheel(r));
  const pos=t=>{
   const x=start+len*t;
   $('#shadow').setAttribute('cx',x);$('#rolling').setAttribute('transform',`translate(${x} ${208-r}) rotate(${360*t})`);
   $('#track').setAttribute('d','M111 206H'+x);
   $('#distance').textContent=((big?62.8:31.4)*t).toFixed(1)+' cm';
  };
  let grab=null;const stop=()=>{busy=true;pos(1);d.roll=1;save();animate($('.ll-fig'),390,()=>{},()=>{d.roll=0;advance()})};
  after=()=>{
   pos(p===2?1:d.roll);if(p<2&&d.roll===1){stop();return}
   if(p===2)return;
   const board=$('.ll-fig');
   board.onpointerdown=e=>{
    if(busy||grab||!e.target.closest('#rolling'))return;
    board.setPointerCapture(e.pointerId);grab={x:e.clientX,t:d.roll,id:e.pointerId};
   };
   board.onpointermove=e=>{
    if(grab?.id!==e.pointerId)return;
    d.roll=Math.min(1,Math.max(0,grab.t+(e.clientX-grab.x)/board.getScreenCTM().a/len));pos(d.roll);
   };
   board.onpointercancel=()=>{grab=null;save()};
   board.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    grab=null;if(d.roll>.985)stop();else {save();message(d.roll?'놓은 곳에서 다시 잡아 오른쪽으로 굴려 보세요.':'바퀴를 잡고 오른쪽으로 끌어 보세요.')}
   };
  };
  if(p===2)result('지름이 10 cm에서 20 cm로 늘면 구른 거리도 31.4 cm에서 62.8 cm로 늘어요.','바퀴 띠 고르기');
  else{
   controls=button('roll','한 바퀴 굴리기 →',true);
   actions.roll=()=>{if(grab)return;busy=true;const t=d.roll;animate($('.ll-fig'),Math.max(220,1200*(1-t)),u=>pos(t+(1-t)*u),stop)};
  }
 }else if(s===1){
  prompt=['원주를 지름으로 나누면 두 바퀴 모두 얼마가 될까요?','지름 8 cm인 예비 바퀴에 꼭 맞는 띠를 고르세요.','수레를 고쳤어요!'][p];
  picture=svg([10,20].map((n,i)=>`<g transform="translate(113 ${67+i*125})">${wheel(n*2.8).replace('id="rolling"','')}</g>`+txt(248,76+125*i,'지름 '+n+' cm')+line(373,56+i*125,373+n*15,56+i*125,gold,12)+txt(450,96+i*125,'원주 '+(n*3.14).toFixed(1)+' cm')).join(''));
  if(p){
   const bands=[12.56,31.4,25.12];
   picture=svg(`<g transform="translate(119 119)">${wheel(48).replace('id="rolling"','')}</g>${txt(119,209,'지름 8 cm')}${bands.map((len,i)=>{
     const y=48+i*80,selected=p===2&&i===2;
     return `<g ${p===1?'data-do="'+i+'"':''} opacity="${p===1||selected?1:.42}"><rect x="231" y="${y-33}" width="510" height="66" rx="13" fill="#0b332f" stroke="${selected?'#ffdb86':'#4c8377'}"/><rect x="246" y="${y-10}" width="${len*12}" height="20" rx="3" fill="url(#brass)"/>${txt(678,y+7,len+' cm','#fff8de',19)}</g>`
   }).join('')}`);
  }
  if(!p)choices(['3.14','6.28','31.4'],0,'작은 바퀴의 원주 31.4 cm를 지름 10 cm로 나눠 보세요.');
  else if(p===1){explain='원주율은 3.14로 계산해요. 그림 속 띠를 눌러도 돼요.';choices(['12.56 cm','31.4 cm','25.12 cm'],2,'지름 8 cm에 원주율을 곱해 보세요.')}
  else result('8 × 3.14 = 25.12 (cm)  ·  이제 등불 천을 실으러 가요.','우체국으로');
 }else if(s===2){
  prompt=['둥근 천의 넓이는 어느 범위에 들어갈까요?','지름 10 cm인 원을 자를 수 있는 가장 작은 정사각형 천을 고르세요.','한 변이 10 cm인 천을 골랐어요!'][p];
  picture=svg(`<rect x="110" y="20" width="220" height="220" fill="#76cbb744" stroke="#9ae7d0" stroke-width="3"/>${cloth(220,130,110)}<path d="M220 20L330 130L220 240L110 130Z" fill="#1c5149" stroke="white" stroke-width="2"/>${txt(220,138,'50 cm²')}${line(330,20,398,20,mint)}${txt(541,36,'큰 정사각형 100 cm²')}${line(330,130,404,130)}${txt(545,139,'작은 정사각형 50 cm²')}${txt(547,214,'둥근 천의 넓이 ? cm²',gold)}`);
  if(!p)choices(['50 cm² 미만','50 cm² 초과 100 cm² 미만','100 cm² 초과'],1,'원은 안쪽 정사각형보다 크고 바깥 정사각형보다 작아요.');
  else {
   picture=svg([8,10,12].map((v,i)=>{
    const x=143+i*237,r=v*8;
    return `<g ${p===1?'data-do="'+i+'"':''}><g class="linen"><rect x="${x-r}" y="${114-r}" width="${2*r}" height="${2*r}" rx="3" fill="url(#${['sea','saffron','berry'][i]})" stroke="#ffe4ad" stroke-width="1.5"/><rect x="${x-r+1}" y="${115-r}" width="${2*r-2}" height="${2*r-2}" fill="url(#folds)"/><rect x="${x-r+5}" y="${119-r}" width="${2*r-10}" height="${2*r-10}" rx="2" fill="none" stroke="#fff2c7" stroke-dasharray="3 3"/></g>${disc(x,114,80,'#38261412','#3a251db0',4).replace('<circle','<circle stroke-dasharray="6 4"')}${disc(x,114,80,'none','#fff',2.5).replace('<circle','<circle stroke-dasharray="6 4"')}${txt(x,244,v+' cm')}</g>`
   }).join(''));
   if(p===1){explain='점선은 잘라 낼 원이에요. 천 그림을 직접 눌러도 돼요.';choices(['8 cm','10 cm','12 cm'],1,'점선이 천 밖으로 나가지 않으면서 가장 적게 남는 천을 찾아보세요.')}
   else result('지름이 천의 한 변과 같아요. 이제 둥근 천의 넓이를 구해 볼까요?','솔이에게 가기');
  }
 }else if(s===3){
  prompt=['둥근 천을 잘라 위아래로 번갈아 붙여 보세요.','조각 수를 늘려 보세요. 가로는 어떤 길이에 가까워질까요?','세로는 원의 어떤 길이에 가까워질까요?','원의 넓이를 구할 수 있어요!'][p];
  const n=d.n,a=Math.PI/n,r=105,h=r*Math.cos(a),w=r*Math.sin(a);
  const parts=repeat(n,i=>`<g class="slice"><path d="M0 0L-${w} -${h}A105 105 0 0 1 ${w} -${h}Z" fill="${i%2?'url(#sea)':'url(#saffron)'}" stroke="#154c46" stroke-width=".8"/><path d="M-${w} -${h}A105 105 0 0 1 ${w} -${h}" fill="none" stroke="${i%2?'#b6ffe5':'#fff2bc'}" stroke-width="4"/></g>`);
  picture=svg(disc(145,126,r,'#133e39','#76b39f',2)+line(145,126,250,126,mint,3)+txt(146,252,'반지름 5 cm')+parts+
   `<g id="measure">${line(335,47,335+n*w,47,gold,4)}${txt(501,32,p>=2?'원주의 절반':'가로',gold)}${line(705,128-h/2,705,128+h/2,mint,4)}${txt(710,218,p===3?'반지름':'세로',mint)}</g>`);
  function draw(u){
   $('#measure').style.opacity=u;
   $('.ll-fig').querySelectorAll('.slice').forEach((g,i)=>{
    const ang=i*360/n,turn=((i%2*180-ang+540)%360)-180;
    g.setAttribute('transform',`translate(${145+(190+i*w)*u} ${126+(2+(i%2?-1:1)*h/2)*u}) rotate(${ang+turn*u})`);
   });
  }
  after=()=>{if(!replay){draw(p?1:0);return}draw(0);animate($('.ll-fig'),650,draw,()=>{})};
  if(!p){
   controls=button('spread','8조각 펼치기',true);
   actions.spread=()=>{busy=true;animate($('.ll-fig'),1050,draw,advance)};
  }else if(p<3){
   if(p===1&&n===8&&!d.compared){
    prompt='조각을 더 잘게 나누면 어떤 모양에 가까워질까요?';
    explain='16등분, 32등분, 64등분 중 하나를 눌러 보세요.';
   }else if(p===1)choices(['지름','원주의 절반','원주'],1,'위쪽에 모인 곡선이 원 전체에서 얼마인지 살펴보세요.');
   else choices(['반지름','지름','원주'],0,'부채꼴의 곧은 변을 원에서 찾아보세요.');
   controls='<div class="counts">'+[8,16,32,64].map(k=>button('n'+k,k+'등분',k===n)).join('')+'</div>'+controls;
   for(const k of [8,16,32,64])actions['n'+k]=()=>{d.n=k;if(k>8)d.compared=true;save();mountLab(panel,state,meta,save,next,fx,true)};
  }else result('원주의 절반 × 반지름 = 반지름 × 반지름 × 원주율','등불 만들기');
 }else if(s===4||s===5){
  const hole=s===5,r=!hole&&!p?3:5,R=r*22;
  prompt=hole?['가운데를 반지름 2 cm인 원으로 오려 내세요.','창을 오려 낸 뒤 남은 천의 넓이는 몇 cm²일까요?','등불을 포장했어요!'][p]:['작은 등불에 두를 띠의 길이는 몇 cm일까요?','큰 등불을 덮을 둥근 천의 넓이는 몇 cm²일까요?','두 등불의 재료가 준비됐어요!'][p];
  picture=svg(cloth(220,130,R,!hole&&!p?'sea':'saffron')+
  (hole?disc(220,130,44,p?'#123e38':'url(#saffron)','#fff',3).replace('<circle','<circle id="cutout" stroke-dasharray="6 4"'):'')+
  line(220,130,220,130-R,ink,3)+disc(220,130,4,'white',ink,2)+
  txt(516,64,'반지름 '+r+' cm',gold,27)+txt(516,123,hole?'오리기 전 78.5 cm²':p?'둥근 천 한 장':'테두리 한 바퀴')+
  (hole?line(220,130,264,130)+txt(516,166,'창의 반지름 2 cm'):'')+txt(516,218,'원주율 3.14',mint));
  if(hole&&!p){
    controls=button('cut','창 오리기',true);actions.cut=advance;after=()=>$('#cutout').dataset.do='cut';
  }else if(p<2){
   number(hole?65.94:p?78.5:18.84,p?'cm²':'cm',hole?'78.5에서 작은 원의 넓이(2 × 2 × 3.14)를 빼 보세요.':p?'반지름 5 cm를 두 번 곱하고 원주율을 곱하세요.':'반지름이 3 cm이면 지름은 6 cm예요.');
  }else result(hole?'78.5 − 12.56 = 65.94 (cm²)':'작은 등불의 띠는 18.84 cm, 큰 등불의 천은 78.5 cm²예요.',hole?'선착장으로':'창을 내러 가기');
 }
 panel.innerHTML=`<section class="llab">
 <div class="ll-head" style="--scene:url('assets/circle-art/story-${art[s]}.jpg')"><small>${meta.place}　·　${s+1} / 7</small><h2 id="panelTitle">${meta.title}</h2></div>
 <div class="ll-main"><h3>${prompt}</h3><div class="ll-board ${s===6?'harbour':''}">${picture}</div>
 <div class="ll-msg" role="status">${explain}</div><div class="ll-actions">${controls}</div></div></section>`;
 const root=$('.llab');scope=root;root.style.webkitTapHighlightColor='transparent';
 let down;
 root.onpointerdown=e=>{down=e.target.closest('[data-do]')};
 root.onpointerup=e=>{if(e.pointerType==='touch'&&down&&down===document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-do]')){e.preventDefault();if(!busy)actions[down.dataset.do]?.();down=null}};
 root.onclick=e=>{if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;dispatch(e)};
 function dispatch(e){const el=e.target.closest('[data-do]');if(!busy&&el)actions[el.dataset.do]?.()};
 root.onkeydown=e=>{
  if(e.target.closest('g[data-do]')&&['Enter',' '].includes(e.key)){e.preventDefault();actions[e.target.closest('g').dataset.do]()}
 };
 after();panel.closest('dialog').scrollTop=0;
}



