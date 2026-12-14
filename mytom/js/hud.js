(function() {
  const style = document.createElement('style');
  style.textContent = `
    .hud-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 20; }
    .hud-overlay button, .hud-overlay .potion-bubble { pointer-events: auto; }
    .left-hud { position: absolute; top: 76px; left: 12px; display: flex; flex-direction: column; gap: 12px; }
    .lvl-wrap { position: relative; display: flex; align-items: center; gap: 8px; }
    .lvl-ring { width: 60px; height: 60px; border-radius: 50%; border: 2px solid #222; background: conic-gradient(#a3cb38 0% 62%, #57606f 62% 100%); padding: 5px; }
    .lvl-num { width: 100%; height: 100%; border-radius: 50%; background: #f1f2f6; border: 2px solid #222; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 900; color: #706fd3; }
    .lvl-alert { position: absolute; top: -2px; left: 44px; width: 20px; height: 20px; border-radius: 50%; background: #eb2f06; color: #fff; border: 2px solid #fff; font-size: 12px; font-weight: bold; display: flex; align-items: center; justify-content: center; }
    .sound-btn { width: 32px; height: 32px; border-radius: 50%; background: #fff; border: 2px solid #222; font-size: 14px; cursor: pointer; }
    .right-hud { position: absolute; top: 78px; right: 12px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .avatar-btn { width: 56px; height: 52px; border-radius: 16px; background: #7f8fa6; border: 3px solid #222; font-size: 28px; cursor: pointer; box-shadow: 0 3px 6px rgba(0,0,0,0.4); }
    .circle-btn { width: 54px; height: 54px; border-radius: 50%; background: #f5f6fa; border: 3px solid #222; font-size: 24px; cursor: pointer; position: relative; box-shadow: 0 3px 6px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; }
    .cat-green { position: absolute; top: 5px; right: 7px; font-size: 17px; filter: hue-rotate(80deg); }
    .cat-black { position: absolute; bottom: 5px; left: 7px; font-size: 17px; filter: grayscale(1) brightness(0.3); }
    .ar-btn.active { border-color: #8ce000; box-shadow: 0 0 12px #8ce000; }
    #ar-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
    #game canvas { position: relative; z-index: 1; }
  `;
  document.head.appendChild(style);

  const game = document.getElementById('game');
  // Скрываем старый дубликат уровня, если он остался в index.html
  const oldLvl = game.querySelector(':scope > .lvl-ring');
  if (oldLvl) oldLvl.remove();

  // Видеослой для AR
  if (!document.getElementById('ar-video')) {
    const vid = document.createElement('video');
    vid.id = 'ar-video';
    vid.autoplay = vid.playsInline = vid.muted = true;
    vid.className = 'hidden';
    game.prepend(vid);
  }

  const layer = document.createElement('div');
  layer.className = 'hud-overlay';
  layer.innerHTML = `
    <div class="left-hud">
      <div class="lvl-wrap">
        <div class="lvl-ring"><div class="lvl-num" id="lvl-num">11</div></div>
        <div class="lvl-alert">!</div>
        <button class="sound-btn" id="btn-sound">🔊</button>
      </div>
      <button class="circle-btn" id="btn-friends" title="Посещение друзей">
        <span class="cat-green">🐱</span><span class="cat-black">🐱</span>
      </button>
      <button class="circle-btn ar-btn" id="btn-ar" title="AR-режим">
        <svg viewBox="0 0 64 64" width="38" height="38">
          <path d="M34 22 L37 13 L43 19 Q48 18 52 19 L58 13 L60 23 Q63 29 59 35 Q53 41 47 41 Q40 41 35 35 Q32 29 34 22 Z" fill="#8ce000" stroke="#222" stroke-width="2.5"/>
          <rect x="10" y="18" width="20" height="32" rx="3" fill="#fff" stroke="#222" stroke-width="3"/>
          <rect x="13" y="22" width="14" height="22" fill="#dff9fb"/>
          <circle cx="20" cy="33" r="5" fill="#8ce000"/>
          <polygon points="15,29 17,24 19,28" fill="#8ce000"/>
          <polygon points="25,29 23,24 21,28" fill="#8ce000"/>
        </svg>
      </button>
    </div>
    <div class="right-hud">
      <button class="avatar-btn" id="btn-profile">😎</button>
      <button class="circle-btn" id="btn-video">🎞️</button>
    </div>
  `;
  game.appendChild(layer);
})();
