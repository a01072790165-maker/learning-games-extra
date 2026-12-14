import {walkHeight} from '../dokdo-post-game/village/dokdo-terrain.mjs?v=tablet-performance-20261202';
import {createScene} from '../dokdo-post-game/scene.mjs';
import * as THREE from '../dokdo-post-game/lib/three.module.min.js';

const quest = parent.SoliQuadBridge;
const mode = quest.getState().villageMode;
const asking = mode === 'ask';
const home = mode === 'home';
document.querySelector('#blankSign').hidden = !asking;
const stop = asking ? 'r3' : home ? 'H' : 'C';
const hand = document.querySelector('#hand');
const title = document.querySelector('#title');
const back = document.querySelector('#back');
const inspect = document.querySelector('#inspectArtwork');
const request = document.querySelector('#soliRequest');
if (asking) document.querySelector('#requestArt').src = '../dotori-grade4-neon-20261203/story-art/soli-sign-request.webp';
document.querySelector('#requestClose').onclick = () => request.close();
document.querySelector('#startSign').onclick = () => {
  request.close();
  quest.acceptInVillage();
};
const preview = document.querySelector('#signPreview');
const scene = createScene(document.querySelector('#world'), update);
scene.setIsland(asking || home ? 'main' : 'mist', stop);
scene.walk(stop);
if(asking){
  const p=scene.point(stop);
  // Keep the player beside Soli, within talking distance and clear of the easel.
  scene.world.player.g.position.set(p.x+.88,p.y,p.z-.36);
  const frameRequest = () => {
    scene.follow();
    if(scene.world.aspect < .8) scene.zoom(2.45 - scene.world.targetZoom);
    scene.world.zoom = scene.world.targetZoom;
    scene.world.resize();
  };
  frameRequest();
  matchMedia("(max-aspect-ratio: 4/5)").addEventListener("change", frameRequest);
  const easel=new THREE.Group();
  easel.position.set(p.x-1.6,p.y,p.z+.45);easel.rotation.y=.58;
  const timber=new THREE.MeshStandardMaterial({color:0x9e7149,roughness:1});
  const pale=new THREE.MeshStandardMaterial({color:0xe0b477,roughness:1});
  const legGeometry=new THREE.BoxGeometry(.12,1.25,.14);
  for(const x of [-.54,.54]){
    const leg=new THREE.Mesh(legGeometry,timber);leg.position.set(x,.63,0);easel.add(leg);
  }
  const board=new THREE.Mesh(new THREE.BoxGeometry(1.48,.64,.12),pale);
  board.position.set(0,1.13,.09);easel.add(board);
  // The same sloping guide continues from Soli's unfinished sign to the workbench.
  const ink=new THREE.MeshStandardMaterial({color:0x525945,roughness:1});
  const guide=new THREE.Mesh(new THREE.BoxGeometry(.83,.018,.009),ink);
  guide.position.set(-.12,1.14,.155);guide.rotation.z=.36;easel.add(guide);
  const rest=new THREE.Mesh(new THREE.BoxGeometry(1.08,.055,.21),timber);
  rest.position.set(0,.80,.19);easel.add(rest);
  const pencil=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.52,6),
    new THREE.MeshStandardMaterial({color:0xc8853c,roughness:1}));
  pencil.position.set(.12,.85,.23);pencil.rotation.z=1.48;easel.add(pencil);
  const tack=new THREE.SphereGeometry(.036,6,4);
  for(const x of [-.61,.61]){
    const pin=new THREE.Mesh(tack,timber);pin.position.set(x,1.33,.16);easel.add(pin);
  }
  scene.world.scene.add(easel);
}
let signBase;
if (!asking && !home) {
  // Start a step up the boardwalk so the receiver remains visible beside the player.
  const landing = scene.point(stop);
  const receiver = scene.world.people.find(person => person !== scene.world.player &&
    person.g.visible && person.g.position.distanceTo(landing) < 1);
  if (receiver) {
    // The shared village resets the receiver to dock height every frame.
    // Keep that anchor intact and raise its parent by the step height here.
    const step = new THREE.Group();
    const x = landing.x + .12, z = landing.z - 1.38;
    step.position.y = walkHeight(x,z) - landing.y;
    receiver.g.parent.add(step);
    step.add(receiver.g);
    receiver.g.position.set(x, landing.y, z);
  }
  const x = landing.x - .56, z = landing.z + .36;
  scene.world.player.g.position.set(x, walkHeight(x, z, landing.y), z);
  const narrow = matchMedia('(max-width: 480px) and (orientation: portrait)');
  function frameExhibit() {
    scene.follow();
    if (narrow.matches) scene.zoom(1.65 - scene.world.targetZoom);
    scene.world.zoom = scene.world.targetZoom;
    scene.world.resize();
  }
  frameExhibit();
  narrow.addEventListener('change', frameExhibit);
  signBase = {x:landing.x-2.42, z:landing.z+.32};
  signBase.y = walkHeight(signBase.x, signBase.z, landing.y);
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(.16, .21, .16, 8),
    new THREE.MeshStandardMaterial({color:0x8f8571, roughness:1}));
  socket.position.set(signBase.x, signBase.y + .08, signBase.z);
  scene.world.scene.add(socket);
}
back.hidden = asking;
back.onclick = () => !asking && !home && quest.signArtwork() ? quest.visitHome() : quest.closeVillage();
if (home) back.textContent = '답장 읽기';
// An SVG used as an image cannot load the workbench's relative WebP references.
// Embed only this sign's three layers, once for both the 3D sign and its preview.
async function signImage(svg) {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  await Promise.all([...doc.querySelectorAll('image')].map(async layer => {
    const name = layer.getAttribute('href');
    if (!/^codex-art\/soli-(sign|(?:ribbon|stamp)-[123])\.webp$/.test(name)) return;
    try {
      const response = await fetch(new URL(name, import.meta.url), {signal: AbortSignal.timeout?.(8000)});
      if (!response.ok) throw Error(name);
      const blob = await response.blob();
      if (!blob.size || !blob.type.startsWith("image/")) throw Error(name);
      const data = await new Promise((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      layer.setAttribute('href', data);
    } catch {
      if (layer.closest('pattern')) doc.querySelector('polygon').setAttribute('fill','#e2bd88');
      layer.remove();
    }
  }));
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(doc));
}
let installedImage;
inspect.onclick = async () => {
  const artwork = quest.signArtwork();
  if (!artwork || preview.open) return;
  const src = await (installedImage ??= signImage(artwork));
  if (preview.open || !preview.isConnected) return;
  preview.querySelector('img').src = src;
  preview.showModal();
  scene.pause(true);
};
preview.addEventListener('close', () => {
  scene.pause(false);
  inspect.focus();
});

async function placeArtwork(animate = false) {
  const svg = quest.signArtwork();
  if (home || !svg || scene.world.scene.getObjectByName('soli-installed-sign')) return;
  const src = await (installedImage ??= signImage(svg));
  const texture = new THREE.TextureLoader().load(src);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4),
    new THREE.MeshBasicMaterial({map:texture, transparent:true, alphaTest:.05, side:THREE.DoubleSide}));
  sign.name = 'soli-installed-sign';
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.055, .07, 1.05, 8),
    new THREE.MeshStandardMaterial({color:0x986938, roughness:1}));
  post.position.set(signBase.x, signBase.y + .5, signBase.z);
  scene.world.scene.add(post);
  sign.position.set(signBase.x, signBase.y + 1.66, signBase.z);
  sign.rotation.y = .58;
  scene.world.scene.add(sign);
  if (animate && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const start = performance.now();
    function settle(now) {
      const t = Math.min(1, (now - start) / 340);
      const tilt = (1 - t) ** 2 * Math.cos(1.5 * Math.PI * t);
      sign.rotation.z = .085 * tilt;
      sign.rotation.x = -.04 * tilt;
      if (t < 1) requestAnimationFrame(settle);
    }
    settle(start);
  }
}
function update() {
  if (home) {
    inspect.hidden = true;
    title.textContent = '표지판을 세우고 마을에 돌아왔어요';
    hand.textContent = scene.near(stop) ? '서도 표지판 다시 보기' : '선착장으로 걷기';
    hand.disabled = false;
    return;
  }
  const installed = Boolean(quest.signArtwork());
  if (installed && !asking) back.textContent = '마을로 돌아가기';
  inspect.hidden = asking || !installed;
  const nearby = scene.near(stop);
  title.textContent = asking ? '서도 쉼터에 길을 알려 줄래?' : installed ? '내가 만든 서도 쉼터 표지판' : '여기에 내 표지판을 세워요';
  hand.textContent = asking ? (nearby ? '솔이의 부탁 받기' : '솔이에게 걷기') : installed ? '답장 읽기' : nearby ? '표지판 세우기' : '쉼터로 걷기';
  hand.disabled = false;
}
// An exhibit tap can end without a compatibility click after joystick input.
let replyTouch = null;
hand.addEventListener('touchstart', event => {
  replyTouch = !asking && !home && quest.signArtwork() && event.touches.length === 1
    ? event.changedTouches[0] : null;
}, {passive: true});
hand.addEventListener('touchcancel', () => { replyTouch = null; });
document.addEventListener('touchstart', event => {
  if (event.touches.length > 1) replyTouch = null;
}, {capture: true, passive: true});
hand.addEventListener('touchmove', event => {
  if (!replyTouch) return;
  const point = event.touches[0];
  if (event.touches.length !== 1 || Math.hypot(point.clientX - replyTouch.clientX, point.clientY - replyTouch.clientY) > 8) replyTouch = null;
}, {passive: true});
hand.addEventListener('touchend', event => {
  if (asking || home || !quest.signArtwork()) return;
  event.preventDefault();
  const start = replyTouch;
  replyTouch = null;
  const end = event.changedTouches[0];
  if (!start || !end || start.identifier !== end.identifier || event.touches.length) return;
  if (Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 8) return;
  if (!hand.contains(document.elementFromPoint(end.clientX, end.clientY))) return;
  quest.closeVillage();
}, {passive: false});
hand.onclick = () => {
  if (home) return scene.near(stop) ? quest.visitSign() : scene.travel(stop);
  if (!asking && quest.signArtwork()) return quest.closeVillage();
  if (!scene.near(stop)) return scene.travel(stop);
  if (asking) {
    if (!request.open) request.showModal();
    return;
  }
  if (!quest.installSign()) {title.textContent = '저장하지 못했어요. 다시 눌러 주세요.'; return;}
  placeArtwork(true);
  update();
};
placeArtwork();
update();
