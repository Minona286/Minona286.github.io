import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScreenTexture, createFrontBezelTexture, createCoverTexture, createBatteryTexture, createSimTexture } from './textures.js';

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.4, 9.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.screenSpacePanning = true;
controls.minDistance = 3;
controls.maxDistance = 22;

scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const l1 = new THREE.DirectionalLight(0xffe6f2, 1.3); l1.position.set(5, 8, 7); scene.add(l1);
const l2 = new THREE.DirectionalLight(0x99ccff, 0.6); l2.position.set(-6, -4, -5); scene.add(l2);

const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(350 * 3);
for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 35;
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffb3d9, size: 0.06, transparent: true, opacity: 0.6 })));

const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

const state = {
  hasBody: false,
  screenAttached: false,
  batteryAttached: false,
  coverAttached: false,
  simAttached: false,
  sdAttached: false,
  stylusAttached: false,
  powerOn: false,
  frozen: false,
  handMode: 'drag'
};

const screenProxy = {
  get batteryDetached() { return !state.batteryAttached; },
  get simDetached() { return !state.simAttached; },
  get powerOn() { return state.powerOn && state.hasBody && state.screenAttached && state.batteryAttached; }
};
const screenObj = createScreenTexture(screenProxy);
const updateScreen = () => {
  if (!state.screenAttached || !state.batteryAttached || !state.hasBody) state.powerOn = false;
  screenObj.drawFn(screenObj.ctx, 480, 800);
  screenObj.tex.needsUpdate = true;
};

const floatingObjects = [];
let phoneGroup = null;

const frontBezelTex = createFrontBezelTexture();
const coverTex = createCoverTexture();
const batTex = createBatteryTexture();
const simTex = createSimTexture();

const partSpecs = {
  screen: { homePos: new THREE.Vector3(0, 0.02, 0.195), snapDist: 1.35, flag: 'screenAttached', label: 'Экран прищёлкнут!' },
  battery: { homePos: new THREE.Vector3(0, -0.15, -0.14), snapDist: 1.3, flag: 'batteryAttached', label: 'Батарея вставлена!' },
  cover: { homePos: new THREE.Vector3(0, -0.05, -0.205), snapDist: 1.4, flag: 'coverAttached', label: 'Задняя крышка закрыта!' },
  sim: { homePos: new THREE.Vector3(-0.45, -1.45, -0.16), snapDist: 1.1, flag: 'simAttached', label: 'SIM-карта вставлена!' },
  sd: { homePos: new THREE.Vector3(0.45, -1.45, -0.16), snapDist: 1.1, flag: 'sdAttached', label: 'microSD вставлена!' },
  stylus: { homePos: new THREE.Vector3(-1.12, 1.05, -0.06), snapDist: 1.2, flag: 'stylusAttached', label: 'Стилус убран в паз!' }
};

function spawnInSpace(mesh, type, isBody = false) {
  mesh.position.set((Math.random() - 0.5) * 4.2, (Math.random() - 0.5) * 3.0, (Math.random() - 0.5) * 1.0);
  if (!state.frozen) {
    mesh.rotation.set((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.25);
  }
  scene.add(mesh);
  const item = {
    mesh, type, isBody, attached: false,
    phase: Math.random() * 6,
    rotSpeed: new THREE.Vector3((Math.random() - 0.5) * 0.008, (Math.random() - 0.5) * 0.008, (Math.random() - 0.5) * 0.006)
  };
  floatingObjects.push(item);
  return item;
}

function createPhoneBody() {
  if (phoneGroup) { showToast('Корпус уже в космосе!'); return; }
  phoneGroup = new THREE.Group();

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.54, 4.76, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xf5f3f4, roughness: 0.28, metalness: 0.08 })
  );
  phoneGroup.add(chassis);

  const bezelPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.38, 4.58),
    new THREE.MeshBasicMaterial({ map: frontBezelTex })
  );
  bezelPlane.position.set(0, 0, 0.182);
  phoneGroup.add(bezelPlane);

  // Хитбокс правой кнопки сброса/включения на корпусе
  const powerBtnHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.36, 0.08),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  powerBtnHitbox.position.set(0.74, -1.96, 0.21);
  powerBtnHitbox.userData.hwButton = 'power';
  phoneGroup.add(powerBtnHitbox);

  const cavity = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 3.85),
    new THREE.MeshStandardMaterial({ color: 0x2b262a, roughness: 0.85 })
  );
  cavity.rotation.y = Math.PI;
  cavity.position.set(0, -0.15, -0.182);
  phoneGroup.add(cavity);

  const camRing = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.46, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x8a8688, metalness: 0.7, roughness: 0.25 })
  );
  camRing.position.set(-0.62, 1.56, -0.19);
  phoneGroup.add(camRing);

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: 0x101824, roughness: 0.1 })
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(-0.62, 1.56, -0.195);
  phoneGroup.add(camLens);

  [-0.25, 0, 0.25].forEach(x => {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.04), new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9 }));
    pin.position.set(x, 0.95, -0.185);
    phoneGroup.add(pin);
  });

  state.hasBody = true;
  spawnInSpace(phoneGroup, 'body', true);
  showToast('Корпус появился! Собери экран + батарею и зажми правую кнопку');
}

function createPartMesh(type) {
  if (type === 'screen') {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.86), new THREE.MeshBasicMaterial({ map: screenObj.tex }));
    glass.position.set(0, 0.02, 0.01);
    g.add(glass);
    return g;
  }
  if (type === 'battery') {
    const mats = Array(5).fill(new THREE.MeshStandardMaterial({ color: 0xcccccc }));
    mats.push(new THREE.MeshStandardMaterial({ map: batTex, roughness: 0.4 }));
    return new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.05, 0.12), mats);
  }
  if (type === 'cover') {
    const mats = Array(5).fill(new THREE.MeshStandardMaterial({ color: 0xf0ecee }));
    mats.push(new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.25 }));
    return new THREE.Mesh(new THREE.BoxGeometry(2.44, 4.45, 0.06), mats);
  }
  if (type === 'sim') {
    return new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.78, 0.03), new THREE.MeshStandardMaterial({ map: simTex, roughness: 0.3 }));
  }
  if (type === 'sd') {
    return new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.025), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 }));
  }
  if (type === 'stylus') {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 2.4, 16), new THREE.MeshStandardMaterial({ color: 0xf2ecee, roughness: 0.3 }));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.15, 16), new THREE.MeshStandardMaterial({ color: 0x888888 }));
    tip.position.y = -1.27;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0xd94877, roughness: 0.2 }));
    cap.position.y = 1.24;
    g.add(shaft, tip, cap);
    return g;
  }
}

function attachItem(item) {
  const spec = partSpecs[item.type];
  if (!spec || !phoneGroup || state[spec.flag]) return;
  phoneGroup.attach(item.mesh);
  item.attached = true;
  item.mesh.position.copy(spec.homePos);
  item.mesh.rotation.set(0, 0, 0);
  state[spec.flag] = true;
  updateScreen();
  showToast(spec.label);
}

function detachItem(item, impulseVec = null) {
  const spec = partSpecs[item.type];
  if (!spec || !item.attached) return;
  scene.attach(item.mesh);
  item.attached = false;
  state[spec.flag] = false;
  if (impulseVec) {
    item.mesh.position.add(impulseVec);
    item.velocity = impulseVec.clone().multiplyScalar(0.08);
  }
  updateScreen();
}
const shopDrawer = document.getElementById('shop-drawer');
document.getElementById('btn-shop').onclick = () => shopDrawer.classList.toggle('open');

const btnFreeze = document.getElementById('btn-freeze');
btnFreeze.onclick = () => {
  state.frozen = !state.frozen;
  btnFreeze.textContent = state.frozen ? '❄️ Заморожено' : '❄️ Заморозить';
  btnFreeze.classList.toggle('frozen', state.frozen);
  showToast(state.frozen ? 'Все детали зафиксированы на месте' : 'Невесомость возобновлена');
};

document.getElementById('buy-body').onclick = () => createPhoneBody();
['screen', 'battery', 'cover', 'sim', 'sd', 'stylus'].forEach(type => {
  document.getElementById(`buy-${type}`).onclick = () => {
    spawnInSpace(createPartMesh(type), type);
    showToast('Деталь добавлена в невесомость');
  };
});

const modeDrag = document.getElementById('mode-drag');
const modeRotate = document.getElementById('mode-rotate');
modeDrag.onclick = () => { state.handMode = 'drag'; modeDrag.className = 'active'; modeRotate.className = 'secondary'; };
modeRotate.onclick = () => { state.handMode = 'rotate'; modeRotate.className = 'active'; modeDrag.className = 'secondary'; };

document.getElementById('tp-center').onclick = () => {
  controls.reset();
  let idx = 0;
  floatingObjects.forEach(item => {
    if (item.attached) return;
    if (item.isBody) {
      item.mesh.position.set(0, 0, 0);
      item.mesh.rotation.set(0, 0, 0);
    } else {
      const a = idx++ * 0.9;
      item.mesh.position.set(Math.cos(a) * 2.5, Math.sin(a) * 1.9, 0.3);
      item.mesh.rotation.set(0, 0, 0);
      item.velocity = null;
    }
  });
  showToast('Все детали возвращены в центр');
};

document.getElementById('clear-space').onclick = () => {
  floatingObjects.forEach(item => scene.remove(item.mesh));
  floatingObjects.length = 0;
  phoneGroup = null;
  Object.assign(state, {
    hasBody: false, screenAttached: false, batteryAttached: false,
    coverAttached: false, simAttached: false, sdAttached: false,
    stylusAttached: false, powerOn: false
  });
  updateScreen();
  controls.reset();
  showToast('Космос очищен');
};

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane();
const dragOffset = new THREE.Vector3();

let activeItem = null;
let activeAction = null;
let prevMouse = { x: 0, y: 0 };
let prevDragPos = new THREE.Vector3();
let shakeScore = 0;
let powerHoldTimer = null;

function findItemByMesh(obj) {
  while (obj) {
    const found = floatingObjects.find(i => i.mesh === obj);
    if (found) return found;
    obj = obj.parent;
  }
  return null;
}

function getXY(e) {
  return { x: e.touches ? e.touches[0].clientX : e.clientX, y: e.touches ? e.touches[0].clientY : e.clientY };
}

function setPointer(x, y) {
  pointer.x = (x / window.innerWidth) * 2 - 1;
  pointer.y = -(y / window.innerHeight) * 2 + 1;
}

renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());

renderer.domElement.addEventListener('pointerdown', e => {
  if (e.target.tagName === 'BUTTON') return;
  const { x, y } = getXY(e);
  setPointer(x, y);
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(floatingObjects.map(i => i.mesh), true);
  if (hits.length > 0) {
    const hwHit = hits.find(h => h.object.userData.hwButton === 'power');
    if (hwHit) {
      controls.enabled = false;
      clearTimeout(powerHoldTimer);
      powerHoldTimer = setTimeout(() => {
        if (!state.screenAttached || !state.batteryAttached) {
          showToast('Нет питания: вставь экран и батарею!');
          return;
        }
        state.powerOn = !state.powerOn;
        updateScreen();
        showToast(state.powerOn ? 'Samsung S5230 включён!' : 'Выключение...');
      }, 1100);
      return;
    }

    const hitItem = findItemByMesh(hits[0].object);
    if (!hitItem) return;

    controls.enabled = false;
    prevMouse = { x, y };
    const wantRotate = (e.button === 2 || e.shiftKey || state.handMode === 'rotate');

    if (hitItem.attached && !wantRotate) {
      detachItem(hitItem);
      showToast('Деталь отсоединена');
    }

    activeItem = hitItem;
    activeAction = wantRotate ? 'rotate' : 'drag';

    if (activeAction === 'drag') {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      dragPlane.setFromNormalAndCoplanarPoint(dir.negate(), activeItem.mesh.position);
      const pt = new THREE.Vector3();
      raycaster.ray.intersectPlane(dragPlane, pt);
      dragOffset.copy(activeItem.mesh.position).sub(pt);
      prevDragPos.copy(activeItem.mesh.position);
      shakeScore = 0;
    }
  }
});

window.addEventListener('pointermove', e => {
  if (!activeItem) return;
  const { x, y } = getXY(e);

  if (activeAction === 'rotate') {
    activeItem.mesh.rotation.y += (x - prevMouse.x) * 0.012;
    activeItem.mesh.rotation.x += (y - prevMouse.y) * 0.012;
    prevMouse = { x, y };
  } else {
    setPointer(x, y);
    raycaster.setFromCamera(pointer, camera);
    const pt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(dragPlane, pt)) {
      const newPos = pt.add(dragOffset);
      const moveDelta = newPos.distanceTo(prevDragPos);
      activeItem.mesh.position.copy(newPos);
      prevDragPos.copy(newPos);

      if (activeItem.isBody && state.batteryAttached && !state.coverAttached) {
        if (moveDelta > 0.38) shakeScore += moveDelta;
        else shakeScore = Math.max(0, shakeScore - 0.15);

        if (shakeScore > 2.2) {
          const batItem = floatingObjects.find(i => i.type === 'battery' && i.attached);
          if (batItem) {
            const ejectDir = new THREE.Vector3(0, 0.3, -1.4).applyQuaternion(phoneGroup.quaternion);
            detachItem(batItem, ejectDir);
            showToast('💥 Батарея вылетела! Надень заднюю крышку!');
            shakeScore = 0;
          }
        }
      }
    }
  }
});

window.addEventListener('pointerup', () => {
  clearTimeout(powerHoldTimer);
  if (activeItem && !activeItem.isBody && !activeItem.attached && phoneGroup) {
    const spec = partSpecs[activeItem.type];
    if (spec && !state[spec.flag]) {
      const targetWorld = spec.homePos.clone().applyMatrix4(phoneGroup.matrixWorld);
      if (activeItem.mesh.position.distanceTo(targetWorld) < spec.snapDist) {
        attachItem(activeItem);
      }
    }
  }
  activeItem = null;
  activeAction = null;
  controls.enabled = true;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  floatingObjects.forEach(item => {
    if (!item.attached && item !== activeItem && !state.frozen) {
      item.mesh.position.y += Math.sin(t * 1.4 + item.phase) * 0.0011;
      item.mesh.rotation.x += item.rotSpeed.x;
      item.mesh.rotation.y += item.rotSpeed.y;
      item.mesh.rotation.z += item.rotSpeed.z;

      if (item.velocity) {
        item.mesh.position.add(item.velocity);
        item.velocity.multiplyScalar(0.94);
        if (item.velocity.length() < 0.002) item.velocity = null;
      }
    }
  });

  controls.update();
  renderer.render(scene, camera);
}
animate();
  
