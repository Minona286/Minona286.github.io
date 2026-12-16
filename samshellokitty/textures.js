import * as THREE from 'three';
import { C3300Firmware } from './firmware.js';


export function createCanvasTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, canvas: c, ctx, drawFn };
}

function drawBow(ctx, x, y, scale = 1, fill = '#ff69b4', stroke = '#333333', lw = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;

  ctx.beginPath();
  ctx.ellipse(-18, 0, 16, 12, -0.15, 0, Math.PI * 2);
  ctx.ellipse(18, 0, 16, 12, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHelloKittyFace(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  [[-45, -22, -48, -55, -18, -37], [45, -22, 48, -55, 18, -37]].forEach(pts => {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    ctx.lineTo(pts[2], pts[3]);
    ctx.lineTo(pts[4], pts[5]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.ellipse(-24, 4, 4.5, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(24, 4, 4.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffcc00';
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 13, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 3;
  [[-50, -2, -68, -6], [-52, 8, -70, 8], [-48, 18, -66, 22],
   [50, -2, 68, -6], [52, 8, 70, 8], [48, 18, 66, 22]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  });

  ctx.save();
  ctx.translate(34, -30);
  ctx.rotate(0.35);
  drawBow(ctx, 0, 0, 0.85, '#ff4da6', '#333333', 3);
  ctx.restore();

  ctx.restore();
}

export function createFrontBezelTexture() {
  return createCanvasTex(512, 960, (ctx, w, h) => {
    const pinkGrad = ctx.createLinearGradient(0, 0, w, h);
    pinkGrad.addColorStop(0, '#e85d88');
    pinkGrad.addColorStop(0.5, '#d94877');
    pinkGrad.addColorStop(1, '#c73866');
    ctx.fillStyle = pinkGrad;
    ctx.fillRect(0, 0, w, h);

    // Верхняя ромбовидная сетка динамика
    ctx.fillStyle = '#2b1019';
    [5, 9, 13, 9, 5].forEach((count, r) => {
      const y = 32 + r * 9;
      const startX = w / 2 - ((count - 1) * 14) / 2;
      for (let c = 0; c < count; c++) {
        ctx.beginPath();
        ctx.arc(startX + c * 14, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Белая внутренняя панель вокруг дисплея
    ctx.fillStyle = '#f9f8fa';
    ctx.strokeStyle = '#b5b5b5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(38, 88, w - 76, 735, 26);
    ctx.fill();
    ctx.stroke();

    // Серебристый логотип SAMSUNG сверху
    ctx.fillStyle = '#7a7a7a';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAMSUNG', w / 2, 134);

    // Тёмное окно под дисплей
    ctx.fillStyle = '#141416';
    ctx.fillRect(62, 155, w - 124, 595);

    // Надпись HELLO KITTY + розовый бантик снизу
    ctx.fillStyle = '#555555';
    ctx.font = 'bold 25px "Trebuchet MS", sans-serif';
    ctx.fillText('HELLO KITTY', w / 2 - 14, 795);
    drawBow(ctx, w / 2 + 95, 787, 0.55, '#ff85c0', '#ff5ca8', 2);

    // Нижний блок розовых кнопок
    ctx.strokeStyle = '#9e264d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(42, 836, w - 84, 56, 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(42 + (w - 84) / 3, 836); ctx.lineTo(42 + (w - 84) / 3, 892);
    ctx.moveTo(42 + ((w - 84) * 2) / 3, 836); ctx.lineTo(42 + ((w - 84) * 2) / 3, 892);
    ctx.stroke();

    ctx.strokeStyle = '#3d1220';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(95, 858, 34, 12);

    ctx.beginPath();
    ctx.moveTo(w / 2 - 12, 868); ctx.lineTo(w / 2 + 8, 868);
    ctx.arc(w / 2 + 8, 862, 6, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(w / 2 - 10, 856);
    ctx.stroke();

    ctx.strokeRect(w - 129, 858, 34, 12);

    // Нижняя ромбовидная решётка
    ctx.fillStyle = '#2b1019';
    [5, 9, 13, 9, 5].forEach((count, r) => {
      const y = 906 + r * 8;
      const startX = w / 2 - ((count - 1) * 14) / 2;
      for (let c = 0; c < count; c++) {
        ctx.beginPath();
        ctx.arc(startX + c * 14, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.textAlign = 'left';
  }).tex;
                                    }
export function createScreenTexture(state) {
  let fw = null;
  const obj = createCanvasTex(480, 800, (ctx, w, h) => {
    if (fw) fw.render(ctx, w, h);
  });
  fw = new C3300Firmware(state, () => {
    obj.drawFn(obj.ctx, 480, 800);
    obj.tex.needsUpdate = true;
  }, drawHelloKittyFace);
  obj.fw = fw;
  return obj;
}

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffd6e9');
    grad.addColorStop(0.5, '#ff9ecb');
    grad.addColorStop(1, '#ff6eb4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(state.simDetached ? 'Нет SIM' : 'E  |||||', 14, 24);
    ctx.fillText('100% [■]', w - 95, 24);

    drawHelloKittyFace(ctx, w / 2, 290, 1.8);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAMSUNG', w / 2, 435);
    ctx.font = '20px sans-serif';
    ctx.fillText('GT-S5230 Hello Kitty', w / 2, 468);

    if (state.simDetached) {
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(40, 510, w - 80, 70);
      ctx.strokeStyle = '#ff4d94';
      ctx.lineWidth = 3;
      ctx.strokeRect(40, 510, w - 80, 70);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('Вставьте SIM-карту', w / 2, 553);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('TouchWiz 1.0 • Готов к прошивке', w / 2, 550);
    }

    ctx.fillStyle = 'rgba(40, 15, 30, 0.7)';
    ctx.fillRect(0, h - 75, w, 75);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Набор', 80, h - 30);
    ctx.fillText('Контакты', w / 2, h - 30);
    ctx.fillText('Меню', w - 80, h - 30);
    ctx.textAlign = 'left';
  });
}

export function createCoverTexture() {
  return createCanvasTex(512, 960, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f7f5f6');
    grad.addColorStop(1, '#eae6e8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Вырез под камеру слева сверху (зеркально по Z)
    ctx.save();
    ctx.translate(w * 0.74, 150);
    ctx.fillStyle = '#706c6e';
    ctx.beginPath();
    ctx.roundRect(-48, -48, 96, 96, 18);
    ctx.fill();
    ctx.fillStyle = '#1b1d24';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Контурная Hello Kitty за большим бантом
    ctx.save();
    ctx.translate(w * 0.54, h * 0.48);
    ctx.scale(1.65, 1.65);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#6e6a6c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-18, -24, 48, 36, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-58, -40); ctx.lineTo(-64, -72); ctx.lineTo(-36, -56);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(16, -48); ctx.lineTo(14, -80); ctx.lineTo(-10, -60);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#555555';
    ctx.beginPath();
    ctx.ellipse(-36, -18, 3.8, 5.2, -0.15, 0, Math.PI * 2);
    ctx.ellipse(2, -24, 3.8, 5.2, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd24d';
    ctx.beginPath();
    ctx.ellipse(-18, -12, 5, 3.5, -0.15, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-58, -22); ctx.lineTo(-74, -24);
    ctx.moveTo(-56, -13); ctx.lineTo(-73, -11);
    ctx.moveTo(-52, -4); ctx.lineTo(-68, 1);
    ctx.stroke();

    drawBow(ctx, 10, -56, 0.55, '#f5a3c7', '#8c6d7b', 2);

    ctx.save();
    ctx.translate(12, 26);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#b8b2b5';
    ctx.strokeStyle = '#595557';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(-42, 0, 38, 28, -0.1, 0, Math.PI * 2);
    ctx.ellipse(42, 0, 38, 28, 0.1, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.restore();

    ctx.fillStyle = '#8c888a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAMSUNG', w / 2, h - 85);
    ctx.textAlign = 'left';
  }).tex;
}

export function createBatteryTexture() {
  return createCanvasTex(400, 520, (ctx, w, h) => {
    ctx.fillStyle = '#e6e8ec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff6eb4';
    ctx.fillRect(0, 0, w, 75);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('SAMSUNG', 24, 50);

    ctx.fillStyle = '#222';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('Li-ion Battery 3.7V', 24, 130);
    ctx.fillText('Model: AB463446BU', 24, 170);
    ctx.fillText('Capacity: 1000 mAh', 24, 210);

    ctx.strokeStyle = '#ff4d94';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 250, w - 48, 130);
    ctx.fillStyle = '#d6337c';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('HELLO KITTY EDITION', 42, 300);
    ctx.fillText('1000 mAh Li-ion Cell', 42, 340);
  }).tex;
}

export function createSimTexture() {
  return createCanvasTex(160, 220, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff4d94';
    ctx.fillRect(0, 0, w, 55);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('KITTY SIM', 24, 36);

    ctx.fillStyle = '#f5c542';
    ctx.fillRect(35, 80, 90, 105);
    ctx.strokeStyle = '#9e7816';
    ctx.lineWidth = 3;
    ctx.strokeRect(35, 80, 90, 105);
    ctx.beginPath();
    ctx.moveTo(35, 115); ctx.lineTo(125, 115);
    ctx.moveTo(35, 150); ctx.lineTo(125, 150);
    ctx.moveTo(80, 80); ctx.lineTo(80, 185);
    ctx.stroke();
  }).tex;
      }
               
