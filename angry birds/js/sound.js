const SoundManager = (() => {
  let muted = false;
  let ambientAudio = null;
  let currentAmbientIdx = 0;

  function play(key, volume = 0.7) {
    if (muted || !ASSETS.sfx[key]) return;
    const audio = new Audio(ASSETS.sfx[key]);
    audio.volume = volume;
    audio.play().catch(() => {});
  }

  function startAmbient(idx = 0) {
    currentAmbientIdx = idx % ASSETS.ambients.length;
    if (ambientAudio) {
      ambientAudio.pause();
      ambientAudio = null;
    }
    const track = ASSETS.ambients[currentAmbientIdx];
    ambientAudio = new Audio(track.file);
    ambientAudio.loop = true;
    ambientAudio.volume = muted ? 0 : 0.35;
    ambientAudio.play().catch(() => {});
    return track.name;
  }

  function nextAmbient() {
    return startAmbient(currentAmbientIdx + 1);
  }

  function toggleMute() {
    muted = !muted;
    if (ambientAudio) ambientAudio.volume = muted ? 0 : 0.35;
    return muted;
  }

  return { play, startAmbient, nextAmbient, toggleMute };
})();
