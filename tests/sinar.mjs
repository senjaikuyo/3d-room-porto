// Pencari benda di bawah kursor (src/sinar.js) harus memberi jawaban yang sama dengan pencari bawaan Three.js, dan jauh lebih cepat.
import { buka, siap } from './buka.mjs';
const { p, galat, tutup } = await buka({ viewport: { width: 1280, height: 800 } }); let gagal = 0; try {
  await siap(p); await p.waitForTimeout(1500);
  for (const [nama, sasaran, dari] of [['sudut awal', null], ['dekat rak', [1.2, 4.6, -2.2], [6.2, 7.6, 7.2]], ['dari kanan', [-.45, 2.5, -.3], [20, 9, 4]], ['dari kiri', [-.45, 2.5, -.3], [5, 6, 20]]]) {
    if (dari) { await p.evaluate(([s, d]) => { porto.kendali.target.set(...s); porto.kamera.position.set(...d); porto.minta(); }, [sasaran, dari]); await p.waitForTimeout(900); }
    const r = await p.evaluate(() => {
      const { kamera, sentuh } = porto, V = kamera.position.constructor, W = innerWidth, H = innerHeight; kamera.updateMatrixWorld(); let beda = [], kena = 0, lama = 0, asli = 0; const N = 750;
      const kotak = ([a, b, c, d, e, f], o, k) => { let m = 0, n = Infinity; for (const [lo, hi, s] of [[a, d, 'x'], [b, e, 'y'], [c, f, 'z']]) { const p = (lo - o[s]) / k[s], q = (hi - o[s]) / k[s]; m = Math.max(m, Math.min(p, q)); n = Math.min(n, Math.max(p, q)); } return n >= m ? m : Infinity; };
      for (let i = 0; i < N; i++) {
        const x = W * .22 + Math.random() * W * .6, y = Math.random() * H; let t = performance.now(); const cepat = sentuh.cari(x, y, 0); lama += performance.now() - t; t = performance.now();
        const o = new V().setFromMatrixPosition(kamera.matrixWorld), k = new V(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(kamera).sub(o).normalize(), rc = { ray: { origin: o, direction: k }, near: 0, far: Infinity }; let d = Infinity, n = null;
        for (const [nm, g] of [['keyboard', porto.kamar.benda.keyboard], ...Object.entries(sentuh.status).map(([a, s]) => [a, s.g])]) g.traverse(m => { if (!m.isMesh || m.name === 'layar_foto') return; const h = []; m.raycast(rc, h); for (const q of h) if (q.distance < d) { d = q.distance; n = nm; } }); for (const b of sentuh.HALANG) { const q = kotak(b, o, k); if (q < d) { d = q; n = null; } } asli += performance.now() - t;
        if (n) kena++; if (n !== cepat) beda.push([Math.round(x), Math.round(y), n, cepat]);
      } return { beda, kena, cepat: +(lama / N).toFixed(3), bawaan: +(asli / N).toFixed(2) };
    });
    const ok = r.beda.length <= 1 && r.kena > 100; if (!ok) gagal++; console.log(ok ? 'ok   ' : 'GAGAL', nama, `750 titik, ${r.kena} mengenai benda, ${r.beda.length} berbeda, ${r.cepat} ms (bawaan ${r.bawaan} ms)`, r.beda.slice(0, 4));
  }
} finally { console.log('GAGAL', gagal, galat); process.exitCode = gagal || galat.length ? 1 : 0; await tutup(); }
