// Lanternwood 合成音效：WebAudio 振荡器现场合成，无任何音频文件。
// 首次用户手势后初始化（浏览器自动播放策略）。

let audioCtx = null;
let audioMuted = false;

function initAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  } catch (e) {
    audioCtx = null;
  }
}

function playTone(freq, dur, type, vol, slideTo, delay) {
  if (!audioCtx || audioMuted) return;
  try {
    const t0 = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) {
    // 音频失败不影响游戏。
  }
}

function playNoise(dur, vol, lowFreq) {
  if (!audioCtx || audioMuted) return;
  try {
    const t0 = audioCtx.currentTime;
    const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq || 1200;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(t0);
  } catch (e) {
    // 音频失败不影响游戏。
  }
}

// sfx(name)：按名字播放一段合成音效。
function sfx(name) {
  if (!audioCtx) return;
  switch (name) {
    case 'chop':    playNoise(0.09, 0.20, 900); playTone(140, 0.08, 'triangle', 0.12, 70); break;
    case 'stone':   playNoise(0.07, 0.16, 2400); playTone(320, 0.06, 'square', 0.05, 180); break;
    case 'pickup':  playTone(660, 0.09, 'sine', 0.12, 990); break;
    case 'eat':     playTone(420, 0.10, 'sine', 0.12, 520); playTone(520, 0.10, 'sine', 0.10, 640, 0.09); break;
    case 'build':   playTone(220, 0.10, 'triangle', 0.14, 180); playTone(330, 0.12, 'triangle', 0.12, 260, 0.09); playNoise(0.08, 0.10, 800, 0.18); break;
    case 'hurt':    playTone(180, 0.22, 'sawtooth', 0.14, 70); playNoise(0.15, 0.12, 500); break;
    case 'swing':   playNoise(0.08, 0.10, 1800); break;
    case 'wolfHit': playTone(240, 0.10, 'square', 0.10, 120); playNoise(0.06, 0.10, 1400); break;
    case 'wolfDie': playTone(320, 0.35, 'sawtooth', 0.12, 60); break;
    case 'growl':   playTone(85, 0.5, 'sawtooth', 0.10, 60); playTone(63, 0.5, 'square', 0.06, 50, 0.05); break;
    case 'howl':    playTone(520, 0.7, 'sine', 0.07, 780); playTone(780, 0.5, 'sine', 0.05, 620, 0.3); break;
    case 'dash':    playNoise(0.14, 0.12, 2600); break;
    case 'click':   playTone(880, 0.05, 'sine', 0.08); break;
    case 'day':     playTone(523, 0.25, 'sine', 0.10); playTone(659, 0.25, 'sine', 0.10, 0, 0.12); playTone(784, 0.35, 'sine', 0.10, 0, 0.24); break;
    case 'night':   playTone(392, 0.3, 'sine', 0.09); playTone(311, 0.4, 'sine', 0.09, 0, 0.15); break;
    case 'gameover': playTone(330, 0.4, 'triangle', 0.12, 220); playTone(220, 0.6, 'triangle', 0.12, 110, 0.3); break;
    case 'denied':  playTone(160, 0.12, 'square', 0.08, 120); break;
    default: break;
  }
}
