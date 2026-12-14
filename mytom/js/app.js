const container = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc456);

const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.set(0, 1.32, 5.1);
camera.lookAt(0, 1.08, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.insertBefore(renderer.domElement, document.querySelector('.top-bar'));

const ambient = new THREE.AmbientLight(0xffffff, 0.85);
const dirLight = new THREE.DirectionalLight(0xfff6d6, 0.8);
dirLight.position.set(-2.5, 5, 4);
scene.add(ambient, dirLight);

const { rooms, door, lampLight } = window.createRooms(scene);

const blackMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.85 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x1a1a1a });

const tom = new THREE.Group();
scene.add(tom);

// Плавное туловище + шея
const bodyPts = [
  new THREE.Vector2(0.01, 0.34), new THREE.Vector2(0.28, 0.36),
  new THREE.Vector2(0.35, 0.52), new THREE.Vector2(0.30, 0.72),
  new THREE.Vector2(0.23, 0.88), new THREE.Vector2(0.17, 1.05),
  new THREE.Vector2(0.01, 1.08)
];
const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), blackMat);
torso.scale.set(1.0, 1.0, 0.88);
tom.add(torso);

// Ножки и лапки
[-0.15, 0.15].forEach(x => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.28, 16), blackMat);
  leg.position.set(x, 0.24, 0);
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 16), blackMat);
  foot.scale.set(0.95, 0.55, 1.35);
  foot.position.set(x, 0.08, 0.06);
  tom.add(leg, foot);
});

// Ручки в стороны
[-1, 1].forEach(side => {
  const armGroup = new THREE.Group();
  armGroup.position.set(side * 0.22, 0.85, 0);
  armGroup.rotation.z = side * -0.42;
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), blackMat);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.30, 14), blackMat);
  arm.position.set(side * 0.15, 0, 0);
  arm.rotation.z = Math.PI / 2;
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), blackMat);
  palm.position.set(side * 0.31, 0, 0);
  armGroup.add(shoulder, arm, palm);
  tom.add(armGroup);
});

// Хвост
const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.45, 12), blackMat);
tail.position.set(0.22, 0.42, -0.22);
tail.rotation.set(-0.45, 0, -0.65);
tom.add(tail);

// Плавная голова
const head = new THREE.Group();
head.position.set(0, 1.38, 0.02);
tom.add(head);

const headPts = [
  new THREE.Vector2(0.01, -0.34), new THREE.Vector2(0.28, -0.30),
  new THREE.Vector2(0.46, -0.16), new THREE.Vector2(0.47, -0.02),
  new THREE.Vector2(0.42, 0.16),  new THREE.Vector2(0.32, 0.32),
  new THREE.Vector2(0.01, 0.40)
];
const headBase = new THREE.Mesh(new THREE.LatheGeometry(headPts, 28), blackMat);
headBase.scale.set(1.06, 1.0, 0.94);
const snout = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), blackMat);
snout.scale.set(1.25, 0.72, 0.85);
snout.position.set(0, -0.14, 0.28);
head.add(headBase, snout);

[-0.34, 0.34].forEach((x, i) => {
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.42, 18), blackMat);
  ear.scale.set(1.05, 1.0, 0.55);
  ear.position.set(x, 0.38, -0.02);
  ear.rotation.z = i === 0 ? 0.46 : -0.46;
  head.add(ear);
});

// Белые сложные части (одинаковые глаза, нос, рот)
const eyeGeo = new THREE.SphereGeometry(0.115, 20, 20);
const leftEye = new THREE.Mesh(eyeGeo, whiteMat);
leftEye.scale.set(1.05, 1.12, 0.4);
leftEye.position.set(-0.16, 0.05, 0.41);

const rightEye = leftEye.clone();
rightEye.position.x = 0.16;

const nose = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.065, 3), whiteMat);
nose.rotation.x = Math.PI;
nose.position.set(0, -0.08, 0.49);

const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 20, Math.PI), whiteMat);
mouth.rotation.z = Math.PI;
mouth.position.set(0, -0.15, 0.46);
head.add(leftEye, rightEye, nose, mouth);

// Кнопки верхнего баннера (тест окрасов и сетка)
document.getElementById('btn-skin-blue').onclick = () => blackMat.color.setHex(0x1b4f72);
document.getElementById('btn-skin-bw').onclick = () => blackMat.color.setHex(0x1a1a1a);
document.getElementById('btn-skin-leo').onclick = () => blackMat.color.setHex(0x7e5109);

let wire = false;
document.getElementById('btn-wire').onclick = (e) => {
  wire = !wire;
  blackMat.wireframe = whiteMat.wireframe = wire;
  e.target.classList.toggle('active', wire);
};

// Переключение 4 комнат
let currentRoom = 'living';
let lightOn = true;
let arActive = false;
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
    ambient.intensity = lightOn ? 0.85 : 0.15;
    dirLight.intensity = lightOn ? 0.8 : 0.05;
    lampLight.intensity = lightOn ? 1.5 : 0;
  }
};

// --- AR-РЕЖИМ (Кнопка с твоим наброском) ---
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
      alert('Нет доступа к камере (проверь разрешения браузера)');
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
  
