// Rekam seluruh halaman (termasuk layar Start, kartu, dan laptop) jadi video MP4, lengkap dengan kursor.
// node tests/rekam.mjs <folder> [pembuka|rak|laptop] [hp]
import { buka, titikBenda } from './buka.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const [, , S, adegan = 'pembuka', mode] = process.argv, hp = mode === 'hp', W = hp ? 390 : 1280, H = hp ? 844 : 800; mkdirSync(S, { recursive: true });
const { p, ctx, galat, tutup } = await buka(hp ? { viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: W, height: H } }); const w = ms => p.waitForTimeout(ms);
const c = await ctx.newCDPSession(p); let G = null; c.on('Page.screencastFrame', e => { G?.push([e.metadata.timestamp * 1000, e.data]); c.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
const mulai = async () => { G = []; await c.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1 }); };
const simpan = async n => {
  await c.send('Page.stopScreencast'); const g = G; G = null; const q = await ctx.newPage(); await q.setContent('<canvas></canvas>');
  await q.exposeFunction('ambil', i => g[i]?.[1]); const t0 = g[0][0];
  const d = await q.evaluate(async ([W, H, T]) => {
    const k = document.querySelector('canvas'), x = k.getContext('2d'), B = [], F = []; for (let i = 0; i < T.length; i++) F.push(await (await fetch(`data:image/jpeg;base64,${await ambil(i)}`)).blob());
    // Hanya belasan gambar yang dibuka sekaligus: semuanya sekaligus memakan sampai 2 GB memori.
    let dibuka = 0; const siapkan = n => { while (dibuka < Math.min(F.length, n + 16)) { const j = dibuka++; createImageBitmap(F[j]).then(b => { B[j] = b; }); } }; siapkan(0); await new Promise(r => setTimeout(r, 500));
    k.width = W; k.height = H; x.drawImage(B[0], 0, 0, W, H); const tipe = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(k.captureStream(60), { mimeType: tipe, videoBitsPerSecond: 9e6 }), b = []; r.ondataavailable = e => b.push(e.data); r.start(500);
    await new Promise(selesai => { const a = performance.now(); let i = 0; const f = n => { while (i < T.length - 1 && T[i + 1] <= n - a && B[i + 1]) { B[i].close(); i++; } siapkan(i); x.drawImage(B[i], 0, 0, W, H); i < T.length - 1 ? requestAnimationFrame(f) : setTimeout(selesai, 300); }; requestAnimationFrame(f); });
    return new Promise(ok => { r.onstop = () => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(new Blob(b, { type: tipe })); }; r.stop(); });
  }, [W * (hp ? 2 : 1), H * (hp ? 2 : 1), g.map(f => f[0] - t0)]); await q.close();
  writeFileSync(`${S}/${n}.mp4`, Buffer.from(d, 'base64')); console.log(`${n}.mp4`, Math.round(d.length * 0.75 / 1000), 'KB', g.length, 'gambar', ((g.at(-1)[0] - t0) / 1000).toFixed(1), 'detik');
};
try {
  await p.evaluate(() => { const k = document.createElement('div'); k.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none;width:22px;height:28px;display:none'; k.innerHTML = '<svg viewBox="0 0 22 28" style="width:22px;height:28px;fill:#fff;stroke:#3B2A2A;stroke-width:2"><path d="M1 1v22l5-5 4 9 4-2-4-8h7z"/></svg>'; document.body.append(k); addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { k.style.display = 'block'; k.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; } }, true); });
  await p.waitForFunction(() => window.porto, null, { timeout: 25000 }); await w(2500);
  const selesai = () => p.waitForFunction(() => porto.mulai && !porto.sentuh.sibuk, null, { timeout: 30000 });
  if (adegan === 'pembuka') { if (!hp) await p.mouse.move(900, 700); await mulai(); await w(500); if (!hp) { await p.mouse.move(645, 455, { steps: 22 }); await w(350); } await p.click('#mulai'); if (!hp) await p.mouse.move(1180, 760, { steps: 12 }); await selesai(); await w(900); await simpan(hp ? 'pembuka-hp' : 'pembuka'); }
  else {
    await p.click('#mulai'); await selesai(); await w(3500); const T = await titikBenda(p); await p.mouse.move(640, 790);
    if (adegan === 'rak') {
      await p.evaluate(() => { const { kendali: k, kamera: c, minta } = porto; k.target.set(1.2, 4.6, -2.2); c.position.set(6.2, 7.6, 7.2); minta(); }); await w(900); const U = await titikBenda(p); await mulai();
      for (const [n, t] of [['daruma', 2600], ['kucing', 2100], ['bonsai', 1900], ['kotak_pos', 1900], ['konsol', 2200]]) { await p.mouse.move(...U[n], { steps: 14 }); await w(450); await p.mouse.click(...U[n]); await w(t); if (await p.evaluate(() => document.querySelector('#panel').open)) { await p.mouse.move(60, 700, { steps: 10 }); await p.mouse.click(60, 700); await w(700); } }
      await simpan('rak');
    } else {
      await mulai(); await p.mouse.move(...T.laptop, { steps: 20 }); await w(700); await p.mouse.click(...T.laptop); await p.waitForSelector('#os .jendela'); await w(900);
      for (const [s, t] of [['.berkas nav button:has-text("Inside Co")', 1100], ['.ikon button:has-text("Terminal")', 600]]) { const r = await (await p.$(s)).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 14 }); await p.mouse.down(); await p.mouse.up(); await w(t); }
      await p.keyboard.type('fetch', { delay: 90 }); await p.keyboard.press('Enter'); await w(1300); const r = await (await p.$('.pulang')).boundingBox(); await p.mouse.move(r.x + 60, r.y + 18, { steps: 16 }); await w(200); await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => !document.querySelector('#os') && porto.kendali.enabled); await w(700); await simpan('laptop');
    }
  }
} finally { console.log('galat', galat); await tutup(); }
