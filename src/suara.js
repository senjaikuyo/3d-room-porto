// Bunyi benda dibuat langsung di browser, jadi tidak ada berkas yang diunduh.
let ctx, nyala = false; const pendengar = new Set();
// Tiap nada: dari (Hz), ke (Hz), lama (detik), keras, bentuk, tunda (detik)
const NADA = {
  sentuh: [[420, 560, 0.07, 0.05, 'sine']], klik: [[900, 300, 0.05, 0.12, 'triangle']], tuts: [[1700, 800, 0.016, 0.03, 'triangle'], [210, 130, 0.055, 0.09, 'sine']], buka: [[300, 620, 0.16, 0.1, 'sine']],
  tutup: [[520, 260, 0.14, 0.1, 'sine']], geser: [[150, 110, 0.22, 0.16, 'triangle']], batu: [[210, 120, 0.09, 0.2, 'sine']],
  jepret: [[2400, 900, 0.025, 0.07, 'square'], [1500, 500, 0.035, 0.06, 'square', 0.085]],
  daun: [[240, 190, 0.1, 0.08, 'triangle'], [300, 230, 0.1, 0.05, 'triangle', 0.07]],
  koin: [[1320, 1320, 0.09, 0.05, 'triangle'], [1760, 1760, 0.24, 0.06, 'triangle', 0.08]],
  main: [[523, 523, 0.08, 0.05, 'square'], [659, 659, 0.08, 0.05, 'square', 0.08], [1047, 1047, 0.2, 0.05, 'square', 0.16]],
  lonceng: [0, 0.55, 1.15].flatMap((t, i) => [[2489, 2483, 1.5, 0.06 / (i + 1), 'sine', t], [6720, 6700, 0.5, 0.016 / (i + 1), 'sine', t], [3980, 3970, 0.9, 0.02 / (i + 1), 'sine', t]]),
};
// Di HP, lagunya berhenti saat pengunjung pindah aplikasi. Kalau browsernya menolak melanjutkan, sentuhan berikutnya menyalakannya lagi.
addEventListener('pointerup', () => { if (nyala && ctx.state !== 'running') ctx.resume(); });
document.addEventListener('visibilitychange', () => { if (nyala && matchMedia('(pointer:coarse)').matches) document.hidden ? ctx.suspend() : ctx.resume(); });
export const suara = {
  // Mengembalikan fungsi untuk berhenti mendengarkan.
  saatBerubah(f) { pendengar.add(f); return () => pendengar.delete(f); },
  get nyala() { return nyala; }, get ctx() { return ctx; },
  atur(v) { nyala = v; if (v) { ctx ??= new AudioContext(); ctx.resume(); this.bunyi('klik'); } pendengar.forEach(f => f(v)); },
  bunyi(jenis, kali = 1) {
    if (!nyala || !ctx) return;
    for (const [dari, ke, lama, keras, bentuk, tunda = 0] of NADA[jenis]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + tunda;
      o.type = bentuk; o.frequency.setValueAtTime(dari * kali, t); o.frequency.exponentialRampToValueAtTime(ke * kali, t + lama);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(keras, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + lama + 0.02);
    }
  },
};
