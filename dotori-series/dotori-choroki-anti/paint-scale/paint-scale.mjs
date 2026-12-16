import {PAINT_SCALE_SPOT} from './landscape-props.mjs';
import {button as baseButton, make} from './choroki.mjs';

const TOTAL_HUND = 120;      // 1.20 kg = 1200 g
const ORDER_HUND = 35;       // 0.35 kg = 350 g
const REMAIN_HUND = 85;      // 0.85 kg = 850 g
const MIX_RED_HUND = 34;     // 0.34 kg
const MIX_BLUE_HUND = 27;    // 0.27 kg
const MIX_SUM_HUND = 61;     // 0.61 kg
const FINE_THOUS = 126;      // 0.126 kg = 126 g
const DRAG_THRESHOLD_PX = 8;

const hund = ([o, t, h]) => o * 100 + t * 10 + h;
const fmtKg = hd => (hd / 100).toFixed(2) + ' kg';

const inRect = (x, y, r) => !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;

// Self-check on module load (integer place-value invariant)
console.assert(ORDER_HUND + REMAIN_HUND === TOTAL_HUND, '물감 총량 보존 검산 실패');
console.assert(MIX_RED_HUND + MIX_BLUE_HUND === MIX_SUM_HUND, '혼합 물감 합산 검산 실패');

function validTriple(v) {
  return Array.isArray(v) && v.length === 3 && v.every(n => Number.isInteger(n) && n >= 0 && n <= 120);
}

// Draw the same paint pot on the workbench and the saved exhibit.
function paintPot(x, {currentHund, maxHund=120, targetHund=null, color='#2f7fe3', brush=false}) {
  x.save();
  x.lineCap='round';x.lineJoin='round';
  const grad=(a,b,...stops)=>{
    const g=x.createLinearGradient(a,0,b,0);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
  };
  const ink=(path,fill,line,w=1.5)=>{
    const p=typeof path==='string'?new Path2D(path):path;
    if(fill){x.fillStyle=fill;x.fill(p)}
    if(line){x.lineWidth=w;x.strokeStyle=line;x.stroke(p)}
  };
  const oval=(a,b,r,h,...args)=>{const p=new Path2D();p.ellipse(a,b,r,h,0,0,Math.PI*2);ink(p,...args)};
  const box=(a,b,w,h,r,...args)=>{const p=new Path2D();p.roundRect(a,b,w,h,r);ink(p,...args)};
  const edge='#604634',gold=grad(21,157,'#8e532b','#ffd68a','#fff1bc','#d49549','#945022');
  const rim=grad(32,148,'#655343','#ecdcba','#fffbe6','#c2ac86','#755d46');
  oval(90,153,80,7,'#6241242b');
  box(22,133,136,20,8,grad(22,158,'#914822','#da8748','#eca763','#b25b2b'),edge,2);
  box(17,127,146,10,5,gold,edge,2);
  ink('M26 130H152',null,'#fff4c3',2);
  box(66,136,48,16,6,'#fff2cc',edge);
  for(let j=0;j<7;j++)ink('M'+(75+j*5)+' 139v'+(j%3?2:4),null,edge,1);
  ink('M90 149L'+(78+24*currentHund/maxHund)+' 141',null,'#ac4226',2.6);
  oval(90,149,2,2,edge);
  ink('M33 67Q15 11 90 11Q165 11 147 67',null,edge,5);
  ink('M33 67Q15 11 90 11Q165 11 147 67',null,'#debd85',2);
  box(65,5,50,12,6,'#aa612d',edge,2);ink('M71 8H108',null,'#f7b967',2);
  if(brush){
    x.save();x.translate(141,81);x.rotate(.36);
    box(-4,-38,8,86,4,'#dc923c',edge,1.7);
    ink('M-7 -46 Q-14 -55 0 -78 Q12 -64 7 -46Z','#92502d',edge,1.7);
    ink('M-7 -61L0 -78Q7 -69 8 -60L2 -63L-1 -58Z',color,edge,1);
    box(-7,-48,14,18,2,grad(-7,7,'#817669','#fff6d8','#8d8375'),edge);
    x.restore();
  }
  const pail=new Path2D('M34 41H146L139 119Q138 130 90 130Q42 130 41 119Z');
  ink(pail,grad(34,146,'#c5d0cd','#fffdf0','#f8f2dd','#d4e1de','#b6c6be'),edge,2.5);
  const y=n=>121-78*n/maxHund;
  x.save();x.clip(pail);
  if(currentHund){
    const top=y(currentHund);
    box(34,top,112,92,0,color);
    oval(90,top,56,Math.min(6,121-top),color);
    oval(90,top,56,Math.min(6,121-top),'#ffffff50');
    ink('M63 '+top+'q12 -3 23 -2',null,'#ffffffa8',2.6);
  }
  box(33,37,114,96,0,grad(34,146,'#34281850','#ffffff23','#ffffff00','#2e243800','#2e243849'));
  ink('M51 58L55 111',null,'#ffffff94',5);
  for(let n=0;n<=maxHund;n+=5)ink('M132 '+y(n)+'h'+(n%10?-6:-12),null,'#364a54',1.6);
  if(targetHund!==null){
    const line='M35 '+y(targetHund)+'H145';
    ink(line,null,'#fffce4',5);x.setLineDash([7,4]);ink(line,null,'#c4520d',3);x.setLineDash([]);
  }
  x.restore();
  oval(90,40,59,10,rim,edge,2);
  oval(90,39,53,6,currentHund===maxHund?color:'#827565',edge,1);
  ink('M34 42Q89 56 146 42',null,'#fff7d4',2);
  if(brush)ink('M61 45Q66 39 78 43Q86 50 97 46Q105 48 101 56Q95 60 94 54Q89 49 82 53L81 65C81 76 70 75 71 64L71 55Q70 51 65 53Q58 53 61 45Z',color,'#482f364f',1);
  for(const z of [35,145])oval(z,60,5,6,gold,edge,1.5);
  x.restore();
}
function renderPot(opts){
  const pot=make('canvas','paint-pot');pot.width=540;pot.height=480;
  pot.setAttribute('aria-hidden','true');
  const x=pot.getContext('2d');x.scale(3,3);paintPot(x,opts);return pot;
}

function answers(ui, labels, correct, current, change, hint, success) {
  const row = make('div','options');
  ui.controls.replaceChildren(row);
  function select(value, restore=false) {
    const ok=value===correct;
    Array.from(row.children).forEach(b=>{
      b.setAttribute('aria-pressed',String(b.textContent===value));
      b.classList.toggle('wrong', !ok && b.textContent===value);
    });
    if(!restore) change(value);
    if(ok) ui.done(success);
    else ui.say(hint(value));
  }
  for(const label of labels) row.append(baseButton(label,()=>select(label)));
  if(current === correct) select(current,true);
}
function ruler(ui,fine){
  const box=make('div','scale-card');
  const ruler=make('div','graduations');
  const point=fine?6:5;
  for(let i=0;i<=10;i++){
    const tick=make('div','tick'+(i===point?' focus-tick':''));
    tick.style.left=(10*i)+'%';
    if(i===0||i===10||i===point){
      tick.append(make('b','',i===point?(fine?'?':'0.35 kg'):fine?(i?'0.130 kg':'0.120 kg'):(i?'0.40 kg':'0.30 kg')));
      tick.append(make('strong','',i===point?(fine?'6칸':'?'):(fine?(i?'10칸':'0칸'):(i?'400 g':'300 g'))));
    }
    ruler.append(tick);
  }
  ruler.style.setProperty('--mark',point*10+'%');
  box.append(make('p','',fine?'작은 눈금 한 칸은 0.001 kg이에요.':'작은 눈금 한 칸은 10 g이에요.'),ruler);
  ui.stage.append(box);
}
function unitStep(ui){
  ruler(ui,false);
  ui.say('300 g과 400 g의 한가운데는 몇 g일까요?');
  answers(ui,['300 g','350 g','400 g'],'350 g',ui.saved.done&&ui.saved.grams===350?'350 g':null,
    value=>ui.keep({grams:parseInt(value),orderUnit:'kg',done:false}),
    v=>v==='300 g'?'300 g에서 오른쪽으로 다섯 칸 가 보세요. 한 칸은 10 g이에요.':'400 g에서 왼쪽으로 다섯 칸 가 보세요. 한 칸은 10 g이에요.',
    '맞아요! 0.35 kg은 350 g이에요.');
}
function weighStep(ui){
  const draft = validTriple(ui.saved.left)&&validTriple(ui.saved.right)&&hund(ui.saved.left)+hund(ui.saved.right)===120;
  let amount=draft?hund(ui.saved.right):0;
  let activeDrag=null,suppressPointerClickUntil=0;
  const wrap=make('div','pour');
  const leftPanEl=make('div','well'),rightPanEl=make('div','well blue');
  wrap.append(leftPanEl,rightPanEl);
  ui.stage.append(wrap);
  const question=ui.stage.parentElement.querySelector('h2');
  const original=question.textContent;
  const parts=n=>[Math.floor(n/100),Math.floor(n%100/10),n%10];
  function store(remainPick=null){
    ui.keep({left:parts(120-amount),right:parts(amount),remainPick,done:false,checked:false});
  }
  function moveToOrder(idx){transfer([10,5,1][idx])}
  function moveToWarehouse(idx){transfer(-[10,5,1][idx])}
  function transfer(delta){
    if(amount+delta<0||amount+delta>120){ui.say('옮길 물감이 부족해요. 더 작은 양을 골라 보세요.');return}
    amount+=delta; store(); render();
  }
  function cleanupDragVisuals() {
    if (!activeDrag) return;
    activeDrag.ghostEl?.remove();
    activeDrag.ghostEl = null;
    activeDrag.sourceEl?.classList.remove('grabbed');
    leftPanEl?.classList.remove('drop-target', 'drop-ready');
    rightPanEl?.classList.remove('drop-target', 'drop-ready');
  }

  function cancelActiveDrag(announce = false) {
    if (!activeDrag || activeDrag.settled) return;
    activeDrag.settled = true;
    if (activeDrag.markSuppressed) activeDrag.markSuppressed();
    try {
      if (activeDrag.sourceEl?.hasPointerCapture?.(activeDrag.pointerId)) {
        activeDrag.sourceEl.releasePointerCapture(activeDrag.pointerId);
      }
    } catch {}
    cleanupDragVisuals();
    activeDrag = null;
    if (announce) {
      ui.say("물감을 옮기지 않았어요.");
    }
  }

  const onWindowBlur = () => cancelActiveDrag(true);
  window.addEventListener('blur', onWindowBlur);
  document.getElementById('dialog')?.addEventListener('close', () => {
    cancelActiveDrag(false);
    window.removeEventListener('blur', onWindowBlur);
  }, { once: true });

  function attachWeightInteractions(b, sp, isOrder) {
    const markSuppressed = () => { suppressPointerClickUntil = performance.now() + 350; };

    b.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activeDrag !== null) return; // Ignore secondary fingers while one weight is held
      e.preventDefault();
      activeDrag = {
        pointerId: e.pointerId,
        fromOrder: isOrder,
        idx: sp.idx,
        label: sp.label,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        settled: false,
        sourceEl: b,
        ghostEl: null,
        targetRect: null,
        overTarget: false,
        markSuppressed
      };
      try { b.setPointerCapture(e.pointerId); } catch {}
      b.classList.add('grabbed');
    });

    b.addEventListener('pointermove', e => {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId || activeDrag.settled) return;
      const dist = Math.hypot(e.clientX - activeDrag.startX, e.clientY - activeDrag.startY);
      const targetPan = activeDrag.fromOrder ? leftPanEl : rightPanEl;
      if (!activeDrag.moved && dist >= DRAG_THRESHOLD_PX) {
        activeDrag.moved = true;
        activeDrag.targetRect = targetPan?.getBoundingClientRect() || null;
        const ghost = make('div', 'ps-drag-ghost', activeDrag.label);
        (document.getElementById('dialog') || document.body).append(ghost);
        activeDrag.ghostEl = ghost;
        targetPan?.classList.add('drop-target');
      }
      if (activeDrag.moved && activeDrag.ghostEl) {
        activeDrag.ghostEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -68%) scale(1.08)`;
        const overTarget = inRect(e.clientX, e.clientY, activeDrag.targetRect);
        if (overTarget !== activeDrag.overTarget) {
          activeDrag.overTarget = overTarget;
          targetPan?.classList.toggle('drop-ready', overTarget);
        }
      }
    });

    b.addEventListener('pointerup', e => {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId || activeDrag.settled) return;
      const drag = activeDrag;
      drag.settled = true;
      markSuppressed();
      try {
        if (b.hasPointerCapture?.(e.pointerId)) b.releasePointerCapture(e.pointerId);
      } catch {}
      const targetPan = drag.fromOrder ? leftPanEl : rightPanEl;
      const targetRect = drag.targetRect || targetPan?.getBoundingClientRect();
      cleanupDragVisuals();
      activeDrag = null;

      if (!drag.moved) {
        if (drag.fromOrder) moveToWarehouse(drag.idx, 'tap');
        else moveToOrder(drag.idx, 'tap');
        return;
      }

      if (inRect(e.clientX, e.clientY, targetRect)) {
        if (drag.fromOrder) moveToWarehouse(drag.idx, 'drag');
        else moveToOrder(drag.idx, 'drag');
      } else {
        ui.say("통 밖에 놓았어요. 버튼을 눌러도 옮길 수 있어요.");
      }
    });

    b.addEventListener('pointercancel', e => {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
      cancelActiveDrag(true);
    });

    b.addEventListener('lostpointercapture', e => {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId || activeDrag.settled) return;
      cancelActiveDrag(true);
    });

    b.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        markSuppressed();
        if (isOrder) moveToWarehouse(sp.idx, 'key');
        else moveToOrder(sp.idx, 'key');
      }
    });

    b.addEventListener('click', e => {
      if (e.detail > 0 || performance.now() <= suppressPointerClickUntil) {
        e.preventDefault();
        return;
      }
      if (isOrder) moveToWarehouse(sp.idx, 'key');
      else moveToOrder(sp.idx, 'key');
    });
  }


  function render(){
    cancelActiveDrag();
    const ready=amount===35;
    question.textContent=ready?'큰 통에 물감이 얼마나 남았나요?':original;
    ui.controls.replaceChildren();
    for(const [i,pan] of [leftPanEl,rightPanEl].entries()){
      const n=i?amount:120-amount;
      const tub=renderPot({brush:!i,currentHund:n,maxHund:120,targetHund:i?35:null});
      pan.replaceChildren(make('b','',i?'주문 통':'큰 통'),tub,make('strong','',i?fmtKg(amount):'처음 1.20 kg'));
    }
    if(ready){
      leftPanEl.lastChild.textContent='1.20 − 0.35 = ?';
      ui.say('먼저 0.30 kg을 빼면 0.90 kg이에요. 여기서 0.05 kg을 더 빼 보세요.');
      answers(ui,['0.75 kg','0.85 kg','0.95 kg'],'0.85 kg',ui.saved.done&&ui.saved.remainPick,
       v=>store(v),v=>v==='0.95 kg'?'0.90 kg보다 적게 남아요. 90에서 5를 빼 보세요.':'0.90에서 0.01씩 다섯 번만 빼 보세요.',
       '1.20 kg에서 0.35 kg을 덜면 0.85 kg이 남아요.');
      return;
    }
    const row=make('div','options');
    const over=amount>35;
    for(const [idx,n] of [10,5,1].entries()){
      const label=fmtKg(n)+(over?' 돌려놓기':' 덜기');
      const b=baseButton(label,()=>{});
      b.style.touchAction='none';
      attachWeightInteractions(b,{idx,label},over);
      row.append(b);
    }
    const undo=baseButton('처음부터',()=>{amount=0;store();render()});
    undo.disabled=!amount;
    row.append(undo);
    ui.controls.append(row);
    ui.say(over?'주문보다 '+fmtKg(amount-35)+' 많아요. 큰 통에 돌려놓으세요.':'버튼을 눌러 주황색 선까지 채워 보세요. '+fmtKg(35-amount)+' 더 필요해요.');
  }
  render();
}
function mixStep(ui){
  let {redIn=false,blueIn=false}=ui.saved;
  const wrap=make('div','blend');
  ui.stage.append(wrap);
  function render(){
    const both=redIn&&blueIn;
    wrap.replaceChildren();
    for(const [i,label] of ['빨간 물감 0.34 kg','파란 물감 0.27 kg'].entries()){
      const inside=i?blueIn:redIn;
      const b=baseButton(label,()=>{
        if(i)blueIn=!blueIn;else redIn=!redIn;
        ui.keep({redIn,blueIn,bundled:false,answer:null,done:false});render();
      });
      b.className='jar';
      b.setAttribute('aria-pressed',String(inside));
      b.prepend(renderPot({brush:true,currentHund:inside?0:i?27:34,maxHund:70,color:i?'#3479ce':'#e55151'}));
      b.append(make('span','',inside?'다시 담기':'붓기'));
      wrap.append(b);
    }
    const mix=make('div','mixed');
    mix.append(renderPot({currentHund:(redIn?34:0)+(blueIn?27:0),maxHund:70,color:both?'#8b59c4':redIn?'#e55151':'#3479ce'}),make('b','',both?'보라색 물감':'섞는 통'));
    wrap.append(mix);
    ui.controls.replaceChildren();
    if(!both){ui.say(redIn?'파란 물감도 부어 보세요.':blueIn?'빨간 물감도 부어 보세요.':'빨간 물감과 파란 물감을 각각 눌러 섞어 보세요.');return}
    ui.say('0.34에 0.20을 더하면 0.54예요. 0.07을 더하면 얼마일까요?');
    answers(ui,['0.51 kg','0.60 kg','0.61 kg'],'0.61 kg',ui.saved.done&&ui.saved.answer,
      answer=>{
        ui.keep({redIn,blueIn,answer,done:false});
        const visual=mix.querySelector('.carry');
        if(answer==='0.51 kg'&&!visual){
          const tiles=make('div','carry');
          for(let i=0;i<11;i++)tiles.append(make('i'));
          tiles.setAttribute('role','img');
          tiles.setAttribute('aria-label','빨간 네 칸과 파란 일곱 칸을 모으면 열 칸과 한 칸이에요.');
          mix.prepend(tiles);mix.lastChild.textContent='열 칸과 한 칸';
        }else if(visual){visual.remove();mix.lastChild.textContent='보라색 물감';}
      },
      v=>v==='0.51 kg'?'0.01이 11개예요. 열 칸을 묶으면 0.1이 되고 한 칸이 남아요.':'0.54에 0.06을 더하면 0.60이에요. 아직 0.01이 남았어요.',
      '0.34 kg + 0.27 kg = 0.61 kg이에요.');
  }
  render();
}
function fineScaleStep(ui){
  ruler(ui,true);
  ui.say('0.120에서 오른쪽으로 여섯 칸 가 보세요.');
  answers(ui,['0.124 kg','0.126 kg','0.128 kg'],'0.126 kg',ui.saved.done&&ui.saved.answer,
    answer=>ui.keep({answer,done:false}),v=>v==='0.124 kg'?'네 칸까지 왔어요. 오른쪽으로 두 칸 더 가 보세요.':'여덟 칸까지 갔어요. 왼쪽으로 두 칸 돌아오세요.',
    '0.120 kg에서 0.001 kg씩 여섯 칸 가면 0.126 kg이에요.');
}

function result(work) {
  const w0 = work[0] || {}, w1 = work[1] || {}, w2 = work[2] || {}, w3 = work[3] || {};
  const left = validTriple(w1.left) ? w1.left : null;
  const right = validTriple(w1.right) ? w1.right : null;
  if (!left || !right) return null;
  return {
    grams: w0.grams,
    unit: w0.orderUnit,
    orderHund: hund(right),
    remainHund: hund(left),
    orderPieces: right,
    remainPieces: left,
    remainPick: w1.remainPick,
    mixHund: w2.redIn && w2.blueIn && w2.answer === '0.61 kg' ? MIX_SUM_HUND : 0,
    fineThousandths: w3.answer === '0.126 kg' ? FINE_THOUS : 0
  };
}

function check(r) {
  return !!r
    && r.grams === 350
    && r.unit === 'kg'
    && r.orderHund === ORDER_HUND
    && r.remainHund === REMAIN_HUND
    && r.orderHund + r.remainHund === TOTAL_HUND
    && r.remainPick === '0.85 kg'
    && r.mixHund === MIX_SUM_HUND
    && r.fineThousandths === FINE_THOUS;
}

// Draws the signboard & card from the student's actual measured amounts (0.35 kg, 0.85 kg, 0.61 kg, 0.126 kg).
function draw(r) {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 460;
  const x = c.getContext('2d');

  const paper = x.createLinearGradient(0, 0, 130, c.height);
  paper.addColorStop(0, '#fff7e7');
  paper.addColorStop(1, '#ead3ae');
  x.fillStyle = paper;
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#835837';
  x.lineWidth = 10;
  x.strokeRect(8, 8, c.width - 16, c.height - 16);
  x.strokeStyle = '#ddbb8b';
  x.lineWidth = 2;
  x.strokeRect(15, 15, c.width - 30, c.height - 30);

  x.fillStyle = '#2d5341';
  x.font = 'bold 28px "Malgun Gothic", sans-serif';
  x.textAlign = 'center';

  x.textAlign='center';x.fillStyle='#374a39';x.font='bold 42px sans-serif';
  x.fillText('동동이의 물감 저울',360,66);
  for(const [i,n] of [r.orderHund,r.remainHund,r.mixHund].entries()){
    const cx=132+i*228;
    x.save();x.translate(cx-108,90);x.scale(1.2,1.2);
    paintPot(x,{currentHund:n,color:i===2?'#8655be':'#2f7fe3',brush:i===1});
    x.restore();
    x.fillStyle='#513f30';x.font='bold 34px sans-serif';
    x.fillText(['주문한 양','남은 양','섞은 양'][i],cx,331);
    x.font='bold 41px sans-serif';x.fillStyle=i===2?'#613e87':'#224f7a';
    x.fillText(fmtKg(n),cx,393);
  }
  return {
    face: c,
    card: c,
    ratios: {
      order: r.orderHund / 120,
      remain: r.remainHund / 120,
      mix: r.mixHund / 120
    }
  };
}

export default {
  key: 'dotori-choroki-paint-scale:v1',
  unit: '4-2 소수의 덧셈과 뺄셈',
  title: '동동이의 물감 저울',
  resident: '동동이',
  portrait: 'assets/badge-dongdong.webp',
  home: 'r1',
  homeName: '동동이의 물감방 앞',
  homeApproach: [2.9, 2.4],
  workApproach: [1.1, 0],
  object: '빈 물감 주문 통과 창고 통',
  risk: '1.20 kg 창고 통에서 파란 물감 0.35 kg(350 g)을 정확히 덜어야 해요.',
  objectArt: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true"><rect x="16" y="24" width="38" height="68" rx="6" fill="#edf5fc" stroke="#4d6b88" stroke-width="3"/><rect x="19" y="42" width="32" height="47" rx="4" fill="#3a86e8"/><rect x="66" y="34" width="38" height="58" rx="6" fill="#edf5fc" stroke="#4d6b88" stroke-width="3"/><line x1="63" y1="68" x2="107" y2="68" stroke="#d86b1c" stroke-width="3" stroke-dasharray="5 3"/><rect x="10" y="95" width="100" height="10" rx="4" fill="#9a7b52"/></svg>',
  request: '파란 물감 0.35 kg만 빈 주문 통에 덜어 줄래?',
  chorokiLine: '눈금을 보고 필요한 만큼 덜어 볼게!',
  workTitle: '물감 저울로 주문을 맞춰요',
  workPlace: '물감 저울 작업대',
  sealButton: '물감 통 눈금 완성',
  sealed: '파란 물감 0.35 kg과 보라색 물감 0.61 kg을 준비했어요. 마지막 눈금은 0.126 kg이에요.',
  steps: [
    { title: '파란 물감 0.35 kg은 몇 g인가요?', run: unitStep },
    { title: '파란 물감을 0.35 kg만 덜어 보세요.', run: weighStep },
    { title: '두 물감을 섞으면 몇 kg이 될까요?', run: mixStep },
    { title: '주황색 눈금은 몇 kg인가요?', run: fineScaleStep }
  ],
  showTitle: '강가 전시대에 물감 통을 나란히 놓아요',
  helper: {
    name: '포리',
    portrait: 'assets/badge-pori.webp',
    line: '덜어 낸 0.35 kg 통이랑 남은 0.85 kg 통의 눈금선이 한눈에 딱 보여!'
  },
  reply: '파란 물감 0.35 kg을 딱 맞게 담아 줬네! 이제 강을 그릴 수 있겠다.',
  chorokiReply: '덜어 낸 양과 남은 양을 더해 보니 처음 양과 같아!',
  doneTitle: '동동이의 물감 통이 강가에 전시됐어요',
  resultAlt: '동동이 주문 통 0.35 kg과 창고 남은 통 0.85 kg, 보라 배합 통 0.61 kg 전시 눈금표',
  notes: [
    '1 kg = 1000 g이므로 0.35 kg은 350 g과 같아요. 저울로 잴 때는 같은 단위로 맞춰요.',
    '1.20 - 0.35를 계산할 때는 1을 0.1 열 개로, 0.1을 0.01 열 개로 바꿔 같은 자리끼리 빼요. (1.20 - 0.35 = 0.85)',
    '덜어 낸 양과 남은 양을 더하면 다시 1.20 kg이 돼요.',
    '0.34 + 0.27처럼 같은 자리끼리 더할 때 0.01이 10개 모이면 0.1 자리로 1 받아올려 0.61이 돼요.',
    '0.01을 똑같이 10칸으로 나눈 한 칸은 0.001이에요. 0.12에서 0.001씩 6칸 더 가면 0.126이에요.'
  ],
  exhibitKind: 'paint-scale',
  exhibitSpot: [7.65, 15.85],
  result,
  check,
  draw,
  landscape: PAINT_SCALE_SPOT
};
