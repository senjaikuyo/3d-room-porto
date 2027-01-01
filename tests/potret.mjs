// Foto bersih untuk catatan: siang, malam, hover, dan panel malam.
import { buka, siap } from './buka.mjs'; const S = process.argv[2];
const { p, galat, tutup } = await buka({ viewport: { width: 1440, height: 900 } }); try {
  await siap(p); await p.waitForTimeout(500); await p.screenshot({ path: `${S}/web-siang.png` });
  await p.evaluate(() => porto.sentuh.arahkan('laptop')); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/web-hover.png` }); await p.evaluate(() => porto.sentuh.arahkan(null));
  await p.click('#t-waktu'); await p.mouse.move(700, 895); await p.waitForFunction(() => porto.kamar.campur.value === 1); await p.waitForTimeout(500); await p.screenshot({ path: `${S}/web-malam.png` });
  await p.evaluate(() => { porto.sentuh.tekan('laptop'); }); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/web-panel-malam.png` }); console.log('galat', galat);
} finally { await tutup(); }
