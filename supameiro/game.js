// --- 1. КНОПКИ 16x16 ---
function drawPixelBtn(id, map) {
    const cv = document.getElementById(id), ctx = cv.getContext('2d');
    const pal = { '.': null, 'B': '#111', 'G': '#999', 'W': '#fff', 'D': '#555', 'R': '#f22' };
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            if (pal[map[y][x]]) { ctx.fillStyle = pal[map[y][x]]; ctx.fillRect(x, y, 1, 1); }
        }
    }
}
drawPixelBtn('cv-left', ["..BBBBBBBBBBB...",".BGGGGGGGGGGGB..","BGGWGGGGGGGGDGB.","BGGGGGGWWGGGGDB.","BGGGGWWWWWGGGDB.","BGGWWWWWWWGGGDB.","BGWWWWWWWWGGGDB.","BGGWWWWWWGGGGDB.","BGGGGWWWWWGGGDB.","BGGGGGGWWWGGGDB.","BGGGGGGGGWGGGDB.","BGGGGGGGGGGGGDB.",".BDDDDDDDDDDDB..","..BBBBBBBBBBB...","................","................"]);
drawPixelBtn('cv-right', ["...BBBBBBBBBBB..","..BGGGGGGGGGGGB.",".BGGGGGGGGGWGGGB",".BGGGGWWGGGGGGDB",".BGGGGWWWWGGGGDB",".BGGGGWWWWWWGGDB",".BGGGGWWWWWWWGD.",".BGGGGWWWWWWGGDB",".BGGGGWWWWGGGGDB",".BGGGGWWGGGGGGDB",".BGGGGGGGGGGGGDB",".BDDDDDDDDDDDDB.","..BBBBBBBBBBBB..","................","................","................"]);
drawPixelBtn('cv-jump', ["....BBBBBBBB....","..BBRRRRRRRRBB..",".BRRWRRRRRRRRDB.",".BRRRRRWWWRRRDB.","BRRRRRWWRWWRRRDB","BRRRRWWRRRWWRRDB","BRRRRWWWWWWWRRDB","BRRRRWWRRRWWRRDB","BRRRRWWRRRWWRRDB","BRRRRRRRRRRRRRDB",".BRDDDDDDDDDDDB.",".BDDDDDDDDDDDDB.","..BBBBBBBBBBBB..","................","................","................"]);

// --- 2. КАНВАС И УПРАВЛЕНИЕ ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
function resize() {
    canvas.width = window.innerWidth || 360;
    canvas.height = window.innerHeight || 640;
}
window.addEventListener('resize', resize);
resize();

const keys = { left: false, right: false, jump: false };
function bindBtn(id, k) {
    const el = document.getElementById(id);
    el.addEventListener('pointerdown', e => { e.preventDefault(); ensureAudio(); keys[k] = true; });
    el.addEventListener('pointerup', e => { e.preventDefault(); keys[k] = false; });
    el.addEventListener('pointerleave', () => keys[k] = false);
    el.addEventListener('pointercancel', () => keys[k] = false);
}
bindBtn('btn-left', 'left');
bindBtn('btn-right', 'right');
bindBtn('btn-jump', 'jump');
window.addEventListener('keydown', e => {
    ensureAudio();
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = true;
});
window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
});

// --- 3. 3D ПРОЕКЦИЯ ---
let camX = -4.5, camY = 1.2, camZ = 9.5, camYaw = 0;
const fov = 420;

function project(x, y, z) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
    const dx = x - camX, dy = y - camY;
    const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
    const rx = dx * cosY - z * sinY;
    const rz = dx * sinY + z * cosY + camZ;
    if (rz <= 0.35) return null;
    const scale = fov / rz;
    return { x: canvas.width * 0.5 + rx * scale, y: canvas.height * 0.56 - dy * scale, scale };
}

function drawBox3D(x, y, z, w, h, d, cF, cT, cS) {
    const hw = w/2, hh = h/2, hd = d/2;
    const p000 = project(x-hw,y-hh,z+hd), p100 = project(x+hw,y-hh,z+hd), p110 = project(x+hw,y+hh,z+hd), p010 = project(x-hw,y+hh,z+hd);
    const p011 = project(x-hw,y+hh,z-hd), p111 = project(x+hw,y+hh,z-hd), p101 = project(x+hw,y-hh,z-hd), p001 = project(x-hw,y-hh,z-hd);
    if (!p000 || !p100 || !p110 || !p010 || !p011 || !p111 || !p101 || !p001) return;

    if (cS) {
        ctx.fillStyle = cS;
        ctx.beginPath();
        if (x - camX < 0) { ctx.moveTo(p100.x,p100.y); ctx.lineTo(p110.x,p110.y); ctx.lineTo(p111.x,p111.y); ctx.lineTo(p101.x,p101.y); }
        else { ctx.moveTo(p000.x,p000.y); ctx.lineTo(p010.x,p010.y); ctx.lineTo(p011.x,p011.y); ctx.lineTo(p001.x,p001.y); }
        ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = cT;
    ctx.beginPath(); ctx.moveTo(p010.x,p010.y); ctx.lineTo(p110.x,p110.y); ctx.lineTo(p111.x,p111.y); ctx.lineTo(p011.x,p011.y); ctx.closePath(); ctx.fill();

    ctx.fillStyle = cF;
    ctx.beginPath(); ctx.moveTo(p000.x,p000.y); ctx.lineTo(p100.x,p100.y); ctx.lineTo(p110.x,p110.y); ctx.lineTo(p010.x,p010.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,15,5,0.35)'; ctx.lineWidth = 1; ctx.stroke();
}

function drawSphere3D(x, y, z, r, col, shade) {
    const p = project(x, y, z);
    if (!p) return;
    const rad = Math.min(r * p.scale, 1400);
    if (rad <= 0.5) return;
    const g = ctx.createRadialGradient(p.x - rad*0.3, p.y - rad*0.3, rad*0.1, p.x, p.y, rad);
    g.addColorStop(0, col); g.addColorStop(1, shade);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI*2); ctx.fill();
}

function drawCylinder3D(x, y, z, r, h, cF, cT) {
    const pB = project(x, y - h/2, z), pT = project(x, y + h/2, z);
    if (!pB || !pT) return;
    const rw = Math.min(r * pB.scale, 1400);
    if (rw <= 0.5) return;
    const rh = rw * 0.32;
    ctx.fillStyle = cF;
    ctx.fillRect(pT.x - rw, pT.y, rw*2, pB.y - pT.y);
    ctx.beginPath(); ctx.ellipse(pB.x, pB.y, rw, rh, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = cT;
    ctx.beginPath(); ctx.ellipse(pT.x, pT.y, rw, rh, 0, 0, Math.PI*2); ctx.fill();
}

// --- 4. СОСТОЯНИЕ УРОВНЯ, SHRUM, ФЛАГ, WORLD 1-2 И ЛУИДЖИ ---
let gameStarted = false;
let level = 1; // 1 = основной уровень, 2 = кошмарный World 1-2
let luigiUnlocked = false;
let currentChar = 'mario'; // 'mario' | 'luigi'

let player = {};
let goomba = {};
let blocks = [];
let shrum = null;
let clothesPuddle = null;
let chunks = [];
let cometAngle = 0;
let heartAttackTimer = 0;

const FLAG_X = 24.5;

function showDeath(title, reason) {
    player.dead = true;
    setMusicMode('stop');
    document.getElementById('death-title').textContent = title;
    document.getElementById('death-reason').textContent = reason;
    document.getElementById('death-screen').style.display = 'flex';
}

function unlockLuigi() {
    luigiUnlocked = true;
    document.getElementById('char-select').style.display = 'flex';
}

document.getElementById('pick-mario').addEventListener('click', () => {
    currentChar = 'mario';
    document.getElementById('pick-mario').classList.add('active');
    document.getElementById('pick-luigi').classList.remove('active');
    startLevel(1);
});
document.getElementById('pick-luigi').addEventListener('click', () => {
    currentChar = 'luigi';
    document.getElementById('pick-luigi').classList.add('active');
    document.getElementById('pick-mario').classList.remove('active');
    startLevel(1);
});

function startLevel(lvl) {
    level = lvl;
    document.getElementById('death-screen').style.display = 'none';
    document.getElementById('hud').innerHTML = (currentChar === 'luigi' ? 'SUPA LUIG' : 'SUPA MEIRO') + '<br>WORL 1-' + lvl;
    chunks = [];
    shrum = null;
    clothesPuddle = null;
    heartAttackTimer = 0;
    cometAngle = 0;

    if (lvl === 1) {
        player = {
            x: -4.5, y: 0.2, z: -0.1, vx: 0, vy: 0, dir: 1,
            scale: 1, megaGrowing: false, megaTimer: 0,
            faceForward: false, onGround: false, dead: false, walk: 0,
            introState: 'pipe_rise', introTimer: 0
        };
        goomba = { x: 4.5, y: 0, z: 0.1, legLen: 0.45, alive: true };
        // Блоки продолжения уровня: кирпичи и ?-блоки (в центральном ?-блоке лежит "shrum")
        blocks = [
            { x: 10.5, y: 3.1, type: 'brick', hit: false, bump: 0 },
            { x: 11.5, y: 3.1, type: 'question', hasShrum: false, hit: false, bump: 0 },
            { x: 12.5, y: 3.1, type: 'brick', hit: false, bump: 0 },
            { x: 13.5, y: 3.1, type: 'question', hasShrum: true, hit: false, bump: 0 },
            { x: 14.5, y: 3.1, type: 'brick', hit: false, bump: 0 },
            { x: 13.5, y: 6.2, type: 'question', hasShrum: false, hit: false, bump: 0 }
        ];
        camX = -4.5; camY = 1.2; camZ = 8.5; camYaw = 0;
        if (gameStarted) setMusicMode('normal');
    } else {
        // Уровень 1-2: встречает жуткий Марио из второй серии
        player = {
            x: -3.5, y: 0, z: 0.1, vx: 0, vy: 0, dir: 1,
            scale: 1, megaGrowing: false, megaTimer: 0,
            faceForward: false, onGround: true, dead: false, walk: 0,
            introState: 'play', introTimer: 0
        };
        goomba = { x: 999, y: 0, z: 0, legLen: 0, alive: false };
        blocks = [];
        camX = 0; camY = 1.6; camZ = 8.2; camYaw = 0;
        setMusicMode('stop');
        playSound('heart');
    }
}

document.getElementById('tap-start').addEventListener('click', () => {
    document.getElementById('tap-start').style.display = 'none';
    gameStarted = true;
    ensureAudio();
    startLevel(1);
});

document.getElementById('retry-btn').addEventListener('click', () => {
    startLevel(1);
});

function explodePlayer() {
    const cols = currentChar === 'luigi'
        ? [['#22aa11','#55ee33','#116608'],['#1e40af','#4477ff','#112266'],['#ded27e','#f2e89b','#a89c4c']]
        : [['#c93838','#e85858','#881818'],['#1e40af','#4477ff','#112266'],['#ded27e','#f2e89b','#a89c4c']];
    playSound('kick');
    chunks = [];
    for (let i = 0; i < 26; i++) {
        const c = cols[i % cols.length];
        chunks.push({
            x: player.x + (Math.random()-0.5)*0.5,
            y: player.y + 0.3 + Math.random()*1.1,
            z: player.z + (Math.random()-0.5)*0.5,
            vx: (Math.random()-0.75)*0.3,
            vy: 0.16 + Math.random()*0.25,
            vz: (Math.random()-0.5)*0.2,
            s: 0.18, col: c
        });
    }
    setTimeout(() => showDeath('U GOT KICKED', 'ANTI-PIRACY DETECTED'), 1100);
}

// --- 5. ОТРИСОВКА ОБЪЕКТОВ ---
function drawGround() {
    if (level === 2) {
        for (let i = -8; i < 16; i++) drawBox3D(i, -0.75, 0, 0.99, 1.5, 2.6, '#2b3a66', '#3d528f', '#19223d');
        return;
    }
    for (let i = -8; i < 30; i++) {
        drawBox3D(i, -0.75, 0, 0.99, 1.5, 2.6, '#b84a18', '#d96b38', '#7a2c0a');
    }
}

function drawBlocks() {
    for (const b of blocks) {
        if (b.bump > 0) b.bump = Math.max(0, b.bump - 0.04);
        const by = b.y + b.bump;
        if (b.type === 'brick') {
            drawBox3D(b.x, by, 0, 0.96, 0.96, 0.96, '#b84a18', '#d96b38', '#7a2c0a');
        } else if (b.hit) {
            drawBox3D(b.x, by, 0, 0.96, 0.96, 0.96, '#7a6855', '#96826c', '#524436');
        } else {
            drawBox3D(b.x, by, 0, 0.96, 0.96, 0.96, '#f5b818', '#ffe055', '#b88208');
            const p = project(b.x, by, 0.5);
            if (p) {
                ctx.fillStyle = '#7a2c0a';
                ctx.font = 'bold ' + Math.max(10, Math.round(0.65 * p.scale)) + 'px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('?', p.x, p.y);
            }
        }
    }
}

function drawShrum() {
    if (!shrum) return;
    // Всратый плоский пиксельный гриб из SMB1
    const p = project(shrum.x, shrum.y + 0.45, shrum.z);
    if (!p) return;
    const s = p.scale * 0.065;
    const ox = p.x - 8 * s, oy = p.y - 8 * s;
    const spr = [
        ".....RRRRRR.....",
        "...RRRRRRRRRR...",
        "..RRWWRRRRWWRR..",
        ".RRWWWWRRWWWWRR.",
        ".RRWWWWRRWWWWRR.",
        "RRRRWWRRRRWWRRRR",
        "RRRRRRRRRRRRRRRR",
        "RRRRRRRRRRRRRRRR",
        ".RRRRRRRRRRRRRR.",
        "...SSSSSSSSSS...",
        "..SSSBSSSSBSSS..",
        "..SSSBSSSSBSSS..",
        "..SSSSSSSSSSSS..",
        "...SSSSSSSSSS...",
        "....SSSSSSSS....",
        "................"
    ];
    const cMap = { 'R': '#e62218', 'W': '#ffffff', 'S': '#f7d294', 'B': '#000000' };
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const ch = spr[y][x];
            if (cMap[ch]) {
                ctx.fillStyle = cMap[ch];
                ctx.fillRect(ox + x * s, oy + y * s, Math.ceil(s), Math.ceil(s));
            }
        }
    }
}

function drawFlagpole() {
    if (level !== 1) return;
    drawBox3D(FLAG_X, 0.25, 0, 0.9, 0.5, 0.9, '#888', '#bbb', '#555');
    drawCylinder3D(FLAG_X, 3.6, 0, 0.1, 6.4, '#eeeeee', '#ffffff');
    drawSphere3D(FLAG_X, 6.9, 0, 0.26, '#22dd11', '#117708');
    // Треугольный флаг
    const pTop = project(FLAG_X - 0.1, 6.4, 0);
    const pBot = project(FLAG_X - 0.1, 5.4, 0);
    const pTip = project(FLAG_X - 1.3, 5.9, 0);
    if (pTop && pBot && pTip) {
        ctx.fillStyle = '#22dd11';
        ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pBot.x, pBot.y); ctx.lineTo(pTip.x, pTip.y); ctx.closePath(); ctx.fill();
    }
}

// Страшный Марио во 2-й серии (вытянутая башка, огромная улыбка и безумные глаза)
function drawCursedSeries2Mario() {
    if (level !== 2) return;
    const cx = 2.8, cy = 0, cz = 0;
    // Тело
    drawBox3D(cx, cy + 0.9, cz, 1.4, 1.8, 1.1, '#c93838', '#e85858', '#881818');
    drawBox3D(cx, cy + 0.5, cz, 1.45, 0.9, 1.15, '#1e40af', '#3b66e0', '#12276e');
    // Вытянутая кривая голова
    drawCylinder3D(cx, cy + 2.6, cz, 0.85, 1.7, '#ded27e', '#f2e89b');
    drawSphere3D(cx, cy + 3.4, cz, 0.85, '#c93838', '#881818');
    drawBox3D(cx - 0.35, cy + 3.1, cz + 0.3, 1.1, 0.14, 0.9, '#b52b2b', '#e85858', '#7d1919');
    // Безумные вытаращенные глаза
    drawSphere3D(cx - 0.45, cy + 2.85, cz + 0.65, 0.24, '#ffffff', '#cccccc');
    drawSphere3D(cx - 0.15, cy + 2.85, cz + 0.78, 0.24, '#ffffff', '#cccccc');
    drawSphere3D(cx - 0.52, cy + 2.85, cz + 0.85, 0.08, '#000000', '#000000');
    drawSphere3D(cx - 0.18, cy + 2.85, cz + 0.98, 0.08, '#000000', '#000000');
    // Огромный нос и жуткая кривая улыбка
    drawSphere3D(cx - 0.55, cy + 2.45, cz + 0.75, 0.32, '#ded27e', '#9c8f40');
    drawBox3D(cx - 0.45, cy + 2.05, cz + 0.68, 0.7, 0.22, 0.65, '#110000', '#110000', '#110000');
    drawBox3D(cx - 0.48, cy + 2.08, cz + 0.71, 0.55, 0.08, 0.55, '#ffffff', '#ffffff', '#cccccc');
}

function drawPlayer() {
    if (player.dead) return;
    const s = player.scale;
    const mx = player.x, my = player.y, mz = player.z, d = player.dir;
    const isL = currentChar === 'luigi';
    const shirt = isL ? ['#22aa11', '#44dd33', '#116608'] : ['#c93838', '#e85858', '#881818'];
    const legOff = Math.sin(player.walk) * 0.18 * s;

    drawBox3D(mx - legOff, my + 0.14*s, mz - 0.16*s, 0.26*s, 0.28*s, 0.22*s, '#5e5c21', '#7d7a2d', '#383712');
    drawBox3D(mx + legOff, my + 0.14*s, mz + 0.16*s, 0.26*s, 0.28*s, 0.22*s, '#5e5c21', '#7d7a2d', '#383712');
    drawBox3D(mx, my + 0.42*s, mz, 0.62*s, 0.38*s, 0.58*s, shirt[0], shirt[1], shirt[2]);
    drawCylinder3D(mx, my + 0.76*s, mz, 0.38*s, 0.54*s, shirt[0], shirt[1]);

    if (player.faceForward) {
        drawSphere3D(mx - 0.16*s, my + 0.58*s, mz + 0.36*s, 0.085*s, '#e8d77d', '#a89845');
        drawSphere3D(mx + 0.16*s, my + 0.58*s, mz + 0.36*s, 0.085*s, '#e8d77d', '#a89845');
        drawSphere3D(mx, my + 1.12*s, mz + 0.06*s, 0.44*s, '#636124', '#3b3a12');
        drawSphere3D(mx, my + 1.28*s, mz, 0.41*s, '#ded27e', '#a89c4c');
        drawSphere3D(mx, my + 1.21*s, mz + 0.36*s, 0.18*s, '#ded27e', '#9c8f40');
        drawSphere3D(mx - 0.21*s, my + 1.33*s, mz + 0.33*s, 0.075*s, '#474518', '#21200a');
        drawSphere3D(mx + 0.21*s, my + 1.33*s, mz + 0.33*s, 0.075*s, '#474518', '#21200a');
        drawCylinder3D(mx, my + 1.62*s, mz, 0.41*s, 0.34*s, shirt[0], shirt[1]);
        drawSphere3D(mx, my + 1.74*s, mz, 0.41*s, shirt[0], shirt[2]);
        drawBox3D(mx, my + 1.48*s, mz + 0.28*s, 0.68*s, 0.08*s, 0.34*s, shirt[2], shirt[1], shirt[2]);
        drawBox3D(mx, my + 1.65*s, mz + 0.39*s, 0.28*s, 0.22*s, 0.08*s, '#e8d77d', '#fff099', '#a89845');
    } else {
        drawSphere3D(mx + 0.34*d*s, my + 0.58*s, mz - 0.15*s, 0.08*s, '#e8d77d', '#a89845');
        drawSphere3D(mx + 0.34*d*s, my + 0.58*s, mz + 0.15*s, 0.08*s, '#e8d77d', '#a89845');
        drawSphere3D(mx + 0.14*d*s, my + 1.12*s, mz, 0.38*s, '#636124', '#3b3a12');
        drawSphere3D(mx, my + 1.28*s, mz, 0.40*s, '#ded27e', '#a89c4c');
        drawSphere3D(mx + 0.38*d*s, my + 1.21*s, mz, 0.17*s, '#ded27e', '#9c8f40');
        drawSphere3D(mx + 0.28*d*s, my + 1.33*s, mz - 0.17*s, 0.07*s, '#474518', '#21200a');
        drawSphere3D(mx + 0.28*d*s, my + 1.33*s, mz + 0.17*s, 0.07*s, '#474518', '#21200a');
        drawCylinder3D(mx, my + 1.62*s, mz, 0.40*s, 0.32*s, shirt[0], shirt[1]);
        drawSphere3D(mx, my + 1.73*s, mz, 0.40*s, shirt[0], shirt[2]);
        drawBox3D(mx + 0.25*d*s, my + 1.48*s, mz, 0.36*s, 0.08*s, 0.56*s, shirt[2], shirt[1], shirt[2]);
        drawBox3D(mx + 0.38*d*s, my + 1.65*s, mz, 0.08*s, 0.20*s, 0.24*s, '#e8d77d', '#fff099', '#a89845');
    }
}

// Лужа одежды и гриба после схлопывания по закону квадрата-куба (теория Годзиллы)
function drawClothesPuddle() {
    if (!clothesPuddle) return;
    const px = clothesPuddle.x, pz = clothesPuddle.z;
    const isL = currentChar === 'luigi';
    drawCylinder3D(px, 0.05, pz, 2.2, 0.1, isL ? '#22aa11' : '#c93838', isL ? '#44dd33' : '#e85858');
    drawCylinder3D(px + 0.6, 0.08, pz + 0.3, 1.4, 0.12, '#1e40af', '#3b66e0');
    drawBox3D(px - 0.8, 0.12, pz - 0.2, 0.9, 0.18, 0.8, '#5e5c21', '#7d7a2d', '#383712');
    // Рядом выпавший тот самый shrum
    const p = project(px + 1.5, 0.4, pz + 0.4);
    if (p) {
        const s = p.scale * 0.07;
        ctx.fillStyle = '#e62218';
        ctx.fillRect(p.x - 6*s, p.y - 6*s, 12*s, 7*s);
        ctx.fillStyle = '#f7d294';
        ctx.fillRect(p.x - 4*s, p.y + 1*s, 8*s, 5*s);
    }
}

function drawGoomba() {
    if (!goomba.alive || level !== 1) return;
    const gx = goomba.x, gy = goomba.y, gz = goomba.z;
    drawBox3D(gx, gy + 0.12, gz - 0.2, 0.4, 0.24, 0.28, '#221100', '#442200', '#110800');
    drawBox3D(gx + 0.15 - goomba.legLen/2, gy + 0.14, gz + 0.2, goomba.legLen, 0.26, 0.3, '#221100', '#552b00', '#110800');
    drawCylinder3D(gx, gy + 0.42, gz, 0.32, 0.44, '#f5f0e6', '#ffffff');
    drawSphere3D(gx, gy + 0.86, gz, 0.56, '#9e5418', '#542908');
    drawBox3D(gx - 0.44, gy + 0.84, gz - 0.15, 0.1, 0.22, 0.12, '#fff', '#fff', '#ccc');
    drawBox3D(gx - 0.44, gy + 0.84, gz + 0.15, 0.1, 0.22, 0.12, '#fff', '#fff', '#ccc');
    drawBox3D(gx - 0.48, gy + 0.82, gz - 0.13, 0.06, 0.12, 0.06, '#000', '#000', '#000');
    drawBox3D(gx - 0.48, gy + 0.82, gz + 0.13, 0.06, 0.12, 0.06, '#000', '#000', '#000');
    drawBox3D(gx - 0.47, gy + 0.98, gz, 0.12, 0.09, 0.46, '#111', '#111', '#000');
}

function drawIntroComet() {
    if (player.introState !== 'comet_orbit') return;
    const r = 1.35;
    const cx = player.x + Math.cos(cometAngle)*r, cz = player.z + Math.sin(cometAngle)*r, cy = player.y + 1.35 + Math.sin(cometAngle*2)*0.22;
    for (let t = 5; t >= 1; t--) {
        const ta = cometAngle - t*0.16;
        drawSphere3D(player.x + Math.cos(ta)*r, player.y + 1.35 + Math.sin(ta*2)*0.22, player.z + Math.sin(ta)*r, 0.16*(1-t*0.14), '#88f7ff', '#2288ff');
    }
    drawSphere3D(cx, cy, cz, 0.22, '#ffffff', '#66e0ff');
}

// --- 6. ИГРОВОЙ ЦИКЛ ---
function updateAndDraw() {
    if (canvas.width === 0 || canvas.height === 0) resize();
    ctx.fillStyle = level === 2 ? '#1c2440' : '#6b8cff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!gameStarted) {
        drawGround();
        drawCylinder3D(-4.5, 0.85, -0.1, 0.72, 1.7, '#28b818', '#44ee33');
        drawCylinder3D(-4.5, 1.65, -0.1, 0.88, 0.45, '#33cc22', '#66ff55');
        drawGoomba();
        requestAnimationFrame(updateAndDraw);
        return;
    }

    // Уровень 1-2: сердечный приступ от жуткого Марио и разблокировка Луиджи
    if (level === 2 && !player.dead) {
        heartAttackTimer++;
        camX += (0.2 - camX) * 0.08;
        camZ += (6.5 - camZ) * 0.08;
        if (heartAttackTimer > 35 && heartAttackTimer < 95) {
            player.x += (Math.random() - 0.5) * 0.18; // Тряска от ужаса
        }
        if (heartAttackTimer === 95) {
            player.dead = true;
            unlockLuigi();
            showDeath('HEART ATTACK!', '2SPOOKY4MEIRO — LUIGI UNLOCKED!');
        }
    }
    else if (player.introState === 'pipe_rise') {
        player.introTimer++;
        if (player.introTimer === 5) playSound('pipe');
        player.y += 0.032;
        camX += (player.x + 1.0 - camX) * 0.08;
        camZ += (8.0 - camZ) * 0.08;
        if (player.y >= 1.85) {
            player.y = 1.85; player.introState = 'pipe_hop'; player.vy = 0.18; player.vx = 0.095; playSound('jump');
        }
    }
    else if (player.introState === 'pipe_hop') {
        player.vy -= 0.012; player.x += player.vx; player.y += player.vy; player.z += (0.1 - player.z) * 0.1;
        camX += (player.x + 0.5 - camX) * 0.08;
        if (player.y <= 0 && player.x > -3.4) {
            player.y = 0; player.vy = 0; player.vx = 0; player.onGround = true; player.faceForward = true;
            player.introState = 'comet_orbit'; player.introTimer = 0;
            playLetsuaGouuu(currentChar === 'luigi');
        }
    }
    else if (player.introState === 'comet_orbit') {
        player.introTimer++;
        cometAngle += 0.13;
        camX += (player.x - camX) * 0.14;
        camY += (1.35 - camY) * 0.14;
        camZ += (4.4 - camZ) * 0.14;
        camYaw = Math.sin(player.introTimer * 0.065) * 0.42;
        if (player.introTimer >= 115) { player.faceForward = false; player.introState = 'play'; }
    }
    else if (!player.dead) {
        const isLuigi = currentChar === 'luigi';
        const accel = isLuigi ? 0.014 : 0.016;
        const friction = isLuigi ? 0.955 : 0.88; // Луиджи скользит как в SMB: The Lost Levels!
        const jumpPower = isLuigi ? 0.30 : 0.25; // И прыгает заметно выше

        camYaw += (0 - camYaw) * 0.15;
        camY += (1.2 + (player.scale - 1) * 0.6 - camY) * 0.1;
        camZ += (9.5 + (player.scale - 1) * 1.4 - camZ) * 0.08;
        camX += (player.x + 1.4 - camX) * 0.08;

        if (keys.left) { player.vx -= accel; player.dir = -1; }
        if (keys.right) { player.vx += accel; player.dir = 1; }
        player.vx *= friction;
        player.x += player.vx;

        if (keys.jump && player.onGround) {
            player.vy = jumpPower;
            player.onGround = false;
            playSound('jump');
        }
        player.vy -= 0.012;
        const prevY = player.y;
        player.y += player.vy;

        // Коллизия с платформой
        if (player.y <= 0 && player.x > -8.5 && player.x < 29.5) {
            player.y = 0; player.vy = 0; player.onGround = true;
        }

        // Коллизия с верхними блоками и ?-блоками
        const headY = player.y + 1.8 * player.scale;
        for (const b of blocks) {
            if (Math.abs(player.x - b.x) < 0.65) {
                // Удар головой снизу
                if (player.vy > 0 && headY >= b.y - 0.48 && prevY + 1.8 * player.scale <= b.y - 0.4) {
                    player.vy = -0.05;
                    b.bump = 0.25;
                    playSound('bump');
                    if (b.type === 'question' && !b.hit) {
                        b.hit = true;
                        if (b.hasShrum) {
                            shrum = { x: b.x, y: b.y + 0.9, z: 0, vx: 0.045, vy: 0.1 };
                        }
                    }
                }
                // Приземление сверху на блок
                else if (player.vy <= 0 && player.y <= b.y + 0.48 && prevY >= b.y + 0.4) {
                    player.y = b.y + 0.48;
                    player.vy = 0;
                    player.onGround = true;
                }
            }
        }

        // Движение и подбор всратого гриба "shrum"
        if (shrum) {
            shrum.vy -= 0.01;
            shrum.x += shrum.vx;
            shrum.y += shrum.vy;
            if (shrum.y <= 0 && shrum.x < 29.5) { shrum.y = 0; shrum.vy = 0; }
            for (const b of blocks) {
                if (Math.abs(shrum.x - b.x) < 0.65 && shrum.y <= b.y + 0.48 && shrum.y >= b.y + 0.2) {
                    shrum.y = b.y + 0.48; shrum.vy = 0;
                }
            }
            if (Math.abs(player.x - shrum.x) < 0.7 * player.scale && Math.abs(player.y - shrum.y) < 1.2 * player.scale) {
                shrum = null;
                player.megaGrowing = true;
                player.megaTimer = 0;
                setMusicMode('mega', 1.0);
            }
        }

        // Бесконечный рост от Shrum -> ускоряющаяся фанфара -> коллапс по теории Годзиллы!
        if (player.megaGrowing) {
            player.megaTimer++;
            player.scale += 0.016;
            window._megaSpeed = 1 + player.megaTimer * 0.015;
            if (player.scale >= 4.2) {
                player.megaGrowing = false;
                clothesPuddle = { x: player.x, z: player.z };
                playSound('kick');
                setTimeout(() => showDeath('SQUARE-CUBE LAW!', 'GODZILLA THEORY: LEGS COLLAPSED'), 1200);
                player.dead = true;
            }
        }

        // Падение в пропасть
        if (player.y < -5.5) {
            showDeath('U FELL', 'GRAVITY IS REAL');
        }

        if (Math.abs(player.vx) > 0.01 && player.onGround) player.walk += 0.35;
        else player.walk = 0;

        // Гумба с вытягивающейся ногой (если игрок большой — просто давит Гумбу!)
        if (goomba.alive && level === 1) {
            const dist = goomba.x - player.x;
            if (dist < 3.6 && dist > -1.0) goomba.legLen = Math.min(goomba.legLen + 0.18, 3.8);
            else goomba.legLen = Math.max(goomba.legLen - 0.1, 0.45);

            const shoeTipX = goomba.x + 0.15 - goomba.legLen;
            const hitX = player.x + 0.32*player.scale >= shoeTipX && player.x - 0.32*player.scale <= goomba.x + 0.4;
            const hitY = player.y < 0.42;

            if (hitX && hitY) {
                if (player.scale > 1.3) {
                    goomba.alive = false;
                    playSound('kick');
                } else {
                    explodePlayer();
                }
            }
        }

        // Касание флага в конце -> переход на кошмарный Level 1-2!
        if (level === 1 && Math.abs(player.x - FLAG_X) < 0.7) {
            startLevel(2);
        }
    } else {
        for (const c of chunks) {
            c.vy -= 0.011; c.x += c.vx; c.y += c.vy; c.z += c.vz;
            if (c.y <= 0.1 && c.x > -8.5 && c.x < 29.5) { c.y = 0.1; c.vy *= -0.45; c.vx *= 0.85; }
        }
    }

    // Отрисовка сцены
    drawGround();
    if (level === 1) {
        drawSphere3D(-1.6, 0.4, -0.55, 0.62, '#33cc22', '#14660a');
        drawSphere3D(-1.0, 0.62, -0.55, 0.82, '#33cc22', '#14660a');
        drawSphere3D(-0.4, 0.35, -0.55, 0.54, '#33cc22', '#14660a');
        drawBlocks();
        drawShrum();
        drawFlagpole();
        drawGoomba();
    } else {
        drawCursedSeries2Mario();
    }

    if (player.introState === 'pipe_rise' && level === 1) {
        drawPlayer();
        drawCylinder3D(-4.5, 0.85, -0.1, 0.72, 1.7, '#28b818', '#44ee33');
        drawCylinder3D(-4.5, 1.65, -0.1, 0.88, 0.45, '#33cc22', '#66ff55');
    } else {
        if (level === 1) {
            drawCylinder3D(-4.5, 0.85, -0.1, 0.72, 1.7, '#28b818', '#44ee33');
            drawCylinder3D(-4.5, 1.65, -0.1, 0.88, 0.45, '#33cc22', '#66ff55');
        }
        drawPlayer();
        drawClothesPuddle();
        drawIntroComet();
    }

    for (const c of chunks) drawBox3D(c.x, c.y, c.z, c.s, c.s, c.s, c.col[0], c.col[1], c.col[2]);

    requestAnimationFrame(updateAndDraw);
}

updateAndDraw();
