window.renderMenuCardSVG = function(btn) {
  if (btn.eyeType === 'split') {
    return `<svg width="86" height="90" viewBox="0 0 86 90">
      <path d="M43 13 A35 35 0 0 0 43 83 Z" fill="#c99e00"/>
      <path d="M43 13 A35 35 0 0 1 43 83 Z" fill="#090a0b"/>
      <path d="M43 5 A35 35 0 0 0 43 75 Z" fill="#ffd41f"/>
      <path d="M43 5 A35 35 0 0 1 43 75 Z" fill="#1a1c1e"/>
      <path d="M18 39 Q28 29 38 39 Q28 49 18 39 Z" fill="#fff"/>
      <g class="menu-pupil" data-cx="28" data-cy="39">
        <circle cx="28" cy="39" r="5" fill="#2b95ff"/>
        <circle cx="28" cy="39" r="2.2" fill="#111"/>
        <circle cx="26.5" cy="37.5" r="1" fill="#fff"/>
      </g>
      <path d="M48 39 Q58 29 68 39 Q58 49 48 39 Z" fill="#fff"/>
      <g class="menu-pupil" data-cx="58" data-cy="39">
        <circle cx="58" cy="39" r="5" fill="#805ad5"/>
        <circle cx="58" cy="39" r="2.2" fill="#111"/>
        <circle cx="56.5" cy="37.5" r="1" fill="#fff"/>
      </g>
    </svg>`;
  }

  let extraDeco = '';
  if (btn.eyeType === 'dots') {
    extraDeco = `
      <circle cx="25" cy="21" r="6" fill="#1a4370" opacity="0.65"/>
      <circle cx="31" cy="18" r="3" fill="#1a4370" opacity="0.65"/>
      <circle cx="62" cy="20" r="2.5" fill="#1a4370" opacity="0.65"/>
      <circle cx="66" cy="24" r="2" fill="#1a4370" opacity="0.65"/>
      <circle cx="61" cy="54" r="5.5" fill="#1a4370" opacity="0.65"/>
      <circle cx="56" cy="59" r="3" fill="#1a4370" opacity="0.65"/>`;
  } else if (btn.eyeType === 'broken') {
    extraDeco = `
      <polygon points="22,16 32,12 28,22" fill="#e06c5e" opacity="0.5"/>
      <polygon points="62,22 70,18 68,29" fill="#e06c5e" opacity="0.5"/>
      <polygon points="20,56 30,52 34,62 22,64" fill="#e06c5e" opacity="0.5"/>
      <polygon points="58,64 64,56 68,61 73,54 76,66 64,74" fill="#3d0b07"/>`;
  }

  let sclera = `<path d="M23 39 Q43 24 63 39 Q43 54 23 39 Z" fill="#fff"/>`;
  if (btn.eyeType === 'squint') {
    sclera = `<ellipse cx="43" cy="39" rx="18" ry="6" fill="#fff"/>`;
  } else if (btn.eyeType === 'round') {
    sclera = `<path d="M28 39 Q43 22 58 39 Q43 56 28 39 Z" fill="#fff"/>`;
  } else if (btn.eyeType === 'half') {
    sclera = `<path d="M25 39 A18 12 0 0 0 61 39 Z" fill="#fff"/>`;
  }

  const smile = btn.eyeType === 'smile'
    ? `<path d="M31 50 Q37 56 43 50 Q49 56 55 50" fill="none" stroke="#181818" stroke-width="2.8" stroke-linecap="round"/>`
    : '';

  const irisR = btn.eyeType === 'round' ? 8.5 : 7;
  const pupilR = btn.eyeType === 'round' ? 3.8 : 3;

  return `<svg width="86" height="90" viewBox="0 0 86 90">
    <ellipse cx="43" cy="48" rx="35" ry="35" fill="${btn.side}"/>
    <g class="menu-btn-cap">
      <ellipse cx="43" cy="40" rx="35" ry="35" fill="${btn.top}"/>
      ${extraDeco}
      ${sclera}
      <g class="menu-pupil" data-cx="43" data-cy="39">
        <circle cx="43" cy="39" r="${irisR}" fill="${btn.iris}"/>
        <circle cx="43" cy="39" r="${irisR - 2.2}" fill="#ffffff" opacity="0.28"/>
        <circle cx="43" cy="39" r="${pupilR}" fill="#141414"/>
        <circle cx="41.2" cy="37.2" r="1.3" fill="#ffffff"/>
      </g>
      ${smile}
    </g>
  </svg>`;
};
