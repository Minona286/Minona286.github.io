// --- 1. ПОСЛЕДОВАТЕЛЬНОСТЬ 3 СПЛЭШ-ЭКРАНОВ ---
(function runSplashes() {
  const splashEl = document.getElementById('splash-screen');
  const splashImg = document.getElementById('splash-img');
  if (!splashEl || !splashImg) return;

  const list = [
    'assets/ui/splash_o7.png',
    'assets/ui/splash_ttf.png',
    'assets/ui/splash_mtt.png'
  ];
  let idx = 0;
  const nextSplash = () => {
    idx++;
    if (idx < list.length) {
      splashImg.src = list[idx];
      setTimeout(nextSplash, 1400);
    } else {
      splashEl.style.opacity = '0';
      setTimeout(() => splashEl.remove(), 450);
    }
  };
  setTimeout(nextSplash, 1400);
})();

// --- 2. 3D СЦЕНА И КАМЕРА ---
const container = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc456);

const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.set(0, 1.32, 5.2);
camera.lookAt(0, 1.05, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.insertBefore(renderer.domElement, document.querySelector('.top-bar'));

const ambient = new THREE.AmbientLight(0xffffff, 0.9);
const dirLight = new THREE.DirectionalLight(0xfff6d6, 0.75);
dirLight.position.set(-2.5, 5, 4);
scene.add(ambient, dirLight);

const { rooms, door, lampLight } = window.createRooms(scene);

// --- 3. ЗАГРУЗКА ОРИГИНАЛЬНЫХ ТЕКСТУР ТОМА ---
const loader = new THREE.TextureLoader();
const baseSkin = loader.load('assets/textures/tom_skin.png');
const eyeTex = loader.load('assets/textures/eye.png');

// Нарезаем UV-листы под части тела
function cropUV(ox, oy, rx, ry) {
  const t = baseSkin.clone();
  t.needsUpdate = true;
  t.offset.set(ox, oy);
  t.repeat.set(rx, ry);
  return t;
}

const furMat = new THREE.MeshStandardMaterial({ map: cropUV(0.05, 0.42, 0.35, 0.15), roughness: 0.85 });
const bellyMat = new THREE.MeshStandardMaterial({ map: cropUV(0.55, 0.05, 0.42, 0.38), roughness: 0.85 });
const faceMat = new THREE.MeshStandardMaterial({ map: cropUV(0.02, 0.65, 0.68, 0.33), roughness: 0.8 });
const earMat = new THREE.MeshStandardMaterial({ map: cropUV(0.02, 0.84, 0.26, 0.15), roughness: 0.85 });
const tailMat = new THREE.MeshStandardMaterial({ map: cropUV(0.55, 0.48, 0.42, 0.15), roughness: 0.85 });
const eyeMat = new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.2 });

// --- 4. СБОРКА ТЕКСТУРИРОВАННОГО ТОМА ---
const tom = new THREE.Group();
scene.add(tom);

const bodyPts = [
  new THREE.Vector2(0.01, 0.34), new THREE.Vector2(0.28, 0.36),
  new THREE.Vector2(0.35, 0.52), new THREE.Vector2(0.30, 0.72),
  new THREE.Vector2(0.23, 0.88), new THREE.Vector2(0.17, 1.05),
  new THREE.Vector2(0.01, 1.08)
];
const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), bellyMat);
torso.scale.set(1.0, 1.0, 0.88);
torso.rotation.y = Math.PI * 0.85; // поворачиваем светлое пузико вперёд
tom.add(torso);

[-0.15, 0.15].forEach(x => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.28, 16), furMat);
  leg.position.set(x, 0.24, 0);
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 16), furMat);
  foot.scale.set(0.95, 0.55, 1.35);
  foot.position.set(x, 0.08, 0.06);
  tom.add(leg, foot);
});

[-1, 1].forEach(side => {
  const armGroup = new THREE.Group();
  armGroup.position.set(side * 0.22, 0.85, 0);
  armGroup.rotation.z = side * -0.42;
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), furMat);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.30, 14), furMat);
  arm.position.set(side * 0.15, 0, 0);
  arm.rotation.z = Math.PI / 2;
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), furMat);
  palm.position.set(side * 0.31, 0, 0);
  armGroup.add(shoulder, arm, palm);
  tom.add(armGroup);
});

const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.45, 12), tailMat);
tail.position.set(0.22, 0.42, -0.22);
tail.rotation.set(-0.45, 0, -0.65);
tom.add(tail);

// Голова с натянутой мордочкой из tom_skin.png
const head = new THREE.Group();
head.position.set(0, 1.38, 0.02);
tom.add(head);

const headPts = [
  new THREE.Vector2(0.01, -0.34), new THREE.Vector2(0.28, -0.30),
  new THREE.Vector2(0.46, -0.16), new THREE.Vector2(0.47, -0.02),
  new THREE.Vector2(0.42, 0.16),  new THREE.Vector2(0.32, 0.32),
  new THREE.Vector2(0.01, 0.40)
];
const headBase = new THREE.Mesh(new THREE.LatheGeometry(headPts, 28), faceMat);
headBase.scale.set(1.06, 1.0, 0.94);
headBase.rotation.y = -Math.PI / 2; // центрируем мордочку с носиком строго на камеру
head.add(headBase);

[-0.34, 0.34].forEach((x, i) => {
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.42, 18), earMat);
  ear.scale.set(1.05, 1.0, 0.55);
  ear.position.set(x, 0.38, -0.02);
  ear.rotation.z = i === 0 ? 0.46 : -0.46;
  head.add(ear);
});

// Зелёные глаза с TCRF
const eyeGeo = new THREE.SphereGeometry(0.115, 24, 24);
const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
leftEye.scale.set(1.05, 1.12, 0.55);
leftEye.position.set(-0.16, 0.06, 0.40);
leftEye.rotation.y = -Math.PI / 2;

const rightEye = leftEye.clone();
rightEye.position.x = 0.16;
head.add(leftEye, rightEye);

// Слежение глаз за пальцем
window.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = -(e.clientY / window.innerHeight) * 2 + 1;
  leftEye.rotation.y = -Math.PI / 2 + nx * 0.35;
  rightEye.rotation.y = -Math.PI / 2 + nx * 0.35;
  leftEye.rotation.z = ny * 0.25;
  rightEye.rotation.z = ny * 0.25;
});

// --- 5. КНОПКИ ВЕРХНЕГО БАННЕРА, КОМНАТЫ И AR ---
document.getElementById('btn-skin-blue').onclick = () => furMat.color.setHex(0x5dade2);
document.getElementById('btn-skin-bw').onclick = () => furMat.color.setHex(0xffffff);
document.getElementById('btn-skin-leo').onclick = () => furMat.color.setHex(0xf5b041);

let wire = false;
document.getElementById('btn-wire').onclick = (e) => {
  wire = !wire;
  [furMat, bellyMat, faceMat, earMat, tailMat, eyeMat].forEach(m => m.wireframe = wire);
  e.target.classList.toggle('active', wire);
};

let currentRoom = 'living', lightOn = true, arActive = false;
const bubble = document.getElementById('action-bubble');
const potionBubble = document.getElementById('potion-bubble');
const kitchenUI = document.getElementById('kitchen-ui');

function updateRoomVisibility() {
  Object.keys(rooms).forEach(k => rooms[k].visible = (!arActive && k === currentRoom));
  scene.background = arActive ? null : new THREE.Color(0x9bc456);
}

document.querySelectorAll('.hud-btn[data-room]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.hud-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentRoom = btn.dataset.room;
    updateRoomVisibility();

    document.querySelectorAll('.pct').forEach(p => p.classList.toggle('hidden', currentRoom === 'living'));
    kitchenUI.classList.toggle('hidden', currentRoom !== 'kitchen');
    potionBubble.classList.toggle('hidden', currentRoom !== 'bedroom');

    tom.position.set(0, 0, 0);
    door.visible = false;

    if (currentRoom === 'living') {
      bubble.classList.remove('hidden'); bubble.textContent = '🎮'; bubble.style.left = '84px';
    } else if (currentRoom === 'kitchen') {
      bubble.classList.add('hidden'); tom.position.set(0, 0.15, -0.35);
    } else if (currentRoom === 'bathroom') {
      bubble.classList.remove('hidden'); bubble.textContent = '🚪'; bubble.style.left = '240px';
      tom.position.set(0, 0.1, -0.1);
    } else if (currentRoom === 'bedroom') {
      bubble.classList.remove('hidden'); bubble.textContent = '💡'; bubble.style.left = '315px';
      tom.position.set(0, 0.25, -0.1);
    }
  };
});

bubble.onclick = () => {
  if (currentRoom === 'bathroom') door.visible = !door.visible;
  else if (currentRoom === 'bedroom') {
    lightOn = !lightOn;
    ambient.intensity = lightOn ? 0.9 : 0.15;
    dirLight.intensity = lightOn ? 0.75 : 0.05;
    lampLight.intensity = lightOn ? 1.5 : 0;
  }
};

// AR-режим
const arVideo = document.getElementById('ar-video');
const btnAr = document.getElementById('btn-ar');
let arStream = null;

btnAr.onclick = async () => {
  if (!arActive) {
    try {
      arStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      arVideo.srcObject = arStream;
      arVideo.classList.remove('hidden');
      arActive = true;
      btnAr.classList.add('active');
      updateRoomVisibility();
    } catch (err) {
      alert('Нет доступа к камере');
    }
  } else {
    if (arStream) arStream.getTracks().forEach(t => t.stop());
    arVideo.classList.add('hidden');
    arActive = false;
    btnAr.classList.remove('active');
    updateRoomVisibility();
  }
};

let bounce = 0;
renderer.domElement.addEventListener('pointerdown', () => { bounce = 0.1; });

window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  torso.scale.y = 1.0 + Math.sin(t * 2.5) * 0.02;
  tail.rotation.z = -0.65 + Math.sin(t * 3.0) * 0.15;
  if (bounce !== 0) {
    head.position.y += bounce;
    bounce -= 0.015;
    if (head.position.y <= 1.38) { head.position.y = 1.38; bounce = 0; }
  }
  renderer.render(scene, camera);
}
loop();
    
