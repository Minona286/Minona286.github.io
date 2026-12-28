let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;
let bgmMode = 'stop';

function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function makeBitcrushCurve(steps) {
    const n = 8192, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.round(x * steps) / steps;
    }
    return curve;
}
const crushCurve = makeBitcrushCurve(5);

function playLetsuaGouuu(isLuigi) {
    try {
        ensureAudio();
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(isLuigi ? "luig time" : "letsua gouuu");
            u.lang = "en-US";
            u.pitch = isLuigi ? 1.9 : 1.6;
            u.rate = 0.78;
            window.speechSynthesis.speak(u);
        }
        const now = audioCtx.currentTime, dur = 1.15;
        const osc = audioCtx.createOscillator();
        osc.type = 'sawtooth';
        const base = isLuigi ? 240 : 195;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.linearRampToValueAtTime(base + 45, now + 0.2);
        osc.frequency.linearRampToValueAtTime(base + 15, now + 0.4);
        osc.frequency.linearRampToValueAtTime(base + 135, now + 0.9);
        osc.frequency.linearRampToValueAtTime(base + 40, now + dur);

        const formant = audioCtx.createBiquadFilter();
        formant.type = 'bandpass';
        formant.Q.value = 3.5;
        formant.frequency.setValueAtTime(1050, now);
        formant.frequency.setValueAtTime(520, now + 0.25);
        formant.frequency.linearRampToValueAtTime(380, now + 1.0);

        const shaper = audioCtx.createWaveShaper();
        shaper.curve = crushCurve;

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + dur);

        osc.connect(formant);
        formant.connect(shaper);
        shaper.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + dur);
    } catch (e) {}
}

const chewedMelody = [659,659,0,659,0,523,659,0,784,0,0,0,392,0,0,0,523,0,0,392,0,0,330,0,0,440,0,494,0,466,440,0];
const megaMelody = [523,659,784,1046,784,1046,587,740,880,1174,880,1174,659,830,987,1318,987,1318];

function setMusicMode(mode, speedMult) {
    bgmMode = mode;
    window._megaSpeed = speedMult || 1;
    if (mode === 'stop') {
        if (bgmTimer) clearTimeout(bgmTimer);
        return;
    }
    if (bgmTimer) clearTimeout(bgmTimer);
    bgmStep = 0;

    function tick() {
        if (bgmMode === 'stop') return;
        try {
            ensureAudio();
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            if (bgmMode === 'normal') {
                const f = chewedMelody[bgmStep % chewedMelody.length];
                const wob = Math.sin(bgmStep * 0.4) * 0.08 + (Math.random() - 0.5) * 0.05;
                if (f > 0) {
                    osc.type = bgmStep % 6 === 0 ? 'sawtooth' : 'square';
                    osc.frequency.setValueAtTime(f * (1 + wob), now);
                    gain.gain.setValueAtTime(0.07, now);
                    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.14);
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.start(now);
                    osc.stop(now + 0.15);
                }
                bgmStep++;
                bgmTimer = setTimeout(tick, 145 + Math.sin(bgmStep * 0.25) * 35);
            } else if (bgmMode === 'mega') {
                const sp = Math.min(window._megaSpeed || 1, 5.5);
                const f = megaMelody[bgmStep % megaMelody.length] * (0.9 + sp * 0.12);
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(f, now);
                gain.gain.setValueAtTime(0.11, now);
                gain.gain.exponentialRampToValueAtTime(0.005, now + 0.09);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now);
                osc.stop(now + 0.095);
                bgmStep++;
                bgmTimer = setTimeout(tick, Math.max(26, 115 / sp));
            }
        } catch (e) {}
    }
    tick();
}

function playSound(type) {
    try {
        ensureAudio();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;
        if (type === 'pipe') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.linearRampToValueAtTime(320, now + 0.35);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);
            osc.start(now); osc.stop(now + 0.38);
        } else if (type === 'jump') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(620, now + 0.2);
            gain.gain.setValueAtTime(0.13, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
            osc.start(now); osc.stop(now + 0.22);
        } else if (type === 'bump') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(480, now + 0.16);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
            osc.start(now); osc.stop(now + 0.18);
        } else if (type === 'kick') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(48, now + 0.45);
            gain.gain.setValueAtTime(0.26, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.48);
            osc.start(now); osc.stop(now + 0.48);
        } else if (type === 'heart') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(90, now);
            osc.frequency.linearRampToValueAtTime(42, now + 0.7);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + 0.75);
            osc.start(now); osc.stop(now + 0.75);
        }
    } catch (e) {}
}
