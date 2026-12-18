// Senja Duel — suara WebAudio kecil: deal, main kartu, serangan, menang/kalah.
// Tanpa file suara eksternal; semua nada disintesis di browser.

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = "sine", gain = 0.08, when = 0) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + when;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  deal() { tone(520, 0.07, "triangle", 0.05); tone(660, 0.07, "triangle", 0.04, 0.05); },
  play() { tone(440, 0.1, "triangle", 0.07); tone(880, 0.14, "sine", 0.05, 0.04); },
  mantra() { tone(740, 0.12, "sine", 0.07); tone(1108, 0.16, "sine", 0.06, 0.06); },
  combo(chain = 2) { [660, 880, 1108, 1318].slice(0, Math.min(4, chain + 1)).forEach((f, i) => tone(f, 0.14, "triangle", 0.07, i * 0.05)); },
  hit() { tone(160, 0.14, "sawtooth", 0.06); },
  hurt() { tone(120, 0.18, "sawtooth", 0.07); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.07, i * 0.1)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.24, "sine", 0.07, i * 0.11)); },
  turn() { tone(392, 0.09, "triangle", 0.05); },
};
